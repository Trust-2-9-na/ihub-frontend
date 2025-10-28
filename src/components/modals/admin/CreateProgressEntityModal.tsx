import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Buttons } from '../../buttons';
import { operationsAdminProgressEntityApi } from '../../../lib/api/progress-entity-item';

interface CreateProgressEntityModalProps {
  isOpen: boolean;
  onClose: () => void;
  cohortId: number;
  onComplete: (success: boolean) => void;
}

export default function CreateProgressEntityModal({
  isOpen,
  onClose,
  cohortId,
  onComplete
}: CreateProgressEntityModalProps) {
  const [progressData, setProgressData] = useState({
    progress_type: '',
    assigned_to_id: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  console.log('🎨 CreateProgressEntityModal - isOpen:', isOpen, 'cohortId:', cohortId);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProgressData(prev => ({
      ...prev,
      [name]: name === 'assigned_to_id' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!progressData.progress_type || !progressData.assigned_to_id) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await operationsAdminProgressEntityApi.createProgressEntity({
        cohort_id: cohortId,
        progress_type: progressData.progress_type,
        assigned_to_id: progressData.assigned_to_id
      });

      if (result.success) {
        console.log('✅ Progress entity created successfully');
        onComplete(true);
        onClose();
      } else {
        setError(result.message || 'Failed to create progress entity');
      }
    } catch (err) {
      console.error('Error creating progress entity:', err);
      setError(err instanceof Error ? err.message : 'Failed to create progress entity');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    onComplete(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[100]">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Create Progress Entity</h2>
          <button
            onClick={handleSkip}
            className="text-gray-500 hover:text-gray-700 transition-colors"
            disabled={loading}
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="progress_type" className="block text-sm font-medium text-gray-700 mb-1">
              Progress Type *
            </label>
            <select
              id="progress_type"
              name="progress_type"
              value={progressData.progress_type}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            >
              <option value="">Select progress type</option>
              <option value="semester">Semester</option>
              <option value="quarter">Quarter</option>
              <option value="weekly">Weekly</option>
              <option value="milestone">Milestone</option>
            </select>
          </div>

          <div>
            <label htmlFor="assigned_to_id" className="block text-sm font-medium text-gray-700 mb-1">
              Assigned To ID *
            </label>
            <input
              type="number"
              id="assigned_to_id"
              name="assigned_to_id"
              value={progressData.assigned_to_id || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="1"
              disabled={loading}
              placeholder="Enter user ID to assign this entity"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Buttons
              onClick={handleSkip}
              variant="outlined"
              color="default"
              size="medium"
              disabled={loading}
            >
              Skip
            </Buttons>
            <Buttons
              type="submit"
              variant="contained"
              color="primary"
              size="medium"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Entity'}
            </Buttons>
          </div>
        </form>
      </div>
    </div>
  );
}

