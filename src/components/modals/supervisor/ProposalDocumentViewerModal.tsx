import React, { useState, useEffect } from 'react';
import { X, Download, FileText, Loader2 } from 'lucide-react';
import { tokenStorage } from '../../../lib/utils/tokenStorage';

interface ProposalDocumentViewerModalProps {
  proposalId: number | string;
  documentUrl?: string;
  fileName?: string;
  onClose: () => void;
}

export default function ProposalDocumentViewerModal({ 
  proposalId, 
  documentUrl,
  fileName,
  onClose 
}: ProposalDocumentViewerModalProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'pdf' | 'docx' | 'unknown'>('unknown');

  useEffect(() => {
    const loadDocument = async () => {
      try {
        setLoading(true);
        setError(null);

        const tokenData = tokenStorage.getTokenData();
        const token = tokenData?.token;
        const sessionId = tokenStorage.getSessionId?.();

        // Use Next.js API route for proper CORS handling
        const fullUrl = `/api/supervisor/download/proposal/${proposalId}`;

        console.log('📖 Loading proposal document from URL:', fullUrl);

        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        if (sessionId) {
          headers['X-Session-ID'] = sessionId;
        }

        // Fetch the document through Next.js proxy
        const response = await fetch(fullUrl, {
          method: 'GET',
          headers,
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`Failed to load document: ${response.statusText}`);
        }

        // Get content type to determine file type
        const contentType = response.headers.get('Content-Type') || '';
        const contentDisposition = response.headers.get('Content-Disposition') || '';
        
        console.log('📄 Content-Type:', contentType);
        console.log('📄 Content-Disposition:', contentDisposition);
        console.log('📄 File name from prop:', fileName);
        
        // Determine file type
        let detectedFileType: 'pdf' | 'docx' | 'unknown' = 'unknown';
        if (contentType.includes('pdf') || fileName?.toLowerCase().endsWith('.pdf')) {
          detectedFileType = 'pdf';
        } else if (contentType.includes('word') || contentType.includes('msword') || 
                   contentType.includes('officedocument') || fileName?.toLowerCase().endsWith('.docx')) {
          detectedFileType = 'docx';
        } else if (documentUrl) {
          const urlLower = documentUrl.toLowerCase();
          if (urlLower.endsWith('.pdf')) {
            detectedFileType = 'pdf';
          } else if (urlLower.endsWith('.docx')) {
            detectedFileType = 'docx';
          } else {
            detectedFileType = 'pdf'; // Default to PDF
          }
        } else {
          detectedFileType = 'pdf'; // Default to PDF
        }
        
        setFileType(detectedFileType);
        console.log('📄 Detected file type:', detectedFileType);
        
        // Create blob URL for viewing
        const arrayBuffer = await response.arrayBuffer();
        console.log('📦 ArrayBuffer created, size:', arrayBuffer.byteLength);
        
        if (arrayBuffer.byteLength === 0) {
          throw new Error('Received empty file from server');
        }
        
        const blob = new Blob([arrayBuffer], { 
          type: contentType || (detectedFileType === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
        });
        
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
        console.log('✅ Blob URL created:', url);
        
      } catch (err) {
        console.error('❌ Error loading proposal document:', err);
        setError(err instanceof Error ? err.message : 'Failed to load document');
      } finally {
        setLoading(false);
      }
    };

    if (proposalId) {
      loadDocument();
    }

    // Cleanup blob URL on unmount
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [proposalId, documentUrl, fileName]);

  const handleDownload = async () => {
    try {
      const tokenData = tokenStorage.getTokenData();
      const token = tokenData?.token;
      const sessionId = tokenStorage.getSessionId?.();

      // Use Next.js API route with download=true query param to get attachment disposition
      const downloadUrl = `/api/supervisor/download/proposal/${proposalId}?download=true`;

      const headers: Record<string, string> = {
        'X-Download': 'true', // Also send header for download request
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      if (sessionId) {
        headers['X-Session-ID'] = sessionId;
      }

      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `proposal_${proposalId}.pdf`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      } else if (fileName) {
        filename = fileName;
      }

      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error downloading proposal:', err);
      alert('Failed to download document');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Proposal Document</h3>
          </div>
          <div className="flex items-center gap-2">
            {blobUrl && (
              <button
                onClick={handleDownload}
                className="px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 flex items-center gap-2"
              >
                <Download size={16} />
                Download
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden bg-gray-100">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full">
              <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600">Loading document...</p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center h-full p-6">
              <FileText className="h-12 w-12 text-red-400 mb-4" />
              <p className="text-red-600 font-medium mb-2">Error loading document</p>
              <p className="text-gray-600 text-sm text-center">{error}</p>
            </div>
          )}

          {!loading && !error && blobUrl && (
            <div className="h-full w-full overflow-hidden bg-gray-100">
              {fileType === 'pdf' ? (
                <div className="h-full w-full relative bg-white">
                  <embed
                    key={blobUrl}
                    src={`${blobUrl}#toolbar=1&navpanes=1&scrollbar=1`}
                    type="application/pdf"
                    className="w-full h-full absolute inset-0"
                    style={{ 
                      width: '100%',
                      height: '100%',
                      border: 'none'
                    }}
                  />
                  <iframe
                    key={`iframe-${blobUrl}`}
                    src={blobUrl}
                    className="w-full h-full border-0 absolute inset-0"
                    title="Proposal Document Viewer"
                    style={{ 
                      width: '100%',
                      height: '100%',
                      display: 'none'
                    }}
                    allow="fullscreen"
                  />
                </div>
              ) : fileType === 'docx' ? (
                <div className="h-full w-full p-6 overflow-auto bg-white">
                  <div className="max-w-4xl mx-auto">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                      <p className="text-sm text-yellow-800">
                        <strong>Note:</strong> DOCX files cannot be previewed in the browser. Please download the file to view it.
                      </p>
                    </div>
                    <div className="text-center py-8">
                      <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">Document Preview Not Available</p>
                      <button
                        onClick={handleDownload}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
                      >
                        <Download size={18} />
                        Download to View
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full w-full p-6 overflow-auto bg-white">
                  <div className="text-center py-8">
                    <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">Unknown file type</p>
                    <button
                      onClick={handleDownload}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
                    >
                      <Download size={18} />
                      Download File
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

