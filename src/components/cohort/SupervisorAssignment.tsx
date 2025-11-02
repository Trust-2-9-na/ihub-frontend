import React, { useState, useEffect } from 'react';
import { UserPlus, UserCheck, Search, X, RefreshCw, AlertCircle, Plus } from 'lucide-react';
import { Buttons } from '../buttons';
import SupervisorSelector from './SupervisorSelector';
import { assignSupervisorsToCohort, removeSupervisorFromCohort } from '../../lib/api/cohorts';

interface SupervisorAssignmentProps {
  cohortId: string;
  currentSupervisors: any[];
  onAssignSupervisor: (supervisorIds: string[]) => Promise<void>;
  onRemoveSupervisor: (supervisorId: string) => Promise<void>;
  loading: boolean;
}

export default function SupervisorAssignment({
  cohortId,
  currentSupervisors,
  onAssignSupervisor,
  onRemoveSupervisor,
  loading
}: SupervisorAssignmentProps) {
  const [selectedSupervisorIds, setSelectedSupervisorIds] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Use real data from props
  const currentSupervisorsData = currentSupervisors || [];

  const handleAssignSupervisors = async () => {
    if (selectedSupervisorIds.length === 0) {
      setError('Please select at least one supervisor to assign');
      return;
    }

    try {
      setAssigning(true);
      setError(null);

      console.log('🔗 Assigning supervisors to cohort:', cohortId, selectedSupervisorIds);

      // Use the API service for assignment
      const response = await assignSupervisorsToCohort(cohortId, selectedSupervisorIds);

      if (response.success) {
        console.log('✅ Supervisors assigned successfully:', response.message);
        
        // Check if this was a simulated response
        const isSimulated = response.results?.some((r: any) => r.data?.simulated) || false;
        
        if (isSimulated) {
          console.log('🔄 Assignment was simulated - backend endpoint not ready yet');
          setError('Assignment simulated (backend endpoint not ready yet). The assignment will be processed when the backend is available.');
        }
        
        // Also call the parent callback for any additional handling
        await onAssignSupervisor(selectedSupervisorIds);
        setSelectedSupervisorIds([]);
        setShowAssignModal(false);
        
        // Show success message if there are partial failures
        if (response.results && response.results.some((r: any) => !r.success)) {
          const failedCount = response.results.filter((r: any) => !r.success).length;
          const successCount = response.results.filter((r: any) => r.success).length;
          setError(`Warning: ${successCount} supervisors assigned successfully, but ${failedCount} failed. Please check the console for details.`);
        }
      } else {
        console.error('❌ Failed to assign supervisors:', response.message);
        setError(response.message || 'Failed to assign supervisors');
      }
    } catch (err) {
      console.error('❌ Error assigning supervisors:', err);
      setError(err instanceof Error ? err.message : 'Failed to assign supervisors');
    } finally {
      setAssigning(false);
    }
  };

  const handleCloseModal = () => {
    setShowAssignModal(false);
    setSelectedSupervisorIds([]);
    setError(null);
  };

  const handleRemoveSupervisor = async (supervisorId: string) => {
    if (!window.confirm('Are you sure you want to remove this supervisor from the cohort?')) {
      return;
    }

    try {
      setRemoving(supervisorId);
      setError(null);

      console.log('🗑️ Removing supervisor from cohort:', cohortId, supervisorId);

      // Use the API service for removal
      const response = await removeSupervisorFromCohort(cohortId, supervisorId);
      
      if (response.success) {
        console.log('✅ Supervisor removed successfully:', response.message);
        // Also call the parent callback for any additional handling
        await onRemoveSupervisor(supervisorId);
      } else {
        console.error('❌ Failed to remove supervisor:', response.message);
        setError(response.message || 'Failed to remove supervisor');
      }
    } catch (err) {
      console.error('❌ Error removing supervisor:', err);
      setError(err instanceof Error ? err.message : 'Failed to remove supervisor');
    } finally {
      setRemoving(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Current Supervisors */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-purple-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <UserCheck size={20} className="mr-2 text-purple-600" />
                Current Supervisors ({currentSupervisorsData.length})
              </h3>
              <p className="text-sm text-gray-600 mt-1">Manage supervisors currently assigned to this cohort</p>
            </div>
            <Buttons
              onClick={() => setShowAssignModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              <Plus size={16} />
              <span>Assign Supervisors</span>
            </Buttons>
          </div>
        </div>

        <div className="p-6">
          {currentSupervisorsData.length === 0 ? (
            <div className="text-center py-8">
              <UserCheck size={48} className="mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No Supervisors Assigned</h4>
              <p className="text-gray-500 mb-4">This cohort doesn't have any supervisors assigned yet.</p>
              <Buttons
                onClick={() => setShowAssignModal(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                <Plus size={16} />
                <span>Assign First Supervisor</span>
              </Buttons>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supervisor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Experience
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentSupervisorsData.map((supervisor) => (
                    <tr key={supervisor.id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mr-4">
                            <span className="text-white font-semibold text-sm">
                              {supervisor.name.split(' ').map((n: string) => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{supervisor.name}</div>
                            <div className="text-sm text-gray-500">{supervisor.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{supervisor.department}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{supervisor.experience}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(supervisor.assignedAt)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Buttons
                          onClick={() => handleRemoveSupervisor(supervisor.id)}
                          disabled={removing === supervisor.id}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-50"
                        >
                          {removing === supervisor.id ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <X size={16} />
                          )}
                        </Buttons>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Assign Supervisors Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-blue-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                    <UserPlus className="w-5 h-5 text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Assign Supervisors</h3>
                    <p className="text-sm text-gray-600 mt-1">Select supervisors to assign to this cohort</p>
                  </div>
                </div>
                <Buttons
                  onClick={handleCloseModal}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200"
                >
                  <X size={20} />
                </Buttons>
              </div>
            </div>

            <div className="p-8">


              {selectedSupervisorIds.length > 0 && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-blue-600">{selectedSupervisorIds.length}</span>
                      </div>
                      <span className="text-sm font-medium text-blue-900">
                        {selectedSupervisorIds.length === 1 ? '1 supervisor selected' : `${selectedSupervisorIds.length} supervisors selected`}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Buttons
                        onClick={() => setSelectedSupervisorIds([])}
                        className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded"
                      >
                        Clear Selection
                      </Buttons>
                    </div>
                  </div>
                </div>
              )}

              <SupervisorSelector
                selectedSupervisorIds={selectedSupervisorIds}
                onSelectionChange={setSelectedSupervisorIds}
                error={error || undefined}
              />

              <div className="mt-8 flex justify-end space-x-3 pt-6 border-t border-gray-100">
                <Buttons
                  onClick={handleCloseModal}
                  className="px-6 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                >
                  Cancel
                </Buttons>
                <Buttons
                  onClick={handleAssignSupervisors}
                  disabled={assigning || selectedSupervisorIds.length === 0}
                  className="px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {assigning ? (
                    <>
                      <RefreshCw size={16} className="mr-2 animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} className="mr-2" />
                      Assign Supervisors
                    </>
                  )}
                </Buttons>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle size={20} className="text-red-500 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
