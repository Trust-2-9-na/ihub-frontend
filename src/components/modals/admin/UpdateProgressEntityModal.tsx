import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Buttons } from '../../buttons';
import { operationsAdminProgressEntityApi, UpdateProgressEntityPayload } from '../../../lib/api/progress-entity';
import { ProgressEntity } from '../../../lib/api/progress-entity-item';

interface UpdateProgressEntityModalProps {
  isOpen: boolean;
  onClose: () => void;
  entity: ProgressEntity | null;
  onComplete: (success: boolean) => void;
}

export default function UpdateProgressEntityModal({
  isOpen,
  onClose,
  entity,
  onComplete
}: UpdateProgressEntityModalProps) {
  const [entityName, setEntityName] = useState('');
  const [progressType, setProgressType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (entity && isOpen) {
      setEntityName(entity.entity_name || '');
      setProgressType(entity.progress_type || '');
    }
  }, [entity, isOpen]);

  if (!isOpen || !entity) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!entityName || !progressType) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Prepare payload with the two updated fields and preserve other fields from entity
      // Note: assigned_to_id is excluded from the payload
      const payload: Omit<UpdateProgressEntityPayload, 'assigned_to_id'> = {
        entity_name: entityName,
        progress_type: progressType,
        // Keep existing values from the entity for other required fields
        status: entity.status || '',
        performance: entity.performance !== null && entity.performance !== undefined ? entity.performance : 0,
        is_archived: entity.is_archived || false,
        cohort_id: entity.cohort_id || 0,
      };

      const result = await operationsAdminProgressEntityApi.updateProgressEntity(
        entity.id, // Use entity ID from the entity object
        payload
      );

      if (result.success) {
        console.log('✅ Progress entity updated successfully');
        onComplete(true);
        onClose();
      } else {
        setError(result.message || 'Failed to update progress entity');
      }
    } catch (err) {
      console.error('Error updating progress entity:', err);
      setError(err instanceof Error ? err.message : 'Failed to update progress entity');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[100]">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Update Entity Progress</h2>
          <button
            onClick={onClose}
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
            <label htmlFor="entity_name" className="block text-sm font-medium text-gray-700 mb-1">
              Entity Name *
            </label>
            <input
              type="text"
              id="entity_name"
              name="entity_name"
              value={entityName}
              onChange={(e) => setEntityName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
              placeholder="Enter entity name"
            />
          </div>

          <div>
            <label htmlFor="progress_type" className="block text-sm font-medium text-gray-700 mb-1">
              Progress Type *
            </label>
            <select
              id="progress_type"
              name="progress_type"
              value={progressType}
              onChange={(e) => setProgressType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            >
              <option value="">Select progress type</option>
              <option value="milestone">Milestone</option>
              <option value="task">Task</option>
              <option value="assessment">Assessment</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Buttons
              onClick={onClose}
              variant="outlined"
              color="default"
              size="medium"
              disabled={loading}
            >
              Cancel
            </Buttons>
            <Buttons
              type="submit"
              variant="contained"
              color="primary"
              size="medium"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Update Entity'}
            </Buttons>
          </div>
        </form>
      </div>
    </div>
  );
}

