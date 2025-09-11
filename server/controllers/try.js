const { Board, User, BoardMember } = require('../models');

// Create board
module.exports.createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;
    const ownerId = req.user.id; // From auth middleware

    const board = await Board.create({
      title,
      description,
      ownerId
    });

    // Add owner as board member
    await BoardMember.create({
      boardId: board.id,
      userId: ownerId,
      role: 'owner'
    });

    res.status(201).json({
      message: "Board created successfully",
      board
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Invite user to board
module.exports.inviteUserToBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { email, role = 'editor' } = req.body;

    // Find board
    const board = await Board.findByPk(boardId);
    if (!board) {
      return res.status(404).json({ error: "Board not found" });
    }

    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if already member
    const existingMember = await BoardMember.findOne({
      where: { boardId, userId: user.id }
    });
    if (existingMember) {
      return res.status(400).json({ error: "User already a member" });
    }

    // Add to board
    await BoardMember.create({
      boardId,
      userId: user.id,
      role
    });

    // Socket notification
    const io = req.app.get("io");
    io.to(`user-${user.id}`).emit("board-invitation", {
      boardId,
      boardTitle: board.title,
      invitedBy: req.user.userName,
      role
    });

    res.json({ message: "User invited successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get user's boards
module.exports.getUserBoards = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const boards = await Board.findAll({
      include: [{
        model: BoardMember,
        where: { userId },
        attributes: ['role']
      }]
    });

    res.json(boards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};