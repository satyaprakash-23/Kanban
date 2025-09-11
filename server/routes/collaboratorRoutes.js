const express = require("express");
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const collaboratorController = require("../controllers/collaboratorController");

router.post('/:boardId/collaborators', authenticateToken, collaboratorController.inviteCollaborator);
router.delete('/:boardId/collaborators/:userId', authenticateToken, collaboratorController.removeCollaborator);
router.put('/:boardId/collaborators/:userId', authenticateToken, collaboratorController.updateCollaboratorRole);

module.exports = router;