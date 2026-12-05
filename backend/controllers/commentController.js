const Comment = require('../models/Comment');
const Article = require('../models/Article');

// @desc Add comment
exports.addComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Content required' });

    const article = await Article.findById(req.params.articleId);
    if (!article) return res.status(404).json({ message: 'Article not found' });

    const comment = await Comment.create({
      content,
      article: req.params.articleId,
      user: req.user._id,
    });

    await comment.populate('user', 'name avatar');
    res.status(201).json(comment);
  } catch (error) { next(error); }
};

// @desc Get comments for an article
exports.getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ article: req.params.articleId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (error) { next(error); }
};

// @desc Delete comment
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await comment.deleteOne();
    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) { next(error); }
};