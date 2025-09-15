import dotenv from "dotenv";
import { PrismaClient, NoteStatus } from "@prisma/client";
import prisma from "./prisma.js";
import OpenAI from "openai";

dotenv.config();


// OpenRouter client
const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const INTERVAL_MS = 5000;

async function summarize(text) {
  const resp = await client.chat.completions.create({
    model: "openai/gpt-4o-mini", // veya "meta-llama/llama-3.1-8b-instruct"
    messages: [
      { role: "system", content: "You are a helpful assistant that summarizes text briefly." },
      { role: "user", content: `Summarize this text in 3 sentences:\n\n${text}` },
    ],
  });
  return resp.choices[0].message.content;
}

async function processNotes() {
  const queued = await prisma.note.findMany({
    where: { status: NoteStatus.queued },
    take: 3,
  });

  for (const note of queued) {
    console.log(`⚡ Processing note ${note.id}`);

    await prisma.note.update({
      where: { id: note.id },
      data: { status: NoteStatus.processing },
    });

    try {
      const summary = await summarize(note.rawText);
      await prisma.note.update({
        where: { id: note.id },
        data: { status: NoteStatus.done, summary },
      });
      console.log(`✅ Done: ${note.id}`);
    } catch (err) {
      console.error("❌ Error summarizing:", err.message);
      await prisma.note.update({
        where: { id: note.id },
        data: { status: NoteStatus.failed },
      });
    }
  }
}

setInterval(processNotes, INTERVAL_MS);
