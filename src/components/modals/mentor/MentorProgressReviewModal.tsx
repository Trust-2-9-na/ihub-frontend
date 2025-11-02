import React, { useState } from 'react';
import { FileText, X, Calendar, ClipboardList, Download, CheckCircle, CornerUpLeft, ExternalLink } from 'lucide-react';
import { Buttons } from '../../buttons/index';
import { supervisorWeeklyReportApi, mentorWeeklyReportApi } from '../../../lib/api/reports';
import { apiClient } from '../../../lib/api/apiClient';
import { tokenStorage } from '../../../lib/utils/tokenStorage';
import MentorFeedbackDisplay from '../../feedback/MentorFeedbackDisplay';

interface MentorProgressReviewModalProps {
  report: any;
  onClose: () => void;
  onReviewed?: (report?: any) => void; // optional callback to refresh list (receives report to determine type)
  onOpenDocument?: (reportId: number | string, documentUrl?: string) => void; // callback to open document viewer
}

export default function MentorProgressReviewModal({ report, onClose, onReviewed, onOpenDocument }: MentorProgressReviewModalProps) {
  const [saving, setSaving] = useState<'approve' | 'sendback' | null>(null);
  const [comment, setComment] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const weekStart = report?.week_start ? new Date(report.week_start).toLocaleDateString() : 'N/A';
  const weekEnd = report?.week_end ? new Date(report.week_end).toLocaleDateString() : 'N/A';
  const submittedAt = report?.created_at ? new Date(report.created_at).toLocaleString() : '-';

  const documentUrl = report?.document_url;

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly_report_${report?.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadDocument = async () => {
    if (!documentUrl || (typeof documentUrl === 'string' && !documentUrl.trim())) {
      alert('This report does not have a document to download.');
      return;
    }

    if (!report || (!report.id && !report.report_id && !report.reportId)) {
      alert('Report ID is missing. Cannot download document.');
      return;
    }

    try {
      setDownloading(true);
      const reportId = report.id || report.report_id || report.reportId || String(report.id);
      console.log('📥 Downloading document for report ID:', reportId);
      
      // Try mentor endpoint first, fallback to supervisor
      try {
        const tokenData = tokenStorage.getTokenData();
        const token = tokenData?.token;
        const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000/api';
        const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
        const fullUrl = `${normalizedBackend}/api/mentor/download/reports/${reportId}`;
        
        const response = await fetch(fullUrl, {
          method: 'GET',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
          },
          credentials: 'include',
        });
        
        if (!response.ok) {
          throw new Error(`Failed to download: ${response.statusText}`);
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report_${reportId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (err) {
        // Fallback to supervisor endpoint
        await supervisorWeeklyReportApi.downloadWeeklyReport(reportId);
      }
    } catch (error) {
      console.error('Failed to download document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to download document. Please try again.';
      const errorLower = errorMessage.toLowerCase();
      if (errorLower.includes('does not have') || 
          errorLower.includes('no downloadable') ||
          errorLower.includes('not have a downloadable') ||
          errorLower.includes('doesn\'t have') ||
          errorLower.includes('file not found')) {
        alert('This report does not have a downloadable document.');
      } else {
        alert(errorMessage);
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenDocument = () => {
    if (!documentUrl || (typeof documentUrl === 'string' && !documentUrl.trim())) {
      alert('This report does not have a document to open.');
      return;
    }

    if (!report || (!report.id && !report.report_id && !report.reportId)) {
      alert('Report ID is missing. Cannot open document.');
      return;
    }

    const reportId = report.id || report.report_id || report.reportId || String(report.id);
    
    if (!reportId || reportId === 'undefined' || reportId === 'null') {
      alert('Invalid report ID: Report ID is missing');
      return;
    }

    if (onOpenDocument) {
      onOpenDocument(reportId, documentUrl);
    }
  };

  const handleApprove = async () => {
    try {
      setSaving('approve');
      const isTeamReport = report?.team_id || report?.team_info_id || report?.teamName;
      const reportId = report.id || report.report_id || report.reportId;
      
      // Try mentor endpoint first, fallback to supervisor
      let res;
      try {
        // Try mentor review endpoint
        const endpoint = isTeamReport 
          ? `/api/mentor/team/reports/${reportId}`
          : `/api/mentor/reports/${reportId}`;
        
        res = await apiClient.request(endpoint, {
          method: 'PATCH',
          requireAuth: true,
          body: { action: 'approve', feedback: feedback || undefined }
        });
        
        if (!res.success) {
          throw new Error('Mentor endpoint failed, trying supervisor endpoint');
        }
      } catch (err) {
        // Fallback to supervisor endpoints
        if (isTeamReport) {
          res = await supervisorWeeklyReportApi.reviewTeamReport(reportId, { action: 'approve' });
        } else {
          res = await supervisorWeeklyReportApi.reviewWeeklyReport(reportId, { action: 'approve' });
        }
      }
      
      if (res.success) {
        onClose();
        onReviewed && onReviewed(report);
      } else {
        alert(res.message || 'Failed to approve report');
      }
    } catch (error) {
      console.error('Error approving report:', error);
      alert(error instanceof Error ? error.message : 'Failed to approve report');
    } finally {
      setSaving(null);
    }
  };

  const handleSendBack = async () => {
    try {
      setSaving('sendback');
      const isTeamReport = report?.team_id || report?.team_info_id || report?.teamName;
      const reportId = report.id || report.report_id || report.reportId;
      
      // Try mentor endpoint first, fallback to supervisor
      let res;
      try {
        // Try mentor review endpoint
        const endpoint = isTeamReport 
          ? `/api/mentor/team/reports/${reportId}`
          : `/api/mentor/reports/${reportId}`;
        
        res = await apiClient.request(endpoint, {
          method: 'PATCH',
          requireAuth: true,
          body: { action: 'sendback', comment: comment || undefined, feedback: feedback || undefined }
        });
        
        if (!res.success) {
          throw new Error('Mentor endpoint failed, trying supervisor endpoint');
        }
      } catch (err) {
        // Fallback to supervisor endpoints
        if (isTeamReport) {
          res = await supervisorWeeklyReportApi.reviewTeamReport(reportId, { action: 'sendback', comment: comment || undefined });
        } else {
          res = await supervisorWeeklyReportApi.reviewWeeklyReport(reportId, { action: 'sendback', comment: comment || undefined });
        }
      }
      
      if (res.success) {
        onClose();
        onReviewed && onReviewed(report);
      } else {
        alert(res.message || 'Failed to send back report');
      }
    } catch (error) {
      console.error('Error sending back report:', error);
      alert(error instanceof Error ? error.message : 'Failed to send back report');
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <FileText className="h-5 w-5 text-blue-700" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Weekly Report Review</h2>
                <p className="text-sm text-gray-600">{report?.student_name || report?.teamName || 'Student/Team'} • Cohort: {report?.cohort_name || '-'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Buttons variant="outlined" size="sm" onClick={downloadJSON}>
                <Download size={16} className="mr-2" />
                Download JSON
              </Buttons>
              <Buttons onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={24} />
              </Buttons>
            </div>
          </div>
        </div>

        {/* Report Info */}
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <h3 className="font-medium text-gray-700">{report?.teamName ? 'Team' : 'Student'}</h3>
              <p className="text-gray-900">{report?.student_name || report?.teamName || report?.student_id || '-'}</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-700">Submitted</h3>
              <p className="text-gray-900">{submittedAt}</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-700">Week</h3>
              <p className="text-gray-900 flex items-center"><Calendar className="h-4 w-4 text-gray-400 mr-1" /> {weekStart} — {weekEnd}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 flex-1 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-1">Work Done</h3>
              <p className="text-sm text-gray-900 whitespace-pre-wrap">{report?.work_done || '-'}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">Planned Work</h3>
                <p className="text-sm text-gray-900 whitespace-pre-wrap">{report?.planned_work || '-'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">Next Week</h3>
                <p className="text-sm text-gray-900 whitespace-pre-wrap">{report?.next_week || '-'}</p>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-1">Challenges</h3>
              <p className="text-sm text-gray-900 whitespace-pre-wrap">{report?.challenges || '-'}</p>
            </div>

            <div>
              <div className="flex items-center space-x-2 mb-2">
                <ClipboardList className="h-4 w-4 text-gray-500" />
                <h3 className="text-sm font-medium text-gray-700">Linked Tasks</h3>
                <span className="text-xs text-gray-500">({Array.isArray(report?.progress_items) ? report.progress_items.length : 0})</span>
              </div>
              {Array.isArray(report?.progress_items) && report.progress_items.length > 0 ? (
                <div className="space-y-2">
                  {report.progress_items.map((it: any) => (
                    <div key={it.id} className="p-3 border rounded-lg bg-gray-50 text-sm">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-gray-900">{it.phase_name}</div>
                        <div className="text-xs text-gray-600">{it.progress_type}</div>
                      </div>
                      <div className="flex items-center space-x-3 mt-1 text-xs text-gray-600">
                        <span>Student: {it.student_status}</span>
                        <span>•</span>
                        <span>Verified: {it.verified_status}</span>
                        <span>•</span>
                        <span>Progress: {Math.round((Number(it.performance) || 0) * (Number(it.performance) <= 1 ? 100 : 1))}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500">No linked tasks</div>
              )}
            </div>

            {/* Feedback Section */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-1">Your Feedback *</h3>
              <textarea 
                className="w-full px-3 py-2 border rounded" 
                rows={4} 
                value={feedback} 
                onChange={(e) => setFeedback(e.target.value)} 
                placeholder="Provide detailed feedback for the student/team..." 
              />
            </div>

            {/* Mentor Feedback Display */}
            {report?.student_id && (
              <div className="mt-4">
                <MentorFeedbackDisplay
                  reportId={report.id || report.report_id}
                  studentId={report.student_id}
                  reportType={report.team_id || report.team_info_id ? 'team' : 'individual'}
                  showHeader={true}
                />
              </div>
            )}

            {/* Send back comment */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-1">Send Back Comment (optional)</h3>
              <textarea 
                className="w-full px-3 py-2 border rounded" 
                rows={3} 
                value={comment} 
                onChange={(e) => setComment(e.target.value)} 
                placeholder="Provide a reason when sending back (required if sending back)" 
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between flex-shrink-0">
          <div className="text-sm text-gray-600">
            <span className="px-2 py-1 text-xs rounded border">Current Status: {report?.status || '-'}</span>
          </div>
          <div className="flex items-center space-x-3">
            {/* Document Actions */}
            {documentUrl && typeof documentUrl === 'string' && documentUrl.trim() && (
              <>
                <Buttons
                  variant="outlined"
                  size="small"
                  onClick={handleOpenDocument}
                  className="px-3 py-1.5 text-xs font-semibold rounded border border-blue-600 text-blue-600 hover:bg-blue-50"
                  title="Open Document"
                >
                  <ExternalLink size={14} className="mr-1" /> Open Document
                </Buttons>
                <Buttons
                  variant="outlined"
                  size="small"
                  onClick={handleDownloadDocument}
                  disabled={downloading}
                  className="px-3 py-1.5 text-xs font-semibold rounded border border-blue-600 text-blue-600 hover:bg-blue-50"
                  title="Download Report Document"
                >
                  <Download size={14} className="mr-1" /> {downloading ? 'Downloading…' : 'Download'}
                </Buttons>
              </>
            )}
            {/* Action Buttons */}
            <Buttons onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              Close
            </Buttons>
            <Buttons 
              onClick={handleSendBack} 
              disabled={saving === 'sendback' || (!comment.trim() && !feedback.trim())} 
              variant="outlined"
            >
              <CornerUpLeft size={16} className="mr-2" />
              {saving === 'sendback' ? 'Sending…' : 'Send Back'}
            </Buttons>
            <Buttons onClick={handleApprove} disabled={saving === 'approve' || !feedback.trim()}>
              <CheckCircle size={16} className="mr-2" />
              {saving === 'approve' ? 'Approving…' : 'Approve & Submit Feedback'}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}

