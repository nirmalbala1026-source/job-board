const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoMemoryServer } = require('mongodb-memory-server');
const seedMemoryDB = require('./data/seedMemoryDB');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));

const PORT = process.env.PORT || 5000;

// Setup MongoDB memory server for development
async function startServer() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  // Connect to MongoDB
  await mongoose.connect(uri);

  // Seed the database with sample data
  await seedMemoryDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('MongoDB in-memory server connected');
    console.log('Sample login credentials:');
    console.log('Candidate: john.doe@example.com / password123');
    console.log('Candidate: jane.smith@example.com / password123');
    console.log('Employer: hr@techcorp.com / password123');
    console.log('Employer: contact@bizsolutions.com / password123');
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  process.exit(0);
});