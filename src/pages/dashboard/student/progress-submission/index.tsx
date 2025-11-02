import React, { useState } from "react";
import { useRouter } from "next/router";
import DashboardLayout from '../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../guards/RoleRedirect';
import StudentProgressSubmissionForm from '../../../../components/forms/StudentProgressSubmissionForm';
import { ProgressSubmissionFormData } from '../../../../types/progressSubmission';
import Toast from '../../../../components/common/Toast';
import { CheckCircle, AlertCircle, Save } from 'lucide-react';

export default function StudentProgressSubmissionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'info';
    message: string;
  }>({
    show: false,
    type: 'info',
    message: ''
  });

  const handleSubmit = async (data: ProgressSubmissionFormData) => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Here you would typically make an API call to submit the progress data
      console.log('Progress submission data:', data);
      
      setToast({
        show: true,
        type: 'success',
        message: 'Progress report submitted successfully!'
      });
      
      // Redirect to dashboard after successful submission
      setTimeout(() => {
        router.push('/dashboard/student');
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting progress:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to submit progress report. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDraftSave = async (data: ProgressSubmissionFormData) => {
    setLoading(true);
    
    try {
      // Simulate API call for draft save
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Draft saved:', data);
      
      setToast({
        show: true,
        type: 'info',
        message: 'Progress report saved as draft!'
      });
      
    } catch (error) {
      console.error('Error saving draft:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to save draft. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">





            {/* Page Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Progress Submission
                  </h1>
                  <p className="mt-2 text-lg text-gray-600">
                    Submit your progress report for the current period
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Save size={16} />
                    <span>Auto-save enabled</span>
                  </div>
                </div>
              </div>
            </div>

            




            {/* Form Component */}
            <StudentProgressSubmissionForm
              onSubmit={handleSubmit}
              loading={loading}
              cohortId="current-cohort-id"
              studentId="current-student-id"
            />









            {/* Help Section */}
            <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Need Help?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Submission Process</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Complete all required sections and submit your progress report for review.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Save className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Draft Saving</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Save your work as a draft anytime to continue later.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Support</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Contact your mentor or admin if you need assistance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>





        {/* Toast Notification */}
        {toast.show && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(prev => ({ ...prev, show: false }))}
          />
        )}







      </DashboardLayout>
    </RoleRedirect>
  );
}
