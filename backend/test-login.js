const testLogin = async () => {
  try {
    console.log('🧪 Testing Login API...');
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password'
      })
    });
    
    const data = await response.json();
    if (response.ok) {
      console.log('✅ Success:', data);
    } else {
      console.error('❌ Error Status:', response.status);
      console.error('📦 Response Body:', data);
    }
  } catch (error) {
    console.error('🔥 Fetch Error:', error.message);
  }
};

testLogin();
