const { BoardCollaborator, Board, Column } = require("../models");

exports.createColumn = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title } = req.body;
    const userId = req.user.id;

    // Validation
    if (!title?.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Check permission
    const collaborator = await BoardCollaborator.findOne({
      where: { boardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can create columns" });
    }

    // Get next order number
    const maxOrder = await Column.max('order', {
      where: { parentBoardId: boardId }
    }) || 0;

    // Create column
    const column = await Column.create({
      title: title.trim(),
      parentBoardId: boardId,
      order: maxOrder + 1
    });

    // Update board's columnSequence
    const board = await Board.findByPk(boardId);
    const newSequence = [...(board.columnSequence || []), column.id];
    await board.update({ columnSequence: newSequence });

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${boardId}`).emit("column-created", {
      boardId,
      column,
      createdBy: req.user.userName
    });

    res.status(201).json({
      success: true,
      message: "Column created successfully",
      column
    });
  } catch (error) {
    console.error("Error creating column:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update column
exports.updateColumn = async (req, res) => {
  try {
    const { columnId } = req.params;
    const { title } = req.body;
    const userId = req.user.id;

    // Get column and check permission
    const column = await Column.findByPk(columnId);
    if (!column) {
      return res.status(404).json({ error: "Column not found" });
    }

    const collaborator = await BoardCollaborator.findOne({
      where: { boardId: column.parentBoardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can update columns" });
    }

    // Update column
    const updateData = {};
    if (title) updateData.title = title.trim();

    await column.update(updateData);

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${column.parentBoardId}`).emit("column-updated", {
      columnId,
      updates: updateData,
      updatedBy: req.user.userName
    });

    res.json({ success: true, message: "Column updated successfully" });
  } catch (error) {
    console.error("Error updating column:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete column
exports.deleteColumn = async (req, res) => {
  try {
    const { columnId } = req.params;
    const userId = req.user.id;

    // Get column and check permission
    const column = await Column.findByPk(columnId);
    if (!column) {
      return res.status(404).json({ error: "Column not found" });
    }

    const collaborator = await BoardCollaborator.findOne({
      where: { boardId: column.parentBoardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can delete columns" });
    }

    // Remove from board's columnSequence
    const board = await Board.findByPk(column.parentBoardId);
    const newSequence = (board.columnSequence || []).filter(id => id !== columnId);
    await board.update({ columnSequence: newSequence });

    // Delete column (cards will be cascade deleted based on your DB setup)
    await Column.destroy({ where: { id: columnId } });

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${column.parentBoardId}`).emit("column-deleted", {
      columnId,
      boardId: column.parentBoardId,
      deletedBy: req.user.userName
    });

    res.json({ success: true, message: "Column deleted successfully" });
  } catch (error) {
    console.error("Error deleting column:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Reorder columns
exports.reorderColumns = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { columnSequence } = req.body;
    const userId = req.user.id;

    // Check permission
    const collaborator = await BoardCollaborator.findOne({
      where: { boardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can reorder columns" });
    }

    // Update board's columnSequence
    await Board.update(
      { columnSequence },
      { where: { id: boardId } }
    );

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${boardId}`).emit("columns-reordered", {
      boardId,
      columnSequence,
      reorderedBy: req.user.userName
    });

    res.json({ success: true, message: "Columns reordered successfully" });
  } catch (error) {
    console.error("Error reordering columns:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
