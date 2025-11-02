import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Proxy endpoint to forward requests to the backend server
 * This ensures proper forwarding of headers including Authorization
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
  const path = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path || '';
  
  // Construct the full backend URL
  const targetUrl = `${backendUrl}/api/${path}`;
  
  console.log(`🔄 Proxying ${req.method} request to: ${targetUrl}`);
  console.log(`📋 Headers:`, req.headers);
  
  try {
    // Forward all headers, especially Authorization
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Forward Authorization header if present
    if (req.headers.authorization) {
      headers['Authorization'] = req.headers.authorization as string;
      console.log('🔑 Forwarding Authorization header');
    }
    
    // Forward the request
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
    });
    
    const data = await response.json();
    
    console.log(`📥 Response from backend:`, response.status, response.statusText);
    
    // Forward the response with the same status code
    res.status(response.status).json(data);
    
  } catch (error) {
    console.error('❌ Proxy error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to proxy request to backend',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
