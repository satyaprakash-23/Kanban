const express = require("express");
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const cardController = require("../controllers/cardController");


router.post('/columns/:columnId/cards', authenticateToken, cardController.createCard);
router.put('/cards/:cardId', authenticateToken, cardController.updateCard);
router.put('/cards/:cardId/move', authenticateToken, cardController.moveCard);
router.delete('/cards/:cardId', authenticateToken, cardController.deleteCard);

module.exports = router;
