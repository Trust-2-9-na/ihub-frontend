/**
 * JWT Token Decoder Utility
 * Safely decodes JWT tokens to extract payload information
 */

export interface JWTPayload {
  user_id: string;
  role: string;
  exp: number; // Unix timestamp
  iat: number; // Unix timestamp
  [key: string]: any;
}

/**
 * Decode JWT token payload without verification
 * Note: This is for client-side use only. Server-side verification should be done separately
 */
export function decodeJWT(token: string): JWTPayload | null {
  try {
    // Split the token into parts
    const parts = token.split('.');
    
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }

    // Decode the payload (middle part)
    const payload = parts[1];
    
    // Add padding if needed
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
    
    // Decode base64
    const decodedPayload = atob(paddedPayload);
    
    // Parse JSON
    const parsedPayload = JSON.parse(decodedPayload);
    
    return parsedPayload as JWTPayload;
  } catch (error) {
    console.error('Error decoding JWT:', error);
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
  exp: number;
} | null {
  const payload = decodeJWT(token);
  if (!payload) return null;
  
  return {
    id: payload.user_id,
    role: payload.role,
    exp: payload.exp
  };
}
