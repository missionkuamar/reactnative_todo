const express = require('express');
const router = express.Router();
const {
  createArticle, getArticles, getArticleBySlug, updateArticle,
  deleteArticle, toggleLike, toggleBookmark, getMyArticles,
  getSavedArticles, getArticlesByAuthor,
} = require('../controllers/articleController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/', getArticles);
router.get('/my-articles', protect, getMyArticles);
router.get('/saved', protect, getSavedArticles);
router.get('/author/:userId', getArticlesByAuthor);
router.get('/:slug', getArticleBySlug);

// Protected routes
router.post('/', protect, upload.single('coverImage'), createArticle);
router.put('/:id', protect, upload.single('coverImage'), updateArticle);
router.delete('/:id', protect, deleteArticle);
router.put('/:id/like', protect, toggleLike);
router.put('/:id/bookmark', protect, toggleBookmark);

module.exports = router;