exports.inviteCollaborator = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { email, role = 'editor' } = req.body;
    const inviterId = req.user.id;

    // Validate role
    if (!['editor', 'viewer'].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    // Check if inviter has permission
    const inviterCollaborator = await BoardCollaborator.findOne({
      where: { boardId, userId: inviterId, role: 'editor' }
    });

    if (!inviterCollaborator) {
      return res.status(403).json({ error: "Only editors can invite collaborators" });
    }

    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if already collaborator
    const existingCollaborator = await BoardCollaborator.findOne({
      where: { boardId, userId: user.id }
    });

    if (existingCollaborator) {
      return res.status(400).json({ error: "User is already a collaborator" });
    }

    // Add collaborator
    await BoardCollaborator.create({
      boardId,
      userId: user.id,
      role
    });

    // Get board info for notification
    const board = await Board.findByPk(boardId, {
      attributes: ['title']
    });

    // Real-time notification
    const io = req.app.get("io");
    io.to(`user-${user.id}`).emit("board-invitation", {
      boardId,
      boardTitle: board.title,
      invitedBy: req.user.userName,
      role
    });

    // Notify board members
    io.to(`board-${boardId}`).emit("collaborator-added", {
      boardId,
      newCollaborator: {
        id: user.id,
        userName: user.userName,
        email: user.email,
        role
      },
      addedBy: req.user.userName
    });

    res.json({
      success: true,
      message: "Collaborator invited successfully",
      collaborator: {
        id: user.id,
        userName: user.userName,
        email: user.email,
        role
      }
    });
  } catch (error) {
    console.error("Error inviting collaborator:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Remove collaborator
exports.removeCollaborator = async (req, res) => {
  try {
    const { boardId, userId } = req.params;
    const requesterId = req.user.id;

    // Check permission - only editors can remove
    const requester = await BoardCollaborator.findOne({
      where: { boardId, userId: requesterId, role: 'editor' }
    });

    if (!requester) {
      return res.status(403).json({ error: "Only editors can remove collaborators" });
    }

    // Can't remove board owner
    const board = await Board.findByPk(boardId);
    if (board.ownerId === userId) {
      return res.status(400).json({ error: "Cannot remove board owner" });
    }

    // Remove collaborator
    const deleted = await BoardCollaborator.destroy({
      where: { boardId, userId }
    });

    if (!deleted) {
      return res.status(404).json({ error: "Collaborator not found" });
    }

    // Real-time notification
    const io = req.app.get("io");
    io.to(`board-${boardId}`).emit("collaborator-removed", {
      boardId,
      removedUserId: userId,
      removedBy: req.user.userName
    });

    res.json({ success: true, message: "Collaborator removed successfully" });
  } catch (error) {
    console.error("Error removing collaborator:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update collaborator role
exports.updateCollaboratorRole = async (req, res) => {
  try {
    const { boardId, userId } = req.params;
    const { role } = req.body;
    const requesterId = req.user.id;

    // Validate role
    if (!['editor', 'viewer'].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    // Check permission
    const requester = await BoardCollaborator.findOne({
      where: { boardId, userId: requesterId, role: 'editor' }
    });

    if (!requester) {
      return res.status(403).json({ error: "Only editors can update roles" });
    }

    // Update role
    const [updated] = await BoardCollaborator.update(
      { role },
      { where: { boardId, userId } }
    );

    if (!updated) {
      return res.status(404).json({ error: "Collaborator not found" });
    }

    res.json({ success: true, message: "Role updated successfully" });
  } catch (error) {
    console.error("Error updating role:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
