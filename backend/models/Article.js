const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    content: { type: String, required: true }, // Markdown content
    coverImage: { type: String, default: '' },
    category: {
      type: String,
      required: true,
      enum: ['Tech', 'React', 'AI', 'Design', 'Career', 'Lifestyle', 'Coding', 'News'],
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    readTime: { type: Number, default: 1 },
  },
  { timestamps: true }
);

// Auto-generate slug and calculate read time (no `next` callback in Mongoose 9 sync hook)
articleSchema.pre('save', function () {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // remove special chars
      .replace(/\s+/g, '-') // spaces to hyphens
      .replace(/-+/g, '-'); // multiple hyphens to single
  }
  if (this.isModified('content')) {
    const wordCount = this.content.trim().split(/\s+/).length;
    this.readTime = Math.max(1, Math.ceil(wordCount / 200)); // 200 words/min
  }
});

// Text index for search
articleSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.model('Article', articleSchema);