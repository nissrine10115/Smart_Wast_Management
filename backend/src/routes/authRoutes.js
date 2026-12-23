const express = require("express");
const router = express.Router();

// استيراد دوال Authentication
const {
    register,
    login
} = require("../controllers/authController");

// Route لإنشاء حساب
router.post("/register", register);

// Route لتسجيل الدخول
router.post("/login", login);

module.exports = router;