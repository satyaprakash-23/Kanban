const bcrypt = require("bcrypt");
const { User } = require("../models");
const { generateToken } = require("../utils/generateToken");


// ✅ Signup Controller
const signup = async (req, res) => {
  try {
    const { email, password, userName } = req.body;

    // check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // hash password
    const hashPassword = await bcrypt.hash(password, 10);

    // create new user
    const user = await User.create({
      email,
      password: hashPassword,
      userName,
    });

    // generate token
    const token = generateToken(user);

    // set cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });

    res.json({ message: "User registered successfully", user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ✅ Login Controller
const login = async (req, res) => {
  try {

      console.log('=== DEBUG INFO ===');
    console.log('req.body:', req.body);
    console.log('req.headers:', req.headers);
    console.log('Content-Type:', req.get('Content-Type'));
    console.log('Raw body available?', req.rawBody);
    console.log('==================');
    
    const { email, password } = req.body;

    // find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // generate token
    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });

    res.json({ message: "Login successful", user });
  } catch (err) {
    console.log("hi");
    res.status(400).json({ error: err.message });
  }
};

// ✅ Logout Controller
const logout = (req, res) => {
  res.cookie("token", null, { expires: new Date(0) });
  res.json({ message: "Logged out successfully" });
};

const getCurrentUser = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({ user: req.user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
module.exports = { signup, login, logout,getCurrentUser  };
