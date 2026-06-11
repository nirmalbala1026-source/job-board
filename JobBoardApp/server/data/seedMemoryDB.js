const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { sampleUsers, sampleJobs } = require('./sampleData');
const User = require('../models/User');
const Job = require('../models/Job');

// Function to seed the in-memory database (expects mongoose to already be connected)
const seedMemoryDB = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});
    console.log('Cleared existing data');

    // Hash passwords and create users
    const usersWithHashedPasswords = await Promise.all(
      sampleUsers.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password, salt);
        return {
          ...user,
          password: hashedPassword
        };
      })
    );

    // Insert users
    const insertedUsers = await User.insertMany(usersWithHashedPasswords);
    console.log(`Inserted ${insertedUsers.length} users`);

    // Find employer users to assign as job posters
    const employerUsers = insertedUsers.filter(user => user.role === 'employer');
    
    // Add postedBy field to jobs and insert them
    const jobsWithPosters = sampleJobs.map((job, index) => ({
      ...job,
      postedBy: employerUsers[index % employerUsers.length]._id
    }));

    const insertedJobs = await Job.insertMany(jobsWithPosters);
    console.log(`Inserted ${insertedJobs.length} jobs`);

    console.log('Database seeding completed with sample data');
    console.log('Sample login credentials:');
    console.log('Candidate: john.doe@example.com / password123');
    console.log('Candidate: jane.smith@example.com / password123');
    console.log('Employer: hr@techcorp.com / password123');
    console.log('Employer: contact@bizsolutions.com / password123');

    return true;
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

module.exports = seedMemoryDB;