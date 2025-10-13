// Authentication Debug Script
// Run this in the browser console to debug authentication issues

console.log('🔍 Authentication Debug Script');

// Check cookies
console.log('🍪 All Cookies:', document.cookie);

// Check localStorage
console.log('💾 LocalStorage:', {
  token: localStorage.getItem('token'),
  user: localStorage.getItem('user'),
  token_expires_at: localStorage.getItem('token_expires_at')
});

// Check sessionStorage
console.log('📦 SessionStorage:', {
  token: sessionStorage.getItem('token'),
  user: sessionStorage.getItem('user'),
  token_expires_at: sessionStorage.getItem('token_expires_at')
});

// Parse cookies
const cookies = document.cookie.split(';').reduce((acc, cookie) => {
  const [key, value] = cookie.trim().split('=');
  acc[key] = value;
  return acc;
}, {});

console.log('🍪 Parsed Cookies:', cookies);

// Check if token exists and is valid
if (cookies.token) {
  console.log('✅ Token found in cookies');
  
  // Check expiration
  if (cookies.token_expires_at) {
    const expiresAt = parseInt(cookies.token_expires_at);
    const now = Date.now();
    const isExpired = expiresAt <= now;
    
    console.log('🕒 Token Expiration:', {
      expiresAt: new Date(expiresAt).toISOString(),
      now: new Date(now).toISOString(),
      isExpired: isExpired,
      timeUntilExpiry: expiresAt - now
    });
  }
  
  // Try to decode JWT
  try {
    const tokenParts = cookies.token.split('.');
    if (tokenParts.length === 3) {
      const payload = JSON.parse(atob(tokenParts[1]));
      console.log('🔓 JWT Payload:', payload);
    }
  } catch (error) {
    console.error('❌ Error decoding JWT:', error);
  }
} else {
  console.log('❌ No token found in cookies');
}

// Check user data
if (cookies.user) {
  try {
    const user = JSON.parse(decodeURIComponent(cookies.user));
    console.log('👤 User Data:', user);
  } catch (error) {
    console.error('❌ Error parsing user data:', error);
  }
}

console.log('🔍 Debug complete. Check the output above for authentication issues.');
