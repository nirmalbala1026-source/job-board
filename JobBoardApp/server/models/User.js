const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String, // 'employer' or 'candidate'
    required: true
  },
  company: {
    type: String, // For employers
    required: false
  },
  profile: {
    bio: {
      type: String,
      required: false
    },
    skills: [{
      type: String
    }],
    experience: [{
      title: String,
      company: String,
      start: Date,
      end: Date,
      description: String
    }],
    education: [{
      school: String,
      degree: String,
      fieldOfStudy: String,
      start: Date,
      end: Date
    }],
    resume: String // File path for resume
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);