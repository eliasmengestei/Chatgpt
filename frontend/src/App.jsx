import Chatheader from "./compontes/ChatHeader/Chatheader";
import ChatInput from "./compontes/ChatInput/ChatInput";
import Messagelist from "./compontes/Messagelist/Messagelist";
import Sidebar from "./compontes/Sidebar/Sidebar";
import { useEffect, useState } from "react";
import axios from "axios";

// Change this to true when you want to test the empty conversation screen.
const TEST_EMPTY_CONVERSATIONS = false;
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3888";

function App() {
  const [conversation, setConversation] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    async function fetchConversation() {
      try {
        const { data } = await axios.get(`${API_URL}/api/chat/conversations`);

        const conversations = Array.isArray(data.data) ? data.data : [];
        setConversation(conversations);
      } catch (error) {
        console.error("Failed to fetch conversations:", error);
      }
    }

    fetchConversation();
  }, []);

  const displayedConversations = TEST_EMPTY_CONVERSATIONS ? [] : conversation;

  useEffect(() => {
    console.log(
      "Conversations array:",
      TEST_EMPTY_CONVERSATIONS ? [] : conversation,
    );
  }, [conversation]);

  async function sendMessage(question) {
    if (isSending) return;

    const temporaryId = `pending-${Date.now()}`;
    const temporaryUserMessage = {
      id: temporaryId,
      role: "user",
      content: question,
    };

    setConversation((current) => [...current, temporaryUserMessage]);
    setIsSending(true);
    setSendError("");

    try {
      const { data } = await axios.post(`${API_URL}/api/chat/conversations`, {
        question,
      });

      const userMessage = data.data?.userConversation;
      const assistantMessage = data.data?.assistantConversation;

      if (!userMessage || !assistantMessage) {
        throw new Error("The server returned an incomplete conversation.");
      }

      setConversation((current) => [
        ...current.filter((message) => message.id !== temporaryId),
        userMessage,
        assistantMessage,
      ]);
    } catch (error) {
      setConversation((current) =>
        current.filter((message) => message.id !== temporaryId),
      );
      setSendError(
        error.response?.data?.message ||
          error.message ||
          "Unable to send your message. Please try again.",
      );
      throw error;
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="app">
      <Sidebar />
      <main className="chat">
        <Chatheader />
        <Messagelist conversations={displayedConversations} />
        <ChatInput
          onSend={sendMessage}
          isSending={isSending}
          error={sendError}
        />
      </main>
    </div>
  );
}

export default App;
