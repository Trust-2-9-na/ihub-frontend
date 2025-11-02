/**
 * Utility functions for handling avatar URLs
 * Converts relative avatar URLs to absolute backend URLs
 */

/**
 * Gets the backend base URL (without /api suffix)
 */
function getBackendBaseUrl(): string {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
  
  // Remove /api suffix if present
  if (apiBaseUrl.endsWith('/api')) {
    return apiBaseUrl.slice(0, -4);
  }
  
  // Remove trailing slash
  return apiBaseUrl.replace(/\/$/, '');
}

/**
 * Normalizes an avatar URL to a full backend URL
 * @param avatarUrl - The avatar URL (can be relative, absolute, or null/undefined)
 * @returns The normalized avatar URL or null if no URL provided
 */
export function normalizeAvatarUrl(avatarUrl: string | null | undefined): string | null {
  if (!avatarUrl || typeof avatarUrl !== 'string' || avatarUrl.trim() === '') {
    return null;
  }

  // If already a full URL (http:// or https://), return as-is
  if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://')) {
    return avatarUrl;
  }

  // If it's a data URL (base64), return as-is
  if (avatarUrl.startsWith('data:')) {
    return avatarUrl;
  }

  // It's a relative path - construct full backend URL
  const backendBase = getBackendBaseUrl();
  
  // Ensure the path starts with /
  const normalizedPath = avatarUrl.startsWith('/') ? avatarUrl : `/${avatarUrl}`;
  
  return `${backendBase}${normalizedPath}`;
}

/**
 * Normalizes avatar URLs in profile data objects
 * @param profileData - Profile data object that may contain avatar_url
 * @returns The profile data with normalized avatar_url
 */
export function normalizeProfileAvatar(profileData: any): any {
  if (!profileData) return profileData;

  const normalized = { ...profileData };
  
  if (normalized.avatar_url) {
    normalized.avatar_url = normalizeAvatarUrl(normalized.avatar_url);
  }
  
  if (normalized.image) {
    normalized.image = normalizeAvatarUrl(normalized.image);
  }
  
  if (normalized.avatar) {
    normalized.avatar = normalizeAvatarUrl(normalized.avatar);
  }

  return normalized;
}

