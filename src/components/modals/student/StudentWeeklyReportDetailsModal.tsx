import React, { useEffect, useState } from 'react';
import { X, FileText, Calendar, ClipboardList, Edit3, Save, Download } from 'lucide-react';
import { studentWeeklyReportApi } from '../../../lib/api/reports';
import { studentProgressItemApi } from '../../../lib/api/progress-entity-item';
import DocumentViewerModal from './DocumentViewerModal';
import MentorFeedbackDisplay from '../../feedback/MentorFeedbackDisplay';

interface StudentWeeklyReportDetailsModalProps {
  reportId: number | string;
  onClose: () => void;
  reportType?: 'individual' | 'team'; // Optional: specify if it's an individual or team report
}

export default function StudentWeeklyReportDetailsModal({ reportId, onClose, reportType }: StudentWeeklyReportDetailsModalProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<{ work_done?: string; planned_work?: string; next_week?: string; challenges?: string; progress_item_ids: number[] }>({ progress_item_ids: [] });
  const [availableTasks, setAvailableTasks] = useState<Array<{ id: number; phase_name: string; status: string }>>([]);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Try to fetch from appropriate source based on reportType
        if (reportType === 'team') {
          // Fetch team reports
          const res = await studentWeeklyReportApi.getTeamWeeklyReports();
          console.log('📥 Team reports response:', res);
          
          if (mounted && res.success && Array.isArray(res.data)) {
            const found = res.data.find((r: any) => 
              String(r.id) === String(reportId) || 
              String(r.reportId) === String(reportId)
            );
            console.log('🔍 Looking for report ID:', reportId, 'Found:', found);
            setReport(found || null);
            if (!found) {
              setError('Team report not found');
            } else {
              setEditData({
                work_done: found.work_done || '',
                planned_work: found.planned_work || '',
                next_week: found.next_week || '',
                challenges: found.challenges || '',
                progress_item_ids: Array.isArray(found.progress_items) 
                  ? found.progress_items.map((it: any) => Number(it.id || it.progress_item_id)) 
                  : [],
              });
            }
          } else if (mounted) {
            setError(res.message || 'Failed to fetch team reports');
          }
        } else {
          // Fetch individual reports first
          const res = await studentWeeklyReportApi.getWeeklyReports();
          console.log('📥 Individual reports response:', res);
          
          if (mounted && res.success && Array.isArray(res.data)) {
            const found = res.data.find((r: any) => String(r.id) === String(reportId));
            console.log('🔍 Looking for report ID:', reportId, 'Found:', found);
            
            if (found) {
              console.log('✅ Found individual report:', found);
              console.log('📄 Report document_url:', found.document_url);
              console.log('📄 Report document_url type:', typeof found.document_url);
              console.log('📄 Report document_url trimmed:', found.document_url ? found.document_url.trim() : 'null/undefined');
              setReport(found);
              setEditData({
                work_done: found.work_done || '',
                planned_work: found.planned_work || '',
                next_week: found.next_week || '',
                challenges: found.challenges || '',
                progress_item_ids: Array.isArray((found as any).progress_items) 
                  ? (found as any).progress_items.map((it: any) => Number(it.id)) 
                  : Array.isArray((found as any).progress_item_ids)
                  ? (found as any).progress_item_ids.map((it: any) => Number(it))
                  : [],
              });
            } else {
              // If not found in individual reports, try team reports
              console.log('⚠️ Report not found in individual reports, trying team reports...');
              const teamRes = await studentWeeklyReportApi.getTeamWeeklyReports();
              
              if (mounted && teamRes.success && Array.isArray(teamRes.data)) {
                const teamFound = teamRes.data.find((r: any) => 
                  String(r.id) === String(reportId) || 
                  String(r.reportId) === String(reportId)
                );
                
                if (teamFound) {
                  console.log('✅ Found in team reports');
                  setReport(teamFound);
                  setEditData({
                    work_done: teamFound.work_done || '',
                    planned_work: teamFound.planned_work || '',
                    next_week: teamFound.next_week || '',
                    challenges: teamFound.challenges || '',
                    progress_item_ids: Array.isArray(teamFound.progress_items) 
                      ? teamFound.progress_items.map((it: any) => Number(it.id || it.progress_item_id)) 
                      : [],
                  });
                } else {
                  setError('Report not found');
                }
              } else {
                setError('Report not found');
              }
            }
          } else if (mounted) {
            setError(res.message || 'Failed to fetch weekly reports');
          }
        }
      } catch (e: any) {
        console.error('❌ Error loading report:', e);
        if (mounted) setError(e.message || 'Failed to fetch weekly reports');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [reportId, reportType]);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        if (!report?.cohort_id) return;
        const res = await studentProgressItemApi.getProgressEntitiesWithItems({ cohort_id: report.cohort_id });
        if (res.success && Array.isArray(res.data)) {
          const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
          const mapped = flattened.map((item: any) => ({ id: Number(item.id), phase_name: item.phase_name || 'Untitled', status: (item.student_status || '').toString() }));
          setAvailableTasks(mapped);
        }
      } catch {}
    };
    loadTasks();
  }, [report?.cohort_id]);

  const toggleTaskSelection = (taskId: number) => {
    setEditData(prev => {
      const setIds = new Set(prev.progress_item_ids || []);
      if (setIds.has(taskId)) setIds.delete(taskId); else setIds.add(taskId);
      return { ...prev, progress_item_ids: Array.from(setIds) };
    });
  };

  const saveEdits = async () => {
    if (!report) return;
    try {
      setSaving(true);
      setError(null);
      const payload: any = {
        work_done: editData.work_done,
        planned_work: editData.planned_work,
        next_week: editData.next_week,
        challenges: editData.challenges,
        progress_item_ids: editData.progress_item_ids || [],
      };
      console.log('💾 Saving edits for report:', report.id, 'payload:', payload);
      const res = await studentWeeklyReportApi.updateWeeklyReport(String(report.id), payload);
      console.log('📥 Save edits response:', res);
      if (res.success && res.data) {
        setIsEditing(false);
        // Refresh local state with updated report
        const updated = res.data;
        console.log('✅ Report updated successfully:', updated);
        setReport((prev: any) => ({
          ...prev,
          ...updated,
          // Ensure document_url is preserved
          document_url: updated.document_url || prev?.document_url,
        }));
        // Also refresh the edit data in case we need to edit again
        setEditData({
          work_done: updated.work_done || '',
          planned_work: updated.planned_work || '',
          next_week: updated.next_week || '',
          challenges: updated.challenges || '',
          progress_item_ids: Array.isArray((updated as any).progress_items) 
            ? (updated as any).progress_items.map((it: any) => Number(it.id)) 
            : Array.isArray((updated as any).progress_item_ids)
            ? (updated as any).progress_item_ids.map((it: any) => Number(it))
            : [],
        });
      } else {
        const errorMsg = res.message || 'Failed to update weekly report';
        console.error('❌ Save edits failed:', errorMsg, res);
        setError(errorMsg);
      }
    } catch (e: any) {
      console.error('❌ Error saving edits:', e);
      const errorMsg = e?.message || 'Failed to update weekly report';
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const downloadJSON = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly_report_${report.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadTasksCSV = () => {
    if (!Array.isArray(report?.progress_items)) return;
    const rows = [['id', 'phase_name', 'progress_type', 'student_status', 'verified_status', 'performance']].concat(
      report.progress_items.map((it: any) => [it.id, it.phase_name, it.progress_type, it.student_status, it.verified_status, it.performance])
    );
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly_report_${report.id}_tasks.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openDocument = () => {
    if (!report || !report.document_url) return;
    setShowDocumentViewer(true);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <FileText className="h-5 w-5 text-blue-700" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Weekly Report Details</h2>
              {report?.cohort_name && (
                <p className="text-xs text-gray-600">Cohort: {report.cohort_name}</p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="px-3 py-1.5 text-xs font-semibold text-white rounded bg-blue-700 hover:bg-blue-800 flex items-center">
                <Edit3 size={14} className="mr-1" /> Edit
              </button>
            ) : (
              <button onClick={saveEdits} disabled={saving} className="px-3 py-1.5 text-xs font-semibold text-white rounded bg-green-600 hover:bg-green-700 disabled:opacity-50 flex items-center">
                <Save size={14} className="mr-1" /> {saving ? 'Saving…' : 'Save'}
              </button>
            )}
            <button onClick={onClose} className="px-3 py-1.5 text-xs font-semibold rounded border">Close</button>
          </div>
        </div>
        <div className="px-6 py-5 flex-1 overflow-y-auto">
          {loading && <div className="text-sm text-gray-600">Loading…</div>}
          {error && !loading && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">{error}</div>
          )}
          {report && !loading && !error && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-500 mb-1">Week</div>
                  <div className="flex items-center space-x-2 text-gray-900">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span>{report.week_start ? new Date(report.week_start).toLocaleDateString() : 'N/A'} — {report.week_end ? new Date(report.week_end).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 mb-1">Status</div>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full border">
                    {report.status}
                  </span>
                </div>
                <div>
                  <div className="text-gray-500 mb-1">Submitted</div>
                  <div className="text-gray-900">{report.created_at ? new Date(report.created_at).toLocaleString() : '-'}</div>
                </div>
                <div>
                  <div className="text-gray-500 mb-1">Student</div>
                  <div className="text-gray-900">{report.student_name || report.student_id || '-'}</div>
                </div>
              </div>

              {!isEditing ? (
                <>
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">Work Done</div>
                    <div className="text-sm text-gray-900 whitespace-pre-wrap">{report.work_done || '-'}</div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">Planned Work</div>
                      <div className="text-sm text-gray-900 whitespace-pre-wrap">{report.planned_work || '-'}</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">Next Week</div>
                      <div className="text-sm text-gray-900 whitespace-pre-wrap">{report.next_week || '-'}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">Challenges</div>
                    <div className="text-sm text-gray-900 whitespace-pre-wrap">{report.challenges || '-'}</div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">Work Done</div>
                    <textarea className="w-full px-3 py-2 border rounded" rows={3} value={editData.work_done} onChange={(e) => setEditData(prev => ({ ...prev, work_done: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">Planned Work</div>
                      <textarea className="w-full px-3 py-2 border rounded" rows={3} value={editData.planned_work} onChange={(e) => setEditData(prev => ({ ...prev, planned_work: e.target.value }))} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">Next Week</div>
                      <textarea className="w-full px-3 py-2 border rounded" rows={3} value={editData.next_week} onChange={(e) => setEditData(prev => ({ ...prev, next_week: e.target.value }))} />
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">Challenges</div>
                    <textarea className="w-full px-3 py-2 border rounded" rows={3} value={editData.challenges} onChange={(e) => setEditData(prev => ({ ...prev, challenges: e.target.value }))} />
                  </div>
                </>
              )}

              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <ClipboardList className="h-4 w-4 text-gray-500" />
                  <div className="text-sm font-medium text-gray-700">Linked Tasks</div>
                  <div className="text-xs text-gray-500">({Array.isArray(report.progress_items) ? report.progress_items.length : 0})</div>
                </div>
                {!isEditing ? (
                  Array.isArray(report.progress_items) && report.progress_items.length > 0 ? (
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
                  )
                ) : (
                  <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-lg p-3 space-y-2">
                    {availableTasks.map(task => (
                      <label key={task.id} className="flex items-center space-x-3 text-sm">
                        <input
                          type="checkbox"
                          checked={Array.isArray(editData.progress_item_ids) && editData.progress_item_ids.includes(task.id)}
                          onChange={() => toggleTaskSelection(task.id)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="text-gray-900">{task.phase_name}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">{task.status}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Mentor Feedback Display */}
              {report && report.student_id && !isEditing && (
                <div className="mt-4">
                  <MentorFeedbackDisplay
                    reportId={report.id || report.report_id || reportId}
                    studentId={report.student_id}
                    reportType={reportType || (report.team_id || report.team_info_id ? 'team' : 'individual')}
                    showHeader={true}
                  />
                </div>
              )}

            </div>
          )}
        </div>
        {/* Footer with Document Actions */}
        {report && !isEditing && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end space-x-3">
            {report.document_url && typeof report.document_url === 'string' && report.document_url.trim() && (
              <button
                onClick={openDocument}
                className="px-3 py-1.5 text-xs font-semibold rounded border border-blue-600 text-blue-600 hover:bg-blue-50 flex items-center"
                title="Open Document"
              >
                <FileText size={14} className="mr-1" /> Open Document
              </button>
            )}
            <button
              onClick={async () => {
                try {
                  // Check if document exists first
                  const docUrl = report.document_url;
                  if (!docUrl || (typeof docUrl === 'string' && !docUrl.trim())) {
                    alert('This report does not have a document to download.');
                    return;
                  }
                  await studentWeeklyReportApi.downloadWeeklyReport(report.id || report.report_id || reportId);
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
                }
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded border border-green-600 text-green-600 hover:bg-green-50 flex items-center"
              title="Download Document"
            >
              <Download size={14} className="mr-1" /> Download
            </button>
          </div>
        )}
      </div>

      {/* Document Viewer Modal */}
      {showDocumentViewer && report && (
        <DocumentViewerModal
          reportId={report.id || report.report_id || reportId}
          documentUrl={report.document_url}
          fileName={report.document_url ? report.document_url.split('/').pop() : undefined}
          onClose={() => setShowDocumentViewer(false)}
        />
      )}
    </div>
  );
}
