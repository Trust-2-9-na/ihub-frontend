/**
 * JWT Token Decoder Utility
 * Safely decodes JWT tokens to extract payload information
 */

export interface JWTPayload {
  user_id: string;
  role: string;
  admin_type?: string; // Admin type for admin users
  exp: number; // Unix timestamp
  iat: number; // Unix timestamp
  [key: string]: any;
}

/**
 * Decode JWT token payload without verification
 * Note: This is for client-side use only. Server-side verification should be done separately
 * Uses browser-compatible base64 decoding
 */
export function decodeJWT(token: string): JWTPayload | null {
  try {
    // Validate token format
    if (!token || typeof token !== 'string') {
      throw new Error('Invalid token: not a string');
    }
    
    // Split the token into parts
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }

    // Decode the payload (middle part)
    const payload = parts[1];
    if (!payload) {
      throw new Error('Invalid token: empty payload');
    }
    
    // Decode base64 using safe method
    const decodedPayload = safeBase64Decode(payload);
    if (!decodedPayload) {
      throw new Error('Failed to decode base64 payload');
    }
    
    // Parse JSON
    const parsedPayload = JSON.parse(decodedPayload);
    
    return parsedPayload as JWTPayload;
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

/**
 * Safe base64 decoder that handles edge cases
 */
function safeBase64Decode(str: string): string | null {
  try {
    // Validate input
    if (!str || typeof str !== 'string') {
      console.error('Invalid input for base64 decode:', typeof str);
      return null;
    }
    
    // Remove any whitespace and invalid characters
    const cleaned = str.replace(/[^A-Za-z0-9+/=]/g, '');
    
    // Check if we have valid base64 characters
    if (!cleaned || cleaned.length === 0) {
      console.error('No valid base64 characters found');
      return null;
    }
    
    // Add padding if needed
    const padded = cleaned + '='.repeat((4 - cleaned.length % 4) % 4);
    
    // Use atob with error handling
    return atob(padded);
  } catch (error) {
    console.error('Base64 decode error:', error, 'Input:', str.substring(0, 50) + '...');
    return null;
  }
}

/**
 * Browser-compatible JWT payload decoder
 * Safe to use in both client and server environments
 */
export function decodeJWTPayload(token: string): any | null {
  try {
    // Validate token format
    if (!token || typeof token !== 'string') {
      throw new Error('Invalid token: not a string');
    }
    
    const tokenParts = token.split(".");
    if (tokenParts.length !== 3) {
      throw new Error('Invalid token format: not a valid JWT');
    }
    
    const payload = tokenParts[1];
    if (!payload) {
      throw new Error('Invalid token: empty payload');
    }
    
    // Decode base64 using safe method
    const decodedPayload = safeBase64Decode(payload);
    if (!decodedPayload) {
      throw new Error('Failed to decode base64 payload');
    }
    
    return JSON.parse(decodedPayload);
  } catch (error) {
    console.error('Error decoding JWT payload:', error);
    return null;
  }
}

/**
 * Check if JWT token is expired
 */
export function isJWTExpired(token: string): boolean {
  const payload = decodeJWT(token);
  if (!payload) return true;
  
  const now = Math.floor(Date.now() / 1000); // Current time in seconds
  return payload.exp < now;
}

/**
 * Get expiration time from JWT token in milliseconds
 */
export function getJWTExpirationTime(token: string): number | null {
  const payload = decodeJWT(token);
  if (!payload) return null;
  
  const expirationTime = payload.exp * 1000; // Convert to milliseconds
  console.log('🕒 JWT Expiration Debug:', {
    exp: payload.exp,
    expirationTime,
    now: Date.now(),
    isExpired: expirationTime <= Date.now(),
    timeUntilExpiry: expirationTime - Date.now()
  });
  
  return expirationTime;
}

/**
 * Get time until JWT token expires in milliseconds
 */
export function getTimeUntilJWTExpiry(token: string): number {
  const expirationTime = getJWTExpirationTime(token);
  if (!expirationTime) return 0;
  
  const now = Date.now();
  return Math.max(0, expirationTime - now);
}

/**
 * Extract user information from JWT token
 */
export function extractUserFromJWT(token: string): {
  id: string;
  role: string;
  adminType?: string;
  exp: number;
} | null {
  const payload = decodeJWT(token);
  if (!payload) return null;
  
  return {
    id: payload.user_id,
    role: payload.role,
    adminType: payload.admin_type,
    exp: payload.exp
  };
}
