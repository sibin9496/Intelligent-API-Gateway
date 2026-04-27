import bcrypt from 'bcryptjs';

const password = 'password';
const hash = await bcrypt.hash(password, 10);
console.log(`Password: ${password}`);
console.log(`Hash: ${hash}`);

// Verify it works
const match = await bcrypt.compare(password, hash);
console.log(`Verification: ${match}`);
