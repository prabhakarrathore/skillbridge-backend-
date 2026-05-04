const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['learner', 'teacher'], required: true },
  skills: [{ type: String }],
  price: { type: Number, default: 0 },
  bio: { type: String, default: '' },
  youtubeVideoUrl: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
