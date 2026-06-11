const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    type: String,
    required: true
  },
  salary: {
    min: Number,
    max: Number
  },
  location: {
    type: String,
    required: true
  },
  type: {
    type: String, // Full-time, Part-time, Contract, etc.
    required: true
  },
  experienceLevel: {
    type: String, // Entry, Mid, Senior, Executive
    required: true
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applications: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resume: String,
    coverLetter: String,
    status: {
      type: String,
      default: 'pending', // pending, accepted, rejected
      enum: ['pending', 'accepted', 'rejected']
    },
    appliedAt: {
      type: Date,
      default: Date.now
    }
  }],
  datePosted: {
    type: Date,
    default: Date.now
  },
  closingDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    default: 'active', // active, inactive, filled
    enum: ['active', 'inactive', 'filled']
  }
});

module.exports = mongoose.model('Job', JobSchema);