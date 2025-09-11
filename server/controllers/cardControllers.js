const { BoardCollaborator,Card, Column } = require("../models");

exports.createCard = async (req, res) => {
  try {
    const { columnId } = req.params;
    const { title, description, assigneeId, labels, dueDate } = req.body;
    const userId = req.user.id;

    // Validation
    if (!title?.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Get column and check permission
    const column = await Column.findByPk(columnId);
    if (!column) {
      return res.status(404).json({ error: "Column not found" });
    }

    const collaborator = await BoardCollaborator.findOne({
      where: { boardId: column.parentBoardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can create cards" });
    }

    // Get next order number
    const maxOrder = await Card.max('order', {
      where: { parentColumnId: columnId }
    }) || 0;

    // Create card
    const card = await Card.create({
      title: title.trim(),
      description: description?.trim() || "",
      parentColumnId: columnId,
      assigneeId: assigneeId || null,
      labels: labels || [],
      dueDate: dueDate || null,
      order: maxOrder + 1
    });

    // Get card with assignee info
    const cardWithAssignee = await Card.findByPk(card.id, {
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'userName']
      }]
    });

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${column.parentBoardId}`).emit("card-created", {
      boardId: column.parentBoardId,
      columnId,
      card: cardWithAssignee,
      createdBy: req.user.userName
    });

    res.status(201).json({
      success: true,
      message: "Card created successfully",
      card: cardWithAssignee
    });
  } catch (error) {
    console.error("Error creating card:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update card
exports.updateCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const { title, description, assigneeId, labels, dueDate } = req.body;
    const userId = req.user.id;

    // Get card and check permission
    const card = await Card.findByPk(cardId, {
      include: [{ model: Column }]
    });

    if (!card) {
      return res.status(404).json({ error: "Card not found" });
    }

    const collaborator = await BoardCollaborator.findOne({
      where: { boardId: card.Column.parentBoardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can update cards" });
    }

    // Update card
    const updateData = {};
    if (title) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (assigneeId !== undefined) updateData.assigneeId = assigneeId;
    if (labels) updateData.labels = labels;
    if (dueDate !== undefined) updateData.dueDate = dueDate;

    await card.update(updateData);

    // Get updated card with relations
    const updatedCard = await Card.findByPk(cardId, {
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'userName']
      }]
    });

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${card.Column.parentBoardId}`).emit("card-updated", {
      cardId,
      card: updatedCard,
      updates: updateData,
      updatedBy: req.user.userName
    });

    res.json({ success: true, message: "Card updated successfully", card: updatedCard });
  } catch (error) {
    console.error("Error updating card:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Move card (drag & drop)
exports.moveCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const { newColumnId, newOrder, oldColumnId } = req.body;
    const userId = req.user.id;

    // Get card and check permission
    const card = await Card.findByPk(cardId, {
      include: [{ model: Column }]
    });

    if (!card) {
      return res.status(404).json({ error: "Card not found" });
    }

    const collaborator = await BoardCollaborator.findOne({
      where: { boardId: card.Column.parentBoardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can move cards" });
    }

    // Update card's column and order
    await card.update({
      parentColumnId: newColumnId,
      order: newOrder
    });

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${card.Column.parentBoardId}`).emit("card-moved", {
      cardId,
      oldColumnId,
      newColumnId,
      newOrder,
      movedBy: req.user.userName
    });

    res.json({ success: true, message: "Card moved successfully" });
  } catch (error) {
    console.error("Error moving card:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete card
exports.deleteCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const userId = req.user.id;

    // Get card and check permission
    const card = await Card.findByPk(cardId, {
      include: [{ model: Column }]
    });

    if (!card) {
      return res.status(404).json({ error: "Card not found" });
    }

    const collaborator = await BoardCollaborator.findOne({
      where: { boardId: card.Column.parentBoardId, userId, role: 'editor' }
    });

    if (!collaborator) {
      return res.status(403).json({ error: "Only editors can delete cards" });
    }

    const boardId = card.Column.parentBoardId;
    const columnId = card.parentColumnId;

    // Delete card
    await Card.destroy({ where: { id: cardId } });

    // Real-time update
    const io = req.app.get("io");
    io.to(`board-${boardId}`).emit("card-deleted", {
      cardId,
      columnId,
      boardId,
      deletedBy: req.user.userName
    });

    res.json({ success: true, message: "Card deleted successfully" });
  } catch (error) {
    console.error("Error deleting card:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
