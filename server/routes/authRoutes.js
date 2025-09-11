const express = require("express");
const { signup, login, logout,getCurrentUser } = require("../controllers/authController");

const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authenticateToken, getCurrentUser);

module.exports = router;
