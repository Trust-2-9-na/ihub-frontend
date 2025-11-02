import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { studentProgressEntityApi } from '../../../lib/api/progress-entity-item';
import { studentTeamProgressItemApi } from '../../../lib/api/progress-entity-item';
import { studentTeamApi } from '../../../lib/api/teams';
import { useAuth } from '../../../context/AuthContext';

interface StudentTeamTaskSubmissionModalProps {
  cohortId: string;
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function StudentTeamTaskSubmissionModal({ cohortId, onClose, onComplete }: StudentTeamTaskSubmissionModalProps) {
  const { user } = useAuth();
  const [phaseName, setPhaseName] = useState('');
  const [status, setStatus] = useState('Pending');
  const [progressType, setProgressType] = useState('Task');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [entityId, setEntityId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState<{ team_id: number; name: string; members?: { user_id: number; role: string }[] }[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');

  const effectiveTeamId: number | null = useMemo(() => {
    return selectedTeamId ? parseInt(selectedTeamId) : null;
  }, [selectedTeamId]);

  useEffect(() => {
    let mounted = true;
    const loadContext = async () => {
      try {
        setLoading(true);
        const entRes = await studentProgressEntityApi.getProgressEntities({ cohort_id: cohortId, entity_type: 'cohort' });
        if (mounted && entRes.success && Array.isArray(entRes.data)) {
          const cohortNumericId = parseInt(cohortId);
          const match = entRes.data.find((e: any) => (e.cohort_id === cohortNumericId || e.entity_cohort_id === cohortNumericId));
          setEntityId(match ? match.id : null);
          if (!match) setError('No cohort entity found for this cohort.');
        }
        const myTeams = await studentTeamApi.getTeams();
        if (mounted && myTeams.success) {
          setTeams(myTeams.data || []);
          if (myTeams.data && myTeams.data.length > 0) setSelectedTeamId(String(myTeams.data[0].team_id));
        }
      } catch (e: any) {
        if (mounted) setError(e.message || 'Failed to load team context');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadContext();
    return () => { mounted = false; };
  }, [cohortId]);

  const labelForTeam = (t: { team_id: number; name: string; members?: { user_id: number; role: string }[] }) => {
    const uid = user?.user_id || (user?.id ? parseInt(user.id) : undefined);
    let suffix = '';
    if (uid && t.members && Array.isArray(t.members)) {
      const me = t.members.find(m => Number(m.user_id) === Number(uid));
      if (me && me.role) suffix = me.role.toLowerCase() === 'teamleader' ? ' (Team Leader)' : ' (Member)';
    }
    return `${t.name}${suffix}`;
  };

  const handleSave = async () => {
    if (!entityId || !phaseName.trim()) {
      setError(!phaseName.trim() ? 'Phase name is required.' : 'No entity found for this cohort.');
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
        team_ref_id: effectiveTeamId || undefined,
        assigned_to_id: user?.user_id ? Number(user.user_id) : undefined,
      };
      const resp = await studentTeamProgressItemApi.createTeamProgressItem(payload);
      if (resp.success) {
        setSuccess(true);
        setTimeout(() => onComplete(true), 800);
      } else {
        setError(resp.message || 'Failed to create team task');
      }
    } catch (e: any) {
      setError(e.message || 'Failed to create team task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[95vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex-shrink-0 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Submit Team Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
            <X size={24} />
          </button>
        </div>
        <div className="px-6 py-5 flex-1 overflow-y-auto">
          <div className="space-y-4">
            {loading && <div className="text-sm text-gray-600">Loading team context…</div>}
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Team</label>
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
              >
                <option value="">Select your Team</option>
                {teams.map((t) => (
                  <option key={t.team_id} value={t.team_id}>{labelForTeam(t)}</option>
                ))}
              </select>
            </div>
            {success && (
              <div className="px-3 py-2 bg-green-50 border-l-4 border-green-500 text-green-800 text-sm rounded">Team task submitted successfully!</div>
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
            disabled={!phaseName.trim() || saving || !entityId}
            className="px-4 py-2 text-sm font-semibold text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: '#0c1e74' }}
          >{saving ? 'Submitting...' : 'Submit Team Task'}</button>
        </div>
      </div>
    </div>
  );
}
