/**
 * Test script for Wishlist APIs
 * Run with: node test-wishlist-apis.js
 */

const BASE_URL = 'http://localhost:3000';

// You'll need to replace this with a valid session cookie after logging in
const SESSION_COOKIE = 'YOUR_SESSION_COOKIE_HERE';

// Test configuration
let testProductId = null;
let testWishlistItemId = null;

// Helper function to make API requests
async function apiRequest(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      Cookie: SESSION_COOKIE,
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    console.error(`Error calling ${endpoint}:`, error.message);
    return { status: 500, data: { success: false, message: error.message } };
  }
}

// Test functions
async function testGetProducts() {
  console.log('\n📦 Testing: Get Products List');
  const result = await apiRequest('/api/v1/products?limit=1');
  if (result.data.success && result.data.data?.products?.length > 0) {
    testProductId = result.data.data.products[0].id;
    console.log('✅ Got products, using product ID:', testProductId);
    return true;
  }
  console.log('❌ Failed to get products');
  return false;
}

async function testGetWishlist() {
  console.log('\n💝 Testing: GET /api/v1/wishlist');
  const result = await apiRequest('/api/v1/wishlist');
  console.log('Status:', result.status);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result.data.success;
}

async function testAddToWishlist() {
  console.log('\n➕ Testing: POST /api/v1/wishlist/add');
  const result = await apiRequest('/api/v1/wishlist/add', 'POST', {
    productId: testProductId,
  });
  console.log('Status:', result.status);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  
  if (result.data.success) {
    testWishlistItemId = result.data.data.item?.id;
    console.log('✅ Added to wishlist, item ID:', testWishlistItemId);
    return true;
  }
  return false;
}

async function testCheckWishlist() {
  console.log('\n🔍 Testing: GET /api/v1/wishlist/check/[productId]');
  const result = await apiRequest(`/api/v1/wishlist/check/${testProductId}`);
  console.log('Status:', result.status);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result.data.success && result.data.data.inWishlist;
}

async function testGetWishlistCount() {
  console.log('\n🔢 Testing: GET /api/v1/wishlist/count');
  const result = await apiRequest('/api/v1/wishlist/count');
  console.log('Status:', result.status);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result.data.success;
}

async function testRemoveFromWishlist() {
  console.log('\n➖ Testing: DELETE /api/v1/wishlist/remove/[productId]');
  const result = await apiRequest(
    `/api/v1/wishlist/remove/${testProductId}`,
    'DELETE'
  );
  console.log('Status:', result.status);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result.data.success;
}

async function testClearWishlist() {
  console.log('\n🗑️  Testing: DELETE /api/v1/wishlist/clear');
  
  // First add an item
  await apiRequest('/api/v1/wishlist/add', 'POST', { productId: testProductId });
  
  // Then clear
  const result = await apiRequest('/api/v1/wishlist/clear', 'DELETE');
  console.log('Status:', result.status);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result.data.success;
}

// Run all tests
async function runTests() {
  console.log('🧪 Starting Wishlist API Tests...');
  console.log('=====================================');

  if (SESSION_COOKIE === 'YOUR_SESSION_COOKIE_HERE') {
    console.log('\n⚠️  WARNING: You need to set SESSION_COOKIE variable');
    console.log('   1. Login to your app');
    console.log('   2. Open browser DevTools > Application > Cookies');
    console.log('   3. Copy the session cookie value');
    console.log('   4. Update SESSION_COOKIE in this script\n');
    return;
  }

  const tests = [
    { name: 'Get Products', fn: testGetProducts },
    { name: 'Get Wishlist', fn: testGetWishlist },
    { name: 'Add to Wishlist', fn: testAddToWishlist },
    { name: 'Check Wishlist', fn: testCheckWishlist },
    { name: 'Get Wishlist Count', fn: testGetWishlistCount },
    { name: 'Remove from Wishlist', fn: testRemoveFromWishlist },
    { name: 'Clear Wishlist', fn: testClearWishlist },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const result = await test.fn();
      if (result) {
        passed++;
        console.log(`✅ ${test.name} PASSED`);
      } else {
        failed++;
        console.log(`❌ ${test.name} FAILED`);
      }
    } catch (error) {
      failed++;
      console.log(`❌ ${test.name} ERROR:`, error.message);
    }
  }

  console.log('\n=====================================');
  console.log('📊 Test Results:');
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Total: ${tests.length}`);
  console.log('=====================================\n');
}

// Execute tests
runTests().catch(console.error);
