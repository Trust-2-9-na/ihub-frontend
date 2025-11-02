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

  const { proposal_id } = req.query;

  if (!proposal_id || typeof proposal_id !== 'string') {
    return res.status(400).json({ error: 'Invalid proposal ID' });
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

    // Get backend base URL
    const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;

    // Construct backend URL
    const backendUrl = `${normalizedBackend}/api/mentor/download/proposal/${proposal_id}`;

    console.log('📥 Proxying proposal download request to:', backendUrl);

    // Fetch from backend
    const headers: Record<string, string> = {
      'Content-Type': 'application/octet-stream',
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
      redirect: 'manual', // Handle redirects manually
    });

    // Handle redirects (for external URLs)
    if (response.status === 301 || response.status === 302 || response.status === 307 || response.status === 308) {
      const location = response.headers.get('Location');
      if (location) {
        console.log('🔄 Redirecting to:', location);
        return res.redirect(response.status, location);
      }
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      console.error('❌ Backend error:', response.status, errorText);
      return res.status(response.status).json({ error: errorText || response.statusText });
    }

    // Get content type and disposition from backend response
    const contentType = response.headers.get('Content-Type') || 'application/octet-stream';
    const contentDisposition = response.headers.get('Content-Disposition');

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, X-Session-ID, Content-Type');

    // Set content type
    res.setHeader('Content-Type', contentType);
    
    // Check if this is a download request (via query param or header) or a view request
    const isDownload = req.query.download === 'true' || req.headers['x-download'] === 'true';
    
    if (isDownload && contentDisposition) {
      // For downloads, forward the original Content-Disposition header with 'attachment'
      res.setHeader('Content-Disposition', contentDisposition);
    } else {
      // For viewing in modal, DO NOT set Content-Disposition header at all
      // When using fetch() with blob response, omitting Content-Disposition allows
      // the browser to display the PDF inline instead of downloading
      // The blob URL created from the response will display correctly in an iframe
      // without triggering a download
    }

    // Stream the file data
    const buffer = await response.arrayBuffer();
    res.setHeader('Content-Length', buffer.byteLength);
    
    return res.status(200).send(Buffer.from(buffer));
  } catch (error) {
    console.error('❌ Error proxying proposal download:', error);
    return res.status(500).json({ 
      error: 'Failed to download proposal',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

