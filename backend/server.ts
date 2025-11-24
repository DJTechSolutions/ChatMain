import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { chatCompletion } from "./azure-openai";
import kbData from "./kb.json";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/kb", (_req, res) => {
  res.json(kbData);
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, kb } = req.body as {
      messages: { role: "user" | "assistant"; content: string }[];
      kb?: { q: string; a: string }[];
    };

    const kbFinal = Array.isArray(kb) && kb.length ? kb : kbData;
    const { answer } = await chatCompletion(messages || [], kbFinal);
    res.json({ answer });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Chat error" });
  }
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
