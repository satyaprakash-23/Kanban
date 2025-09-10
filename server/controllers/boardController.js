const { Board, User } = require("../models");

module.exports.createBoard = async (req, res) => {
  try {
    const { title, description, ownerId } = req.body;

    // 1️⃣ Validate owner
    const owner = await User.findByPk(ownerId);
    if (!owner) {
      return res.status(404).json({ error: "Owner not found" });
    }

    // 2️⃣ Create new board
    const newBoard = await Board.create({
      title,
      description,
      ownerId,
      columnSequence: [], // empty at start
    });

    // 3️⃣ Assign socket room (boardId as room name)
    const io = req.app.get("io"); // we’ll inject io into Express
    io.to(ownerId).emit("board-created", { boardId: newBoard.id, title: newBoard.title });

    return res.status(201).json(newBoard);
  } catch (err) {
    console.error("❌ Error creating board:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
