import React, { useState } from 'react';
import { X } from 'lucide-react';
import { studentProgressItemApi, StudentUpdateProgressItemRequest } from '../../../lib/api/progress-entity-item';

interface StudentTaskUpdateModalProps {
  taskId: string;
  currentPhaseName: string;
  currentStatus: string;
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function StudentTaskUpdateModal({ taskId, currentPhaseName, currentStatus, onClose, onComplete }: StudentTaskUpdateModalProps) {
  const [phaseName, setPhaseName] = useState(currentPhaseName || '');
  const [status, setStatus] = useState(currentStatus || 'Pending');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      const payload: StudentUpdateProgressItemRequest = {
        phase_name: phaseName || undefined,
        student_status: status || undefined,
      };
      const res = await studentProgressItemApi.updateProgressItemPut(taskId, payload);
      if (res.success) {
        onComplete(true);
      } else {
        setError(res.message || 'Failed to update task');
      }
    } catch (e: any) {
      setError(e.message || 'Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[95vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex-shrink-0 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Update Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
            <X size={24} />
          </button>
        </div>
        <div className="px-6 py-5 flex-1 overflow-y-auto">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phase Name</label>
              <input
                type="text"
                value={phaseName}
                onChange={(e) => setPhaseName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Development, Deployment, Database Design"
              />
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
            disabled={saving}
            className="px-4 py-2 text-sm font-semibold text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: '#0c1e74' }}
          >{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </div>
    </div>
  );
}
