import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { akaiHandler } from "./api/akai.js";
import { helloHandler } from "./api/test.js";
import { chatHandler } from "./api/chat.js";


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());



// HEALTH
app.get("/", helloHandler);

// APIs
app.post("/api/akai", akaiHandler);

app.post("/api/chat", chatHandler);

app.listen(3001, () => {
  console.log("AI server running on http://localhost:3001");
});
