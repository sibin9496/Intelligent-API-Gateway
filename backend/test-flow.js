const testFlow = async () => {
  try {
    const baseUrl = 'http://localhost:5000/api/auth';
    
    console.log('🧪 1. Testing Registration...');
    const regRes = await fetch(`${baseUrl}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password'
      })
    });
    const regData = await regRes.json();
    console.log('📦 Reg Result:', regData);

    console.log('\n🧪 2. Testing Login...');
    const loginRes = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password'
      })
    });
    const loginData = await loginRes.json();
    if (loginRes.ok) {
      console.log('✅ Login Success:', loginData);
    } else {
      console.error('❌ Login Failed:', loginRes.status, loginData);
    }
  } catch (error) {
    console.error('🔥 Error:', error.message);
  }
};

testFlow();
