import React, { useState, useEffect } from 'react';
import { X, Download, FileText, Loader2 } from 'lucide-react';
import { tokenStorage } from '../../../lib/utils/tokenStorage';
import { supervisorWeeklyReportApi } from '../../../lib/api/reports';

interface DocumentViewerModalProps {
  reportId: number | string;
  documentUrl?: string;
  fileName?: string;
  onClose: () => void;
}

export default function DocumentViewerModal({ 
  reportId, 
  documentUrl,
  fileName,
  onClose 
}: DocumentViewerModalProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'pdf' | 'csv' | 'unknown'>('unknown');

  useEffect(() => {
    const loadDocument = async () => {
      try {
        setLoading(true);
        setError(null);

        const tokenData = tokenStorage.getTokenData();
        const token = tokenData?.token;

        // Get backend base URL
        const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000/api';
        const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;

        // Construct full backend URL - use supervisor endpoint
        const fullUrl = `${normalizedBackend}/api/supervisor/download/reports/${reportId}`;

        console.log('📖 Loading document from URL:', fullUrl);

        // Fetch the document
        const response = await fetch(fullUrl, {
          method: 'GET',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
          },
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
        
        // Determine file type before getting blob
        let detectedFileType: 'pdf' | 'csv' | 'unknown' = 'unknown';
        if (contentType.includes('pdf') || fileName?.toLowerCase().endsWith('.pdf')) {
          detectedFileType = 'pdf';
        } else if (contentType.includes('csv') || fileName?.toLowerCase().endsWith('.csv')) {
          detectedFileType = 'csv';
        } else {
          // Try to infer from content disposition
          if (contentDisposition.includes('.pdf') || contentDisposition.includes('pdf')) {
            detectedFileType = 'pdf';
          } else if (contentDisposition.includes('.csv') || contentDisposition.includes('csv')) {
            detectedFileType = 'csv';
          } else {
            // Check document_url extension if available
            if (documentUrl) {
              const urlLower = documentUrl.toLowerCase();
              if (urlLower.endsWith('.pdf')) {
                detectedFileType = 'pdf';
              } else if (urlLower.endsWith('.csv')) {
                detectedFileType = 'csv';
              } else {
                detectedFileType = 'pdf'; // Default to PDF
              }
            } else {
              detectedFileType = 'pdf'; // Default to PDF
            }
          }
        }
        setFileType(detectedFileType);
        console.log('📄 Detected file type:', detectedFileType);
        
        // Create blob URL for viewing
        // Read the response as array buffer first to ensure we have the full file
        const arrayBuffer = await response.arrayBuffer();
        console.log('📦 ArrayBuffer created, size:', arrayBuffer.byteLength);
        
        // Verify we have content
        if (arrayBuffer.byteLength === 0) {
          throw new Error('Received empty file from server');
        }
        
        // Verify it's actually a PDF by checking magic bytes
        if (detectedFileType === 'pdf') {
          const uint8Array = new Uint8Array(arrayBuffer.slice(0, 4));
          const pdfMagic = String.fromCharCode(...uint8Array);
          console.log('🔍 First 4 bytes:', pdfMagic, 'Expected: %PDF');
          if (!pdfMagic.startsWith('%PDF')) {
            console.warn('⚠️ File may not be a valid PDF, but continuing...');
          }
        }
        
        // Create blob with explicit type
        let blob: Blob;
        if (detectedFileType === 'pdf') {
          blob = new Blob([arrayBuffer], { type: 'application/pdf' });
        } else if (detectedFileType === 'csv') {
          blob = new Blob([arrayBuffer], { type: 'text/csv' });
        } else {
          // Use content type from response or default
          const blobType = contentType || 'application/octet-stream';
          blob = new Blob([arrayBuffer], { type: blobType });
        }
        
        console.log('📦 Blob created, size:', blob.size, 'type:', blob.type);

        const url = window.URL.createObjectURL(blob);
        setBlobUrl(url);
        console.log('✅ Blob URL created:', url);
        console.log('✅ Blob URL will be used in viewer:', url);
        console.log('✅ File type detected:', detectedFileType);

        console.log('✅ Document loaded successfully, type:', detectedFileType);
      } catch (error) {
        console.error('❌ Failed to load document:', error);
        setError(error instanceof Error ? error.message : 'Failed to load document');
      } finally {
        setLoading(false);
      }
    };

    loadDocument();

    // Cleanup: revoke blob URL when component unmounts or reportId changes
    return () => {
      if (blobUrl) {
        console.log('🧹 Cleaning up blob URL:', blobUrl);
        window.URL.revokeObjectURL(blobUrl);
        setBlobUrl(null);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportId, fileName, documentUrl]);

  const handleDownload = async () => {
    try {
      await supervisorWeeklyReportApi.downloadWeeklyReport(reportId);
    } catch (error) {
      console.error('Failed to download document:', error);
      alert('Failed to download document. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-[95%] h-[90%] max-w-6xl flex flex-col border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50 rounded-t-2xl">
          <div className="flex items-center">
            <div className="bg-blue-100 p-2 rounded-lg mr-4">
              <FileText size={20} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {fileName || `Report Document ${reportId}`}
              </h3>
              <p className="text-sm text-gray-600 mt-1">Weekly Report Document</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownload}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center transition-colors"
              title="Download Document"
            >
              <Download size={16} className="mr-2" />
              Download
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-100"
              title="Close"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Document Viewer */}
        <div className="flex-1 overflow-hidden relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <Loader2 size={48} className="animate-spin text-blue-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading document...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <X size={32} className="text-red-600" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Document</h4>
                <p className="text-sm text-red-600 mb-4">{error}</p>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {!loading && !error && blobUrl && (
            <div className="h-full w-full overflow-hidden bg-gray-100">
              {fileType === 'pdf' ? (
                <div className="h-full w-full relative bg-white">
                  {/* Use embed tag for better PDF support */}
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
                  {/* Fallback iframe */}
                  <iframe
                    key={`iframe-${blobUrl}`}
                    src={blobUrl}
                    className="w-full h-full border-0 absolute inset-0"
                    title="Document Viewer"
                    style={{ 
                      width: '100%',
                      height: '100%',
                      display: 'none' // Hidden by default, show if embed doesn't work
                    }}
                    allow="fullscreen"
                    onLoad={() => {
                      console.log('✅ PDF iframe loaded successfully');
                      console.log('📄 Blob URL in iframe:', blobUrl);
                    }}
                    onError={(e) => {
                      console.error('❌ PDF iframe error:', e);
                    }}
                  />
                </div>
              ) : fileType === 'csv' ? (
                <div className="p-6">
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-600 mb-4">
                      CSV files cannot be displayed directly. Please download to view.
                    </p>
                    <button
                      onClick={handleDownload}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center"
                    >
                      <Download size={16} className="mr-2" />
                      Download CSV
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-600 mb-4">
                      This file type cannot be displayed directly. Please download to view.
                    </p>
                    <button
                      onClick={handleDownload}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center"
                    >
                      <Download size={16} className="mr-2" />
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

