const express = require('express');
const auth = require('../middleware/auth');
const Job = require('../models/Job');
const User = require('../models/User');
const router = express.Router();

// @route   POST api/jobs
// @desc    Create a job
// @access  Private (Employer only)
router.post('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (user.role !== 'employer') {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    const { title, description, requirements, salary, location, type, experienceLevel, closingDate } = req.body;

    const newJob = new Job({
      title,
      description,
      requirements,
      salary,
      location,
      type,
      experienceLevel,
      closingDate,
      postedBy: req.userId
    });

    const job = await newJob.save();
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/jobs
// @desc    Get all jobs
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Get query parameters for search and filtering
    const { search, location, type, experienceLevel, page = 1, limit = 10 } = req.query;
    
    // Build query object
    let query = { status: 'active' }; // Only show active jobs
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { requirements: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    
    if (type) {
      query.type = type;
    }
    
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    const jobs = await Job.find(query)
      .populate('postedBy', 'name company')
      .sort({ datePosted: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/jobs/:id
// @desc    Get job by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name company email');

    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    res.json(job);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   PUT api/jobs/:id
// @desc    Update a job
// @access  Private (Employer only)
router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    // Check if user owns the job
    if (job.postedBy.toString() !== req.userId) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    const { title, description, requirements, salary, location, type, experienceLevel, closingDate, status } = req.body;

    const jobFields = {};
    if (title) jobFields.title = title;
    if (description) jobFields.description = description;
    if (requirements) jobFields.requirements = requirements;
    if (salary) jobFields.salary = salary;
    if (location) jobFields.location = location;
    if (type) jobFields.type = type;
    if (experienceLevel) jobFields.experienceLevel = experienceLevel;
    if (closingDate) jobFields.closingDate = closingDate;
    if (status) jobFields.status = status;

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: jobFields },
      { new: true }
    );

    res.json(updatedJob);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/jobs/:id
// @desc    Delete a job
// @access  Private (Employer only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    // Check if user owns the job
    if (job.postedBy.toString() !== req.userId) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    await Job.findByIdAndRemove(req.params.id);

    res.json({ msg: 'Job removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   GET api/jobs/my-jobs
// @desc    Get jobs posted by the current user
// @access  Private
router.get('/my-jobs', auth, async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.userId })
      .sort({ datePosted: -1 });

    res.json(jobs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;