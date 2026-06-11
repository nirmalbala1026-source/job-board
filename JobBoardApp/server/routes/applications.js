const express = require('express');
const auth = require('../middleware/auth');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const router = express.Router();

// @route   POST api/applications
// @desc    Apply for a job
// @access  Private (Candidate only)
router.post('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (user.role !== 'candidate') {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    const { job, resume, coverLetter } = req.body;

    // Check if job exists
    const jobExists = await Job.findById(job);
    if (!jobExists) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    // Check if user has already applied for this job
    const existingApplication = await Application.findOne({
      job: job,
      applicant: req.userId
    });

    if (existingApplication) {
      return res.status(400).json({ msg: 'You have already applied for this job' });
    }

    const newApplication = new Application({
      job,
      applicant: req.userId,
      resume,
      coverLetter
    });

    const application = await newApplication.save();

    // Add application to job's applications array
    await Job.findByIdAndUpdate(job, {
      $push: { applications: {
        user: req.userId,
        resume: resume,
        coverLetter: coverLetter
      }}
    });

    // Send notification email to employer
    try {
      const employer = await User.findById(jobExists.postedBy);
      await sendEmail({
        email: employer.email,
        subject: 'New Job Application Received',
        html: `
          <h2>New Job Application</h2>
          <p>You have received a new application for the job: <strong>${jobExists.title}</strong></p>
          <p>From: ${user.name} (${user.email})</p>
          <p>Applied on: ${new Date().toLocaleDateString()}</p>
          <p>Please check your dashboard for more details.</p>
        `
      });
    } catch (emailErr) {
      console.error('Error sending application notification email:', emailErr);
      // Don't fail the application if email fails
    }

    res.json(application);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/applications/my-applications
// @desc    Get applications submitted by the current user
// @access  Private
router.get('/my-applications', auth, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.userId })
      .populate('job', 'title description location')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/applications/job/:jobId
// @desc    Get applications for a specific job (Employer only)
// @access  Private
router.get('/job/:jobId', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    // Check if user is the job poster
    if (job.postedBy.toString() !== req.userId) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/applications/:id/status
// @desc    Update application status (Employer only)
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ msg: 'Application not found' });
    }

    // Check if user is the job poster
    const job = await Job.findById(application.job);
    if (job.postedBy.toString() !== req.userId) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    // Update application status
    application.status = status;
    application.updatedAt = Date.now();
    await application.save();

    // Update job's application status
    await Job.updateOne(
      { _id: application.job, "applications.user": application.applicant },
      { $set: { "applications.$.status": status } }
    );

    // Send notification email to applicant
    try {
      const applicant = await User.findById(application.applicant);
      const jobDetails = await Job.findById(application.job);

      let statusMessage = '';
      let subject = '';

      switch(status) {
        case 'accepted':
          statusMessage = 'Congratulations! Your application has been accepted.';
          subject = 'Application Status Update - Accepted';
          break;
        case 'rejected':
          statusMessage = 'We regret to inform you that your application has been rejected.';
          subject = 'Application Status Update - Rejected';
          break;
        case 'reviewed':
          statusMessage = 'Your application is under review.';
          subject = 'Application Status Update - Under Review';
          break;
        default:
          statusMessage = `Your application status has been updated to: ${status}.`;
          subject = 'Application Status Update';
      }

      await sendEmail({
        email: applicant.email,
        subject: subject,
        html: `
          <h2>Application Status Update</h2>
          <p>For the job: <strong>${jobDetails.title}</strong></p>
          <p>${statusMessage}</p>
          <p>Applied on: ${new Date(application.appliedAt).toLocaleDateString()}</p>
          <p>Updated on: ${new Date(application.updatedAt).toLocaleDateString()}</p>
        `
      });
    } catch (emailErr) {
      console.error('Error sending status update email:', emailErr);
      // Don't fail the status update if email fails
    }

    res.json(application);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;