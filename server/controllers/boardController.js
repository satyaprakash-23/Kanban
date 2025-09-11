const { Board, User, BoardCollaborator, Column, Card } = require('../models');

// Create new board
exports.createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;
    const ownerId = req.user.id;

    // Validation
    if (!title?.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Create board
    const board = await Board.create({
      title: title.trim(),
      description: description?.trim() || "",
      ownerId,
      columnSequence: []
    });

    // Add owner as collaborator with editor role
    await BoardCollaborator.create({
      boardId: board.id,
      userId: ownerId,
      role: 'editor'
    });

    res.status(201).json({
      success: true,
      message: "Board created successfully",
      board
    });
  } catch (error) {
    console.error("Error creating board:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get user's boards
exports.getUserBoards = async (req, res) => {
  try {
    const userId = req.user.id;

    const boards = await Board.findAll({
      include: [
        {
          model: User,
          through: { model: BoardCollaborator },
          where: { id: userId },
          attributes: ['id', 'userName', 'email'],
          through: { attributes: ['role'] }
        },
        {
          model: User,
          as: 'User', // Owner
          attributes: ['id', 'userName']
        }
      ]
    });

    res.json({ success: true, boards });
  } catch (error) {
    console.error("Error fetching boards:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get single board with full details
exports.getBoardById = async (req, res) => {
  try {
    const { boardId } = req.params;
    const userId = req.user.id;

    // Check if user has access to this board
    const collaborator = await BoardCollaborator.findOne({
      where: { boardId, userId }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Access denied" });
    }

    const board = await Board.findByPk(boardId, {
      include: [
        {
          model: Column,
          include: [{
            model: Card,
            include: [{
              model: User,
              as: 'User',
              attributes: ['id', 'userName']
            }],
            order: [['order', 'ASC']]
          }],
          order: [['order', 'ASC']]
        },
        {
          model: User,
          through: { model: BoardCollaborator },
          attributes: ['id', 'userName', 'email'],
          through: { attributes: ['role'] }
        },
        {
          model: User,
          as: 'User', // Owner
          attributes: ['id', 'userName']
        }
      ]
    });

    res.json({ success: true, board, userRole: collaborator.role });
  } catch (error) {
    console.error("Error fetching board:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update board
exports.updateBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title, description, columnSequence } = req.body;
    const userId = req.user.id;

    // Check permission
    const collaborator = await BoardCollaborator.findOne({
      where: { boardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can update boards" });
    }

    const updateData = {};
    if (title) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (columnSequence) updateData.columnSequence = columnSequence;

    await Board.update(updateData, { where: { id: boardId } });

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${boardId}`).emit("board-updated", {
      boardId,
      updates: updateData,
      updatedBy: req.user.userName
    });

    res.json({ success: true, message: "Board updated successfully" });
  } catch (error) {
    console.error("Error updating board:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete board
exports.deleteBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    const userId = req.user.id;

    // Only owner can delete
    const board = await Board.findOne({
      where: { id: boardId, ownerId: userId }
    });

    if (!board) {
      return res.status(403).json({ error: "Only board owner can delete" });
    }

    await Board.destroy({ where: { id: boardId } });

    res.json({ success: true, message: "Board deleted successfully" });
  } catch (error) {
    console.error("Error deleting board:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};