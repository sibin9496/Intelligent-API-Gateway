import redis from 'redis';

const client = redis.createClient({ url: process.env.REDIS_URL });
let isConnected = false;
let hasLoggedError = false; // Prevent duplicate error logs

client.on('error', (err) => {
  // Only log the error once to avoid spam
  if (!hasLoggedError && err.code === 'ECONNREFUSED') {
    hasLoggedError = true;
    console.warn('⚠️ Redis unavailable - app will work without rate limiting');
  }
});

client.on('connect', () => {
  isConnected = true;
  console.log('✅ Redis connected');
});

// Try to connect but don't block if it fails
client.connect().catch(() => {
  if (!hasLoggedError) {
    hasLoggedError = true;
    console.warn('⚠️ Redis not available - rate limiting disabled');
  }
});

export { client, isConnected };
export default client;