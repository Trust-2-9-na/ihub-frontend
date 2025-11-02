import React, { useState, useEffect } from 'react';
import { FileText, Upload, X, Calendar, BookOpen, Target } from 'lucide-react';
import { studentWeeklyReportApi, CreateWeeklyReportRequest } from '../../../lib/api/reports';
import { studentProgressItemApi } from '../../../lib/api/progress-entity-item';

interface StudentProgressSubmissionModalProps {
  cohortId: string;
  onClose: () => void;
  onComplete: (success: boolean) => void;
  reportId?: number | string; // Optional: if editing existing report
}

export default function StudentProgressSubmissionModal({ 
  cohortId, 
  onClose, 
  onComplete,
  reportId
}: StudentProgressSubmissionModalProps) {
  const [submissionData, setSubmissionData] = useState({
    cohort_id: parseInt(cohortId) || 0,
    team_id: 202,
    week_start: '',
    week_end: '',
    work_done: '',
    planned_work: '',
    next_week: '',
    challenges: '',
    progress_item_ids: [] as number[],
    document_url: '',
    attachments: [] as File[],
    isDraft: false
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [availableTasks, setAvailableTasks] = useState<Array<{ id: number; phase_name: string; status: string }>>([]);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const res = await studentProgressItemApi.getProgressEntitiesWithItems({ cohort_id: parseInt(cohortId) || undefined });
        if (res.success && Array.isArray(res.data)) {
          const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
          const mapped = flattened.map((item: any) => ({
            id: Number(item.id),
            phase_name: item.phase_name || 'Untitled',
            status: (item.student_status || '').toString()
          }));
          setAvailableTasks(mapped);
        }
      } catch (e) {
        // keep silent
      }
    };
    loadTasks();

    // If editing, load existing report
    if (reportId) {
      const loadReport = async () => {
        try {
          const reportsRes = await studentWeeklyReportApi.getWeeklyReports();
          if (reportsRes.success && Array.isArray(reportsRes.data)) {
            const report = reportsRes.data.find((r: any) => String(r.id) === String(reportId));
            if (report) {
              setSubmissionData({
                cohort_id: report.cohort_id || parseInt(cohortId) || 0,
                team_id: report.team_id || 202, // Keep default if not present
                week_start: report.week_start ? report.week_start.split('T')[0] : '',
                week_end: report.week_end ? report.week_end.split('T')[0] : '',
                work_done: report.work_done || '',
                planned_work: report.planned_work || '',
                next_week: report.next_week || '',
                challenges: report.challenges || '',
                progress_item_ids: Array.isArray(report.progress_items) 
                  ? report.progress_items.map((it: any) => Number(it.id || it.progress_item_id))
                  : [],
                document_url: report.document_url,
                attachments: [],
                isDraft: false
              });
            }
          }
        } catch (e) {
          console.error('Failed to load report for editing', e);
        }
      };
      loadReport();
    }
  }, [cohortId, reportId]);

  const handleInputChange = (field: string, value: any) => {
    setSubmissionData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const toggleTaskSelection = (taskId: number) => {
    setSubmissionData(prev => {
      const setIds = new Set(prev.progress_item_ids);
      if (setIds.has(taskId)) setIds.delete(taskId); else setIds.add(taskId);
      return { ...prev, progress_item_ids: Array.from(setIds) };
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSubmissionData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeFile = (index: number) => {
    setSubmissionData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    if (!submissionData.week_start || !submissionData.week_end || !submissionData.work_done.trim()) {
      setError('Please fill in all required fields (week dates and work done).');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      // Prepare the request data
      const reportData: CreateWeeklyReportRequest = {
        cohort_id: submissionData.cohort_id,
        team_id: submissionData.team_id,
        week_start: submissionData.week_start,
        week_end: submissionData.week_end,
        work_done: submissionData.work_done,
        planned_work: submissionData.planned_work || '',
        next_week: submissionData.next_week || '',
        challenges: submissionData.challenges || '',
        progress_item_ids: submissionData.progress_item_ids,
        document_url: submissionData.document_url || undefined
      };

      console.log('📤 Submitting progress report:', reportData);
      
      // Call the API - use update if editing, create if new
      // Pass the first attachment as file if editing and file exists
      const fileToUpload = submissionData.attachments.length > 0 ? submissionData.attachments[0] : undefined;
      const response = reportId 
        ? await studentWeeklyReportApi.updateWeeklyReport(String(reportId), reportData, fileToUpload)
        : await studentWeeklyReportApi.createWeeklyReport(reportData, fileToUpload);
      
      console.log('📥 Progress report response:', response);

      if (response.success) {
        setSuccess(true);
        console.log(reportId ? '✅ Progress report updated successfully' : '✅ Progress report submitted successfully');
        
        // Wait a moment to show success message, then close
        setTimeout(() => {
          onComplete(true);
        }, 1500);
      } else {
        setError(response.message || (reportId ? 'Failed to update progress report' : 'Failed to submit progress report'));
        onComplete(false);
      }
    } catch (err) {
      console.error('❌ Error submitting progress report:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit progress report');
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {reportId ? 'Edit Progress Report' : 'Submit Progress Report'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {reportId ? 'Update your progress report' : 'Document your progress and achievements'}
              </p>
            </div>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="px-6 py-4 flex-1 overflow-y-auto">
          <div className="space-y-6">
            {/* Week Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Week Start Date * <span className="text-gray-500 font-normal">(YYYY-MM-DD)</span>
                </label>
                <input
                  type="date"
                  value={submissionData.week_start}
                  onChange={(e) => handleInputChange('week_start', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Week End Date * <span className="text-gray-500 font-normal">(YYYY-MM-DD)</span>
                </label>
                <input
                  type="date"
                  value={submissionData.week_end}
                  onChange={(e) => handleInputChange('week_end', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Link Tasks */}
            {availableTasks.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link Tasks to this Report <span className="text-gray-500 font-normal">(optional)</span>
                </label>
                <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-lg p-3 space-y-2">
                  {availableTasks.map(task => (
                    <label key={task.id} className="flex items-center space-x-3 text-sm">
                      <input
                        type="checkbox"
                        checked={submissionData.progress_item_ids.includes(task.id)}
                        onChange={() => toggleTaskSelection(task.id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="text-gray-900">{task.phase_name}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">{task.status}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Work Done */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Work Done * <span className="text-gray-500 font-normal">(What you completed this week)</span>
              </label>
              <textarea
                value={submissionData.work_done}
                onChange={(e) => handleInputChange('work_done', e.target.value)}
                placeholder="Describe the work you completed during this week, including completed tasks, deliverables, and progress made..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Planned Work */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Planned Work <span className="text-gray-500 font-normal">(What you planned to do)</span>
              </label>
              <textarea
                value={submissionData.planned_work}
                onChange={(e) => handleInputChange('planned_work', e.target.value)}
                placeholder="Describe what you planned to accomplish during this week..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Next Week */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plans for Next Week <span className="text-gray-500 font-normal">(What you'll do next)</span>
              </label>
              <textarea
                value={submissionData.next_week}
                onChange={(e) => handleInputChange('next_week', e.target.value)}
                placeholder="Outline your plans and goals for the upcoming week..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Challenges */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Challenges <span className="text-gray-500 font-normal">(Issues or blockers faced)</span>
              </label>
              <textarea
                value={submissionData.challenges}
                onChange={(e) => handleInputChange('challenges', e.target.value)}
                placeholder="Describe any challenges, obstacles, or difficulties you encountered and how you addressed them..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* File Attachments */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-medium text-gray-900">
                        Upload files
                      </span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        multiple
                        className="sr-only"
                        onChange={handleFileUpload}
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                      />
                    </label>
                    <p className="mt-1 text-xs text-gray-500">
                      PDF, DOC, DOCX, TXT, JPG, PNG up to 10MB each
                    </p>
                  </div>
                </div>
              </div>

              {/* File List */}
              {submissionData.attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {submissionData.attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-gray-400" />
                        <span className="text-sm text-gray-900">{file.name}</span>
                        <span className="text-xs text-gray-500">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Draft Option */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="draft"
                  checked={submissionData.isDraft}
                  onChange={(e) => handleInputChange('isDraft', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="draft" className="text-sm font-medium text-gray-700">
                  Save as draft (submit later)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="px-6 py-4 bg-green-50 border-l-4 border-green-500 flex-shrink-0">
            <p className="text-sm text-green-800 font-medium">
              ✅ Progress report submitted successfully!
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="px-6 py-4 bg-red-50 border-l-4 border-red-500 flex-shrink-0">
            <p className="text-sm text-red-800 font-medium">
              ❌ {error}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between flex-shrink-0">
          <div className="text-sm text-gray-600">
            {submissionData.attachments.length > 0 && (
              <span>{submissionData.attachments.length} file(s) attached</span>
            )}
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={!submissionData.week_start || !submissionData.week_end || !submissionData.work_done.trim() || saving}
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: '#0c1e74' }}
            >
              {saving 
                ? (reportId ? 'Updating...' : 'Submitting...') 
                : submissionData.isDraft 
                  ? 'Save as Draft' 
                  : (reportId ? 'Update Report' : 'Submit Report')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
