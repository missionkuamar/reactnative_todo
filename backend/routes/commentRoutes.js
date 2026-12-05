const express = require('express');
const router = express.Router();
const { addComment, getComments, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// Nested under article
router.route('/article/:articleId')
  .get(getComments)
  .post(protect, addComment);

router.delete('/:id', protect, deleteComment);

module.exports = router;