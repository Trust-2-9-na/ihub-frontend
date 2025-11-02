import React, { useState } from 'react';
import { Users, RefreshCw, Plus, Eye, Edit, Trash2, CheckCircle, XCircle, Clock, Settings } from 'lucide-react';
import { Buttons } from '../../components/buttons';
import { CohortTable } from '../../components/cohort';

interface Cohort {
  id: string;
  name: string;
  description: string;
  status: string;
  currentMembers?: number;
  maxMembers?: number;
  startDate: string;
  endDate: string;
  department?: string;
}

interface CohortsTableProps {
  cohorts: Cohort[];
  loading: boolean;
  onViewDetails: (cohort: Cohort) => void;
  onEditCohort: (cohort: Cohort) => void;
  onDeleteCohort: (cohortIds: string | string[]) => void;
  onCreateCohort: () => void;
  hasActiveFilters: boolean;
}

export const CohortsTable: React.FC<CohortsTableProps> = ({
  cohorts,
  loading,
  onViewDetails,
  onEditCohort,
  onDeleteCohort,
  onCreateCohort,
  hasActiveFilters
}) => {
  const [selectedCohorts, setSelectedCohorts] = useState<string[]>([]);

  const handleSelectCohort = (cohortId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedCohorts(prev => [...prev, cohortId]);
    } else {
      setSelectedCohorts(prev => prev.filter(id => id !== cohortId));
    }
  };

  const handleSelectAll = (isSelected: boolean) => {
    if (isSelected) {
      setSelectedCohorts(cohorts.map(cohort => cohort.id));
    } else {
      setSelectedCohorts([]);
    }
  };

  const handleBulkDelete = () => {
    if (selectedCohorts.length === 0) return;
    
    const message = selectedCohorts.length === 1 
      ? `Are you sure you want to delete this cohort?`
      : `Are you sure you want to delete ${selectedCohorts.length} cohorts?`;
    
    if (window.confirm(message)) {
      onDeleteCohort(selectedCohorts);
      setSelectedCohorts([]);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <h3 className="text-xl font-bold text-gray-900 flex items-center">
          <Users className="mr-3 text-blue-600" size={24} />
          Cohorts Management
        </h3>
        <p className="text-sm text-gray-600 mt-1">Manage all cohorts and their settings across departments</p>
        
        {/* Bulk Actions */}
        {selectedCohorts.length > 0 && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-blue-600">{selectedCohorts.length}</span>
                </div>
                <span className="text-sm font-medium text-blue-900">
                  {selectedCohorts.length === 1 ? '1 cohort selected' : `${selectedCohorts.length} cohorts selected`}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Buttons
                  onClick={() => setSelectedCohorts([])}
                  variant="contained"
                  color="primary"
                  size="medium"
                >
                  Clear Selection
                </Buttons>
                <Buttons
                  onClick={handleBulkDelete}
                  variant="contained"
                  color="error"
                  size="medium"
                >
                  <Trash2 size={16} className="mr-1" />
                  Delete Selected
                </Buttons>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-8">
        {cohorts.length === 0 && !hasActiveFilters && !loading && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="text-blue-400" size={32} />
            </div>
            <h4 className="text-xl font-semibold text-gray-900 mb-2">No cohorts found</h4>
            <p className="text-gray-500 max-w-md mx-auto mb-6">
              Get started by creating your first cohort to organize students and manage their progress.
            </p>
            <Buttons
              onClick={onCreateCohort}
              variant="contained"
              color="primary"
              size="medium"
              className="shadow-lg hover:shadow-xl transition-shadow"
            >
              <Plus size={18} className="mr-2" />
              Create First Cohort
            </Buttons>
          </div>
        )}

        {cohorts.length > 0 && (
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              <span className="font-medium text-gray-900">{cohorts.length}</span>
              {' '}
              {cohorts.length === 1 ? 'cohort' : 'cohorts'} displayed
            </p>
          </div>
        )}

        <CohortTable
          cohorts={cohorts}
          loading={loading}
          onViewDetails={onViewDetails}
          onEdit={onEditCohort}
          onDelete={onDeleteCohort}
          selectedCohorts={selectedCohorts}
          onSelectionChange={handleSelectCohort}
          onSelectAll={handleSelectAll}
          showSelection={true}
          showEdit={true}
          showDelete={true}
        />
      </div>
    </div>
  );
};
