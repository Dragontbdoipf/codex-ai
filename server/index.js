
import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3001;

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "online" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Nenhuma mensagem enviada."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "Configure a chave da OpenAI no servidor."
      });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions:
        "Você é o CodeX AI, um assistente especialista em programação. Responda em português brasileiro. Crie códigos organizados e explique como utilizá-los.",
      input: messages.slice(-12).map(message => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: String(message.content).slice(0, 12000)
      }))
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Erro ao consultar a inteligência artificial."
    });
  }
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(root, "dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(root, "dist", "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log("CodeX AI iniciado na porta " + PORT);
});
