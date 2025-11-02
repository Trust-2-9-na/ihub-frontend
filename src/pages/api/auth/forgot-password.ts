import { NextApiRequest, NextApiResponse } from 'next';

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9000/api";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    // Call the backend API to send password reset email
    const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ 
        message: data.message || 'Failed to send password reset email',
        error: data.error 
      });
    }

    return res.status(200).json({ 
      message: 'Password reset email sent successfully',
      email: email 
    });
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return res.status(500).json({ 
      message: 'Failed to send password reset email',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

