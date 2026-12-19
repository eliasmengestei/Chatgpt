// function logger(req, res, next) {
//   const url = req.url;
//   const method = req.method;
//   console.log(url, method);
//   next();
//   // res.send("from logger middleware");
// }

// function logersecond(req, res, next) {
//   console.log("second middleware");
//   next();
// }
// function errorhandler(err, rqe, res, next) {

//     console.log(err);
//     res.status(500).send('Internal server error');

// }

// app.use([logger, logersecond]);

// app.get("/", (req, res) => {
//     (req, res);
//     throw new Error('about route error');
//  // res.send("Hello World My name is Elias");
// });

// app.get("/about", (req, res) => {
//   (req, res);
//   res.send(" about routing");
// });
// app.get("/api/gptclone", (req, res) => {
//   (req, res);
//   res.send("it is chatgpt clone priject");
// });

// app.get("/api/conversation", (req, res) => {
//   res.send("conversation within user");
// });app.use(errorhandler);

import "dotenv/config";
import express from "express";
import db from "./DB/db.config.js";
import mainRouter from "./src/api/main.routes.js";
import { errorhandler } from "./src/middleware/error-handler.js";
import cors from "cors";

const app = express();
  

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);


app.use(express.json());

app.use("/api", mainRouter);

// app.post("api/chat/conversations", (req, res) => {
//   res.post("post method");
// });

// app.get("api/chat/conversations", (req, res) => {
//   res.send("get method");
// });

//final middleware for error handling

app.use(errorhandler);

async function startServer() {
  try {
    const connection = await db.getConnection();
    connection.release();

    console.log("Database connected");

    const port = Number(process.env.PORT) || 3888;
    const server = app.listen(port, "0.0.0.0", () => {
      console.log(`Server is running on port ${port}`);
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
    });
  } catch (err) {
    console.error("Error starting server:", err.message);
  }
}

startServer();
