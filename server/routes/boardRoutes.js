const express = require("express");
const router = express.Router();
const boardController = require("../controllers/boardController");

// POST /boards → create a new board
router.post("/", boardController.createBoard);

module.exports = router;
