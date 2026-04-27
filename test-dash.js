import fetch from 'node-fetch'; // assuming fetch is built-in in node 18+
import fs from 'fs';

// To test we will read testUsers.json, find admin34, make a local login, get a token, and run the requests
import jwt from 'jsonwebtoken';

const token = jwt.sign({ id: 'dummy_id', email: 'admin34@example.com', role: 'admin' }, 'your_fallback_secret_for_development', { expiresIn: '1h' });

const urls = ['/api/admin/stats', '/api/admin/users', '/api/admin/options'];

(async () => {
  for (const path of urls) {
    try {
      const res = await fetch(`http://localhost:5050${path}`, { headers: { Authorization: `Bearer ${token}` } });
      const text = await res.text();
      console.log(`[${res.status}] ${path}: ${text.substring(0, 100)}`);
    } catch(e) {
      console.error(e);
    }
  }
})();
