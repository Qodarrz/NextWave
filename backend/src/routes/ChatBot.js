import express from "express";
import { check } from "express-validator";
import askChatbot  from "../controllers/chatbotController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message tidak boleh kosong" });
    }

    const reply = await askChatbot(message);
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
