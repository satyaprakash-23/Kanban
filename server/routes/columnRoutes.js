const express = require("express");
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const columnController = require("../controllers/columnController");


router.post('/:boardId/columns', authenticateToken, columnController.createColumn);
router.put('/columns/:columnId', authenticateToken, columnController.updateColumn);
router.delete('/columns/:columnId', authenticateToken, columnController.deleteColumn);
router.put('/:boardId/columns/reorder', authenticateToken, columnController.reorderColumns);


module.exports = router;