import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const fixIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const collection = mongoose.connection.collection('apikeys');
    const indexes = await collection.indexes();
    console.log('Current indexes:', JSON.stringify(indexes, null, 2));

    // Look for index on 'key' field
    const oldIndex = indexes.find(idx => idx.key.hasOwnProperty('key'));
    if (oldIndex) {
      console.log('Dropping old index:', oldIndex.name);
      await collection.dropIndex(oldIndex.name);
      console.log('Index dropped successfully');
    } else {
      console.log('No old "key" index found');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error fixing indexes:', err);
    process.exit(1);
  }
};

fixIndexes();
