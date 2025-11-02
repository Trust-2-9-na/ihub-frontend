import React, { useState, useEffect } from 'react';
import { FileText, Upload, X, Calendar, Users2 } from 'lucide-react';
import { studentWeeklyReportApi, CreateWeeklyReportRequest } from '../../../lib/api/reports';
import { studentTeamProgressItemApi } from '../../../lib/api/progress-entity-item';
import { studentTeamApi } from '../../../lib/api/teams';

interface StudentTeamReportSubmissionModalProps {
  cohortId: string;
  onClose: () => void;
  onComplete: (success: boolean) => void;
  reportId?: number | string; // Optional: if editing existing report
}

export default function StudentTeamReportSubmissionModal({ 
  cohortId, 
  onClose, 
  onComplete,
  reportId
}: StudentTeamReportSubmissionModalProps) {
  const [submissionData, setSubmissionData] = useState({
    cohort_id: parseInt(cohortId) || 0,
    team_id: undefined as number | undefined,
    week_start: '',
    week_end: '',
    work_done: '',
    planned_work: '',
    next_week: '',
    challenges: '',
    progress_item_ids: [] as number[],
    document_url: undefined as string | undefined,
    file: undefined as File | undefined,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [availableTasks, setAvailableTasks] = useState<Array<{ id: number; phase_name: string; status: string }>>([]);
  const [myTeams, setMyTeams] = useState<Array<{ team_id: number; name: string }>>([]);
  const [loadingTeams, setLoadingTeams] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      // Load teams
      setLoadingTeams(true);
      try {
        const teamsRes = await studentTeamApi.getTeams();
        if (teamsRes.success && Array.isArray(teamsRes.data)) {
          const teamList = teamsRes.data.map((team: any) => ({
            team_id: team.team_id || team.id,
            name: team.name || team.team_name || `Team ${team.team_id || team.id}`
          }));
          setMyTeams(teamList);
          // Auto-select first team if only one
          if (teamList.length === 1) {
            setSubmissionData(prev => ({ ...prev, team_id: teamList[0].team_id }));
          }
        }
      } catch (e) {
        console.error('Failed to load teams', e);
      } finally {
        setLoadingTeams(false);
      }

      // Load tasks
      try {
        const res = await studentTeamProgressItemApi.getTeamProgressEntities({ cohort_id: parseInt(cohortId) || undefined });
        if (res.success && Array.isArray(res.data)) {
          // The API returns entities with items nested inside
          const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
          const mapped = flattened.map((item: any) => ({
            id: Number(item.id),
            phase_name: item.phase_name || 'Untitled',
            status: (item.student_status || '').toString()
          }));
          setAvailableTasks(mapped);
        }
      } catch (e) {
        console.error('Failed to load tasks', e);
      }

      // If editing, load existing report
      if (reportId) {
        try {
          const reportsRes = await studentWeeklyReportApi.getTeamWeeklyReports();
          if (reportsRes.success && Array.isArray(reportsRes.data)) {
            const report = reportsRes.data.find((r: any) => String(r.id) === String(reportId));
            if (report) {
              setSubmissionData({
                cohort_id: report.cohort_id || parseInt(cohortId) || 0,
                team_id: report.team_id || report.teamId,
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
                file: undefined,
              });
            }
          }
        } catch (e) {
          console.error('Failed to load report for editing', e);
        }
      }
    };
    loadData();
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
    const file = event.target.files?.[0];
    if (file) {
      const ext = file.name.toLowerCase().split('.').pop();
      if (ext !== 'pdf' && ext !== 'csv') {
        setError('Only PDF and CSV files are allowed.');
        return;
      }
      setSubmissionData(prev => ({
        ...prev,
        file,
        document_url: undefined // Clear URL if file is uploaded
      }));
    }
  };

  const removeFile = () => {
    setSubmissionData(prev => ({
      ...prev,
      file: undefined
    }));
  };

  const handleSave = async () => {
    if (!submissionData.week_start || !submissionData.week_end || !submissionData.work_done.trim()) {
      setError('Please fill in all required fields (week dates and work done).');
      return;
    }

    if (!submissionData.team_id) {
      setError('Please select a team.');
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
        progress_item_ids: submissionData.progress_item_ids.length > 0 ? submissionData.progress_item_ids : undefined,
        document_url: submissionData.document_url || undefined
      };

      console.log('📤 Submitting team report:', reportData);
      
      // Call the API - use update if reportId exists, otherwise create
      let response;
      if (reportId) {
        response = await studentWeeklyReportApi.updateTeamWeeklyReport(
          reportId,
          {
            work_done: reportData.work_done,
            planned_work: reportData.planned_work,
            next_week: reportData.next_week,
            challenges: reportData.challenges,
            progress_item_ids: reportData.progress_item_ids,
            document_url: reportData.document_url
          },
          submissionData.file
        );
      } else {
        response = await studentWeeklyReportApi.createTeamWeeklyReport(reportData, submissionData.file);
      }
      
      console.log('📥 Team report response:', response);

      if (response.success) {
        setSuccess(true);
        console.log('✅ Team report submitted successfully');
        
        // Wait a moment to show success message, then close
        setTimeout(() => {
          onComplete(true);
        }, 1500);
      } else {
        setError(response.message || 'Failed to submit team report');
        onComplete(false);
      }
    } catch (err) {
      console.error('❌ Error submitting team report:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit team report');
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
                {reportId ? 'Update Team Report' : 'Submit Team Report'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Document your team's progress and achievements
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
            {/* Team Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Team * <span className="text-gray-500 font-normal">(required)</span>
              </label>
              {loadingTeams ? (
                <div className="text-sm text-gray-500">Loading teams...</div>
              ) : (
                <select
                  value={submissionData.team_id || ''}
                  onChange={(e) => handleInputChange('team_id', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                  disabled={!!reportId} // Disable team selection when editing
                >
                  <option value="">Select a team...</option>
                  {myTeams.map(team => (
                    <option key={team.team_id} value={team.team_id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              )}
              {myTeams.length === 0 && !loadingTeams && (
                <p className="text-sm text-red-600 mt-1">You are not part of any teams.</p>
              )}
            </div>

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
                  required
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
                  required
                />
              </div>
            </div>

            {/* Link Team Tasks */}
            {availableTasks.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link Team Tasks to this Report <span className="text-gray-500 font-normal">(optional)</span>
                </label>
                <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-lg p-3 space-y-2">
                  {availableTasks.map(task => (
                    <label key={task.id} className="flex items-center space-x-3 text-sm">
                      <input
                        type="checkbox"
                        checked={submissionData.progress_item_ids.includes(task.id)}
                        onChange={() => toggleTaskSelection(task.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="flex-1">{task.phase_name}</span>
                      <span className={`px-2 py-1 text-xs rounded ${task.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {task.status}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Work Done */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Work Done * <span className="text-gray-500 font-normal">(required)</span>
              </label>
              <textarea
                value={submissionData.work_done}
                onChange={(e) => handleInputChange('work_done', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe the work completed by your team this week..."
                required
              />
            </div>

            {/* Planned Work */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Planned Work <span className="text-gray-500 font-normal">(optional)</span>
              </label>
              <textarea
                value={submissionData.planned_work}
                onChange={(e) => handleInputChange('planned_work', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe the work planned for next week..."
              />
            </div>

            {/* Next Week */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Next Week <span className="text-gray-500 font-normal">(optional)</span>
              </label>
              <textarea
                value={submissionData.next_week}
                onChange={(e) => handleInputChange('next_week', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="What are your team's goals for next week?"
              />
            </div>

            {/* Challenges */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Challenges <span className="text-gray-500 font-normal">(optional)</span>
              </label>
              <textarea
                value={submissionData.challenges}
                onChange={(e) => handleInputChange('challenges', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe any challenges your team faced..."
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Document <span className="text-gray-500 font-normal">(optional, PDF or CSV only)</span>
              </label>
              {submissionData.file ? (
                <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-gray-600" />
                    <span className="text-sm text-gray-700">{submissionData.file.name}</span>
                  </div>
                  <button
                    onClick={removeFile}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                    <Upload className="h-8 w-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">Click to upload or drag and drop</span>
                    <span className="text-xs text-gray-500 mt-1">PDF or CSV files only</span>
                  </label>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">
                  {reportId ? 'Team report updated successfully!' : 'Team report submitted successfully!'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end space-x-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || success}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {saving ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                {reportId ? 'Updating...' : 'Submitting...'}
              </>
            ) : (
              <>
                <Users2 size={16} className="mr-2" />
                {reportId ? 'Update Report' : 'Submit Report'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

