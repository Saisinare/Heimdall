import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/heimdall_orgs';

// Tests pass a database name, so they never touch the real data.
export async function connectDB(dbName) {
  const uri = process.env.MONGODB_URI || DEFAULT_URI;

  // Give up after 5 seconds instead of the default 30, so a stopped MongoDB is obvious.
  const options = { serverSelectionTimeoutMS: 5000 };
  if (dbName) options.dbName = dbName;

  await mongoose.connect(uri, options);
  console.log('Connected to MongoDB');
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
