import db from "../../../../DB/db.config.js";
import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// const createGeminiClient = () => {
//   if (!process.env.GEMINI_API_KEY) {
//     throw new Error("GEMINI_API_KEY environment is required");
//}
const geminiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

//test api
// async function main() {
//   try {
//     console.log("Waiting for Gemini response...");

//     const response = await geminiClient.models.generateContent({
//       model: "gemini-3.5-flash-lite",
//       contents: "Explain how the express js framework works in a few words",
//     });

//     console.log(response.text);
//   } catch (error) {
//     console.error("Gemini request failed:", error.message);
//   }
// }

// main();

export const getRecentConversationRows = async (limit = 5) => {
  const normalizedLimit = Number.parseInt(limit, 10);
  const safeLimit =
    Number.isNaN(normalizedLimit) || normalizedLimit <= 0
      ? 5
      : Math.min(normalizedLimit, 100);

  const [rows] = await db.execute(
    `SELECT id, \`role\`, content, created_at
     FROM conversations
     ORDER BY id DESC
     LIMIT ?`,
    [safeLimit],
  );
  return rows.reverse();
};

const generateAssistantAnswer = async ({ historyRows, question }) => {
  const formattedHistory = [];

  for (const row of historyRows) {
    const role = row.role === "assistant" ? "model" : "user";
    const previousRole = formattedHistory.at(-1)?.role;

    if (!formattedHistory.length && role !== "user") continue;
    if (previousRole === role) continue;

    formattedHistory.push({
      role,
      parts: [{ text: row.content }],
    });
  }

  // Gemini history should finish with a model response before a new user message.
  if (formattedHistory.at(-1)?.role === "user") {
    formattedHistory.pop();
  }

  let response;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const chat = geminiClient.chats.create({
        model: GEMINI_MODEL,
        history: formattedHistory,
        config: {
          maxOutputTokens: 1300,
        },
      });

      response = await chat.sendMessage({ message: question });
      break;
    } catch (error) {
      const isNetworkError = error.message
        ?.toLowerCase()
        .includes("fetch failed");

      if (!isNetworkError) throw error;

      if (attempt === 3) {
        const serviceError = new Error(
          "Gemini service is temporarily unavailable. Please try again.",
        );
        serviceError.status = 503;
        serviceError.cause = error;
        throw serviceError;
      }

      console.warn(`Gemini connection failed; retrying (${attempt}/3)...`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }

  const totalTokens = response.usageMetadata?.totalTokenCount ?? 0;

  console.log(totalTokens);
  return {
    text: response.text,
    totalTokens,
  };
};

const getMessageById = async (messageId) => {
  const [rows] = await db.execute(
    `SELECT id, \`role\`, content, token_count, created_at
     FROM conversations
     WHERE id = ?
     LIMIT 1`,
    [messageId],
  );

  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    tokenCount: Number(rows[0].token_count || 0),
    createdAt: rows[0].created_at,
  };
};

export async function createConversationService(question) {
  try {
    //validation

    if (typeof question !== "string" || !question.trim()) {
      const error = new Error("question is required");

      error.status = 400;
      throw error;
    }

    //
    //get recent conversation
    const historyRows = await getRecentConversationRows(5);

    const generatedAssistant = await generateAssistantAnswer({
      historyRows,
      question,
    });

    // insert new onversation
    //save to DB
    const [createUserMessage] = await db.execute(
      `INSERT INTO conversations (content, \`role\`, token_count)
       VALUES (?, 'user', 0)`,
      [question],
    );

    const [createAssistantMessage] = await db.execute(
      `INSERT INTO conversations (content, \`role\`, token_count)
       VALUES (?, 'assistant', ?)`,
      [generatedAssistant.text, generatedAssistant.totalTokens],
    );

    const userConversation = await getMessageById(createUserMessage.insertId);
    const assistantConversation = await getMessageById(
      createAssistantMessage.insertId,
    );

    return {
      //   historyRows,
      userConversation,
      assistantConversation,
      //   insertId: result.insertId,
    };
  } catch (error) {
    throw error;
  }
}
