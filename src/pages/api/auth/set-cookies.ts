import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { token, user, expiresAt, refreshToken } = req.body;

  if (!token || !user || !expiresAt) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // Set cookies with proper attributes
    const expires = new Date(expiresAt);
    const isSecure = process.env.NODE_ENV === 'production';
    
    // Set token cookie
    res.setHeader('Set-Cookie', [
      `auth_token=${token}; expires=${expires.toUTCString()}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`,
      `user_data=${JSON.stringify(user)}; expires=${expires.toUTCString()}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`,
      `token_expires_at=${expiresAt}; expires=${expires.toUTCString()}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`,
      ...(refreshToken ? [`refresh_token=${refreshToken}; expires=${new Date(expiresAt + (24 * 60 * 60 * 1000)).toUTCString()}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`] : [])
    ]);

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error setting cookies:', error);
    res.status(500).json({ message: 'Failed to set cookies' });
  }
}
