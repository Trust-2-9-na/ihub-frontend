import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { studentProgressItemApi, studentProgressEntityApi } from '../../../lib/api/progress-entity-item';

interface StudentProgressTaskSubmissionModalProps {
  cohortId: string;
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function StudentProgressTaskSubmissionModal({ 
  cohortId, onClose, onComplete 
}: StudentProgressTaskSubmissionModalProps) {
  const [phaseName, setPhaseName] = useState('');
  const [status, setStatus] = useState('Pending');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [entityId, setEntityId] = useState<number | null>(null);
  const [loadingEntity, setLoadingEntity] = useState(true);
  const [progressType, setProgressType] = useState('Task');

  useEffect(() => {
    let isMounted = true;
    const loadEntity = async () => {
      try {
        setLoadingEntity(true);
        const res = await studentProgressEntityApi.getProgressEntities({ cohort_id: cohortId, entity_type: 'cohort' });
        if (res.success && Array.isArray(res.data)) {
          const cohortNumericId = parseInt(cohortId);
          const candidates = res.data.filter((e: any) => (
            (e.cohort_id === cohortNumericId || e.entity_cohort_id === cohortNumericId) &&
            (typeof e.entity_type === 'string' && e.entity_type.toLowerCase() === 'cohort')
          ));
          const match = candidates[0] || null;
          if (isMounted) {
            setEntityId(match ? match.id : null);
            if (!match) {
              setError('No progress entity found for this cohort.');
            }
          }
        } else {
          if (isMounted) setError(res.message || 'Failed to load progress entities');
        }
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Failed to load progress entities');
      } finally {
        if (isMounted) setLoadingEntity(false);
      }
    };
    loadEntity();
    return () => { isMounted = false; };
  }, [cohortId]);

  const handleSave = async () => {
    if (!entityId || !phaseName.trim()) {
      setError(!phaseName.trim() ? 'Task name is required.' : 'No progress entity available for this cohort.');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);
      const payload = {
        entity_id: entityId,
        phase_name: phaseName,
        status,
        progress_type: progressType,
      };
      const response = await studentProgressItemApi.createProgressItem(payload);
      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          onComplete(true);
        }, 1200);
      } else {
        setError(response.message || 'Task submission failed');
      }
    } catch (err: any) {
      setError(err.message || 'Task submission failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[95vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex-shrink-0 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Submit Progress Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
            <X size={24} />
          </button>
        </div>
        <div className="px-6 py-5 flex-1 overflow-y-auto">
          <div className="space-y-3">
            {loadingEntity && (
              <div className="text-sm text-gray-600">Loading cohort context…</div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phase Name *</label>
              <input
                type="text"
                value={phaseName}
                onChange={(e) => setPhaseName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Development, Deployment, Database Design"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Progress Type</label>
              <select
                value={progressType}
                onChange={(e) => setProgressType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
              >
                <option value="Milestone">Milestone</option>
                <option value="Task">Task</option>
                <option value="Assessment">Assessment</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            {success && (
              <div className="px-3 py-2 bg-green-50 border-l-4 border-green-500 text-green-800 text-sm rounded">Task submitted successfully!</div>
            )}
            {error && (
              <div className="px-3 py-2 bg-red-50 border-l-4 border-red-500 text-red-800 text-sm rounded">{error}</div>
            )}
          </div>
        </div>
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 mr-2"
            disabled={saving}
          >Cancel</button>
          <button
            onClick={handleSave}
            disabled={!phaseName.trim() || saving || loadingEntity || !entityId}
            className="px-4 py-2 text-sm font-semibold text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: '#0c1e74' }}
          >{saving ? 'Submitting...' : 'Submit Task'}</button>
        </div>
      </div>
    </div>
  );
}
