// Test script for Cart and Checkout APIs
// Run this with: node test-api.js

const BASE_URL = 'http://localhost:3000/api/v1';

async function testAPI(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    
    console.log(`\n${method} ${endpoint}`);
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    return data;
  } catch (error) {
    console.error(`Error testing ${endpoint}:`, error);
  }
}

async function runTests() {
  console.log('🚀 Testing Cart and Checkout APIs');
  
  // Test getting empty cart
  await testAPI('/cart');
  
  // Test getting cart count
  await testAPI('/cart/count');
  
  // Test getting categories (for product selection)
  await testAPI('/categories');
  
  // Test shipping options
  await testAPI('/checkout/shipping-options', 'POST', {
    city: 'Kathmandu',
    postalCode: '44600',
    value: 5000
  });
  
  // Test coupon validation
  await testAPI('/checkout/coupon', 'POST', {
    code: 'WELCOME10',
    amount: 1000
  });
  
  console.log('\n✅ API Tests Completed');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { testAPI, runTests };