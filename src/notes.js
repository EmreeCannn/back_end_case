import express from "express";
import jwt from "jsonwebtoken";
import pkg from "@prisma/client";
import prisma from "./prisma.js";
const { PrismaClient,NoteStatus } = pkg;

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

// Auth middleware
function auth(req, res, next) {
  const bearer = req.headers.authorization;
  //  ben /api endpointine  istek atarken front-end kısmında header altında authoraziton içine tokenimi  veririm
  //  bu token jwt.sign ile oluşturulmuş tokendir
  if (!bearer) {
    return res.status(401).send("Dont Have Header");
  }
  // benim tokenim şu şekildedir "bearer kscmlakscnalkcjnackjasncaskşjbvak"
  const [, token] = bearer.split(' ');

  if (!token) {
    console.log("here");
    return res.status(401).send("Not Have Token");
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // jwt.verify bana tokenin içindeki payload ı geri getirir
    req.user = payload;
    // Burada client’tan gelen bir veri yok.
    // Sen middleware içinde manuel olarak req objesine yeni bir property ekliyorsun.
    // Yani req aslında sıradan bir JS objesi gibi davranıyor, istediğin property’i koyabiliyorsun.
    console.log(payload);
    next();
  } catch (e) {
    console.error(e);
    return res.status(401).send(" Not Authorized "); 
  }
}

// Create note → queued
router.post("/", auth, async (req, res) => {
  const { rawText } = req.body;
  if (!rawText) return res.status(400).json({ error: "rawText required" });

  const note = await prisma.note.create({
    data: { rawText, status: NoteStatus.queued, userId: req.user.userId },
  });
  res.json(note);
});

// Get note by id
router.get("/:id", auth, async (req, res) => {
  const id = req.params.id; // UUID string
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note) return res.status(404).json({ error: "Not found" });

  if (req.user.role !== "ADMIN" && note.userId !== req.user.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }
  res.json(note);
});

// List notes
router.get("/", auth, async (req, res) => {
  const { status } = req.query;
  let filters = {};
  if (status) {
    filters.status = status;
  } 
  if (req.user.role !== "ADMIN") {
    filters.userId = req.user.userId;
  }
  const notes = await prisma.note.findMany({
    where: filters,
  });
  res.json(notes);
});
export default router;
