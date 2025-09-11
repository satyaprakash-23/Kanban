const express = require("express");
const router = express.Router();
const boardController = require("../controllers/boardController");
const { authenticateToken } = require('../middleware/auth');

// POST /boards → create a new board

router.post('/', authenticateToken, boardController.createBoard);
router.get('/my-boards', authenticateToken, boardController.getUserBoards);
router.get('/:boardId', authenticateToken, boardController.getBoardById);
router.put('/:boardId', authenticateToken, boardController.updateBoard);
router.delete('/:boardId', authenticateToken, boardController.deleteBoard);

module.exports = router;
