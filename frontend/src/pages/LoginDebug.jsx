// Simple login test page for debugging
import { useState } from 'react';
import axios from 'axios';

export default function LoginDebug() {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('password');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('Sending request to:', '/api/auth/login');
      console.log('Payload:', { email, password });

      const response = await axios.post('/api/auth/login', {
        email,
        password
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('Success response:', response.data);
      setResult(response.data);
      
      // Save token
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        console.log('✅ Token saved to localStorage');
      }
    } catch (err) {
      console.error('Request error:', err);
      const message = err.response?.data?.message || err.message || 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">Login Debug</h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white py-2 rounded font-medium disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test Login'}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-100 text-red-700 rounded">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="mt-4 p-4 bg-green-100 text-green-700 rounded">
            <strong>✅ Success!</strong>
            <pre className="mt-2 text-xs overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-100 rounded">
          <p className="text-sm text-gray-600">
            <strong>Current browser localStorage:</strong>
          </p>
          <pre className="mt-2 text-xs">
            {JSON.stringify({
              token: localStorage.getItem('token')?.substring(0, 30) + '...' || 'none',
              user: localStorage.getItem('user') || 'none'
            }, null, 2)}
          </pre>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p><strong>Backend Status:</strong></p>
          <p>URL: /api</p>
          <p>Method: POST /auth/login</p>
          <p>Test user: test@example.com / password</p>
        </div>
      </div>
    </div>
  );
}
