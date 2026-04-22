// Simple test script to debug the backend
const fetch = require('node-fetch');

async function testBackend() {
  const API_URL = 'http://167.99.71.68:3000/api';
  
  console.log('Testing backend at:', API_URL);
  
  try {
    // Test 1: Root endpoint
    console.log('\n1. Testing root endpoint...');
    const rootResponse = await fetch('http://167.99.71.68:3000/');
    const rootText = await rootResponse.text();
    console.log('Root response:', rootText);
    
    // Test 2: Login endpoint with GET (should fail)
    console.log('\n2. Testing login GET (should fail)...');
    try {
      const getResponse = await fetch(`${API_URL}/auth/login`);
      const getText = await getResponse.text();
      console.log('GET response:', getText);
    } catch (e) {
      console.log('GET error (expected):', e.message);
    }
    
    // Test 3: Login endpoint with POST
    console.log('\n3. Testing login POST...');
    const loginResponse = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'testpass123'
      })
    });
    
    console.log('Login status:', loginResponse.status);
    console.log('Login headers:', Object.fromEntries(loginResponse.headers));
    
    const loginText = await loginResponse.text();
    console.log('Login response:', loginText);
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testBackend();