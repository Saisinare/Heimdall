import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/heimdall';

export async function connectDB() {
  const uri = process.env.MONGODB_URI || DEFAULT_URI;

  // Give up after 5 seconds instead of the default 30, so a stopped MongoDB is obvious.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log('Connected to MongoDB');
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
