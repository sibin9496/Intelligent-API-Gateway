import http from 'http';

const req = http.request(
  {
    hostname: 'localhost',
    port: 5050,
    path: '/api/admin/apikeys',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Note: testing without auth to see what happens
    }
  },
  (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log('Response:', res.statusCode, data));
  }
);
req.on('error', e => console.error(e));
req.write(JSON.stringify({ name: 'Test', rateLimit: 100, expiresInDays: '' }));
req.end();
