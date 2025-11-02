import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Clear all authentication cookies
    const isSecure = process.env.NODE_ENV === 'production';
    const pastDate = new Date(0).toUTCString();
    
    res.setHeader('Set-Cookie', [
      `auth_token=; expires=${pastDate}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`,
      `user_data=; expires=${pastDate}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`,
      `token_expires_at=; expires=${pastDate}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`,
      `refresh_token=; expires=${pastDate}; path=/; ${isSecure ? 'secure;' : ''} samesite=strict`
    ]);

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error clearing cookies:', error);
    res.status(500).json({ message: 'Failed to clear cookies' });
  }
}
