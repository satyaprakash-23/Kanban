const jwt = require("jsonwebtoken");
require("dotenv").config();

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET || "your_jwt_secret", // 🔑 use env var
    { expiresIn: "7d" }
  );
};

module.exports = { generateToken };
