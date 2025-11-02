import type { NextApiRequest, NextApiResponse } from 'next';
import { parse } from 'cookie';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Handle OPTIONS request for CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, X-Session-ID, Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400'); // 24 hours
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET', 'OPTIONS']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Extract token from Authorization header or cookies
    let token: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      // Try to get from cookies
      const cookies = parse(req.headers.cookie || '');
      token = cookies.token;
    }

    // Extract session ID from header or cookies
    let sessionId: string | undefined;
    if (req.headers['x-session-id']) {
      sessionId = req.headers['x-session-id'] as string;
    } else {
      const cookies = parse(req.headers.cookie || '');
      sessionId = cookies.session_id;
    }

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Unauthorized',
        status_code: 401
      });
    }

    // Get backend base URL
    const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;

    // Get query parameters from request
    const queryParams = new URLSearchParams();
    if (req.query.cohort_id) {
      queryParams.append('cohort_id', req.query.cohort_id as string);
    }
    if (req.query.mentor_id) {
      queryParams.append('mentor_id', req.query.mentor_id as string);
    }

    // Construct backend URL with new route
    const backendUrl = `${normalizedBackend}/api/mentor/list/students${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    console.log('📥 Proxying mentor students request to:', backendUrl);

    // Fetch from backend
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (sessionId) {
      headers['X-Session-ID'] = sessionId;
    }

    // Forward cookies from the request
    if (req.headers.cookie) {
      headers['Cookie'] = req.headers.cookie;
    }

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers,
      credentials: 'include',
    });

    // Get response data
    const responseData = await response.json().catch(() => {
      // If JSON parsing fails, return error response
      return { 
        success: false,
        message: response.statusText || 'Failed to fetch mentor students',
        status_code: response.status
      };
    });

    console.log('📥 Backend response:', {
      status: response.status,
      success: responseData.success || response.ok,
      dataLength: responseData.data ? (Array.isArray(responseData.data) ? responseData.data.length : Object.keys(responseData.data).length) : 0
    });

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, X-Session-ID, Content-Type');

    // Forward the response with the same status code
    return res.status(response.status).json(responseData);
  } catch (error) {
    console.error('❌ Error proxying mentor students request:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch mentor students',
      status_code: 500,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

