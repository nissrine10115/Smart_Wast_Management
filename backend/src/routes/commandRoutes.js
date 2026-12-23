const express = require("express");
const router = express.Router();

const { createCommand } = require("../controllers/commandController");

// Middleware للتحقق من هوية المستخدم
const { verifyToken } = require("../middleware/authMiddleware");

// حماية Route ديال إرسال أوامر LED
router.post("/", verifyToken, createCommand);

module.exports = router;