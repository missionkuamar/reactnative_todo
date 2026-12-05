const Article = require('../models/Article');
const User = require('../models/User');

// @desc Create article (draft or publish)
exports.createArticle = async (req, res, next) => {
  try {
    const { title, content, category, tags, status } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content required' });
    }

    const article = await Article.create({
      title,
      content,
      category: category || 'Tech',
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      status: status || 'published',
      author: req.user._id,
      coverImage: req.file ? req.file.path : '',
    });

    await article.populate('author', 'name avatar');
    res.status(201).json({ success: true, article });
  } catch (error) { next(error); }
};

// @desc Get all articles (with pagination, search, filter)
exports.getArticles = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, category } = req.query;

    let filter = { status: 'published' };

    if (category && category !== 'All') filter.category = category;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const total = await Article.countDocuments(filter);
    const articles = await Article.find(filter)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      data: articles,
      pagination: { total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) { next(error); }
};

// @desc Get single article by slug
exports.getArticleBySlug = async (req, res, next) => {
  try {
    const article = await Article.findOne({ slug: req.params.slug })
      .populate('author', 'name avatar bio');
    
    if (!article) return res.status(404).json({ message: 'Article not found' });
    res.json(article);
  } catch (error) { next(error); }
};

// @desc Update article
exports.updateArticle = async (req, res, next) => {
  try {
    let article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Not found' });

    if (article.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, content, category, tags, status } = req.body;
    
    if (title) article.title = title;
    if (content) article.content = content;
    if (category) article.category = category;
    if (tags) article.tags = tags.split(',').map(t => t.trim());
    if (status) article.status = status;
    if (req.file) article.coverImage = req.file.path;

    const updated = await article.save();
    await updated.populate('author', 'name avatar');
    res.json({ success: true, article: updated });
  } catch (error) { next(error); }
};

// @desc Delete article
exports.deleteArticle = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Not found' });

    if (article.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await article.deleteOne();
    res.json({ success: true, message: 'Article deleted' });
  } catch (error) { next(error); }
};

// @desc Toggle Like
exports.toggleLike = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Not found' });

    const index = article.likes.indexOf(req.user._id);
    if (index === -1) {
      article.likes.push(req.user._id);
    } else {
      article.likes.splice(index, 1);
    }
    await article.save();
    res.json({ likes: article.likes });
  } catch (error) { next(error); }
};

// @desc Toggle Bookmark
exports.toggleBookmark = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const index = user.savedArticles.indexOf(req.params.id);

    if (index === -1) {
      user.savedArticles.push(req.params.id);
    } else {
      user.savedArticles.splice(index, 1);
    }
    await user.save();
    res.json({ savedArticles: user.savedArticles });
  } catch (error) { next(error); }
};

// @desc Get My Articles (with drafts)
exports.getMyArticles = async (req, res, next) => {
  try {
    const articles = await Article.find({ author: req.user._id })
      .sort({ createdAt: -1 });
    res.json(articles);
  } catch (error) { next(error); }
};

// @desc Get Saved Articles
exports.getSavedArticles = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({ path: 'savedArticles', populate: { path: 'author', select: 'name avatar' } });
    res.json(user.savedArticles);
  } catch (error) { next(error); }
};

// @desc Get articles by author (for profile page)
exports.getArticlesByAuthor = async (req, res, next) => {
  try {
    const articles = await Article.find({ author: req.params.userId, status: 'published' })
      .populate('author', 'name avatar bio')
      .sort({ createdAt: -1 });
    res.json(articles);
  } catch (error) { next(error); }
};