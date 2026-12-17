const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Error: MONGO_URI environment variable is not defined.');
    console.error('Please configure server/.env using server/.env.example.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error(
      'Verify your MONGO_URI in server/.env, network access (IP allowlist in MongoDB Atlas), and database credentials.'
    );
    process.exit(1);
  }
};

module.exports = connectDB;
