import React, { useState } from "react";
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import ApplicationForm from "../../../components/forms/ApplicationForm";
import { CheckCircle, AlertCircle, FileText, Clock } from "lucide-react";


interface ApplicationData {
  projectTitle: string;
  department: string;
  subfield: string;
  category: string;
  proposalFiles: File[];
  isDraft?: boolean;
}

export default function StudentApplication() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error' | 'draft'>('idle');
  const [message, setMessage] = useState("");

  const handleSubmit = async (data: ApplicationData) => {
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setMessage("");

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (data.isDraft) {
        setSubmitStatus('draft');
        setMessage("Application saved as draft successfully!");
      } else {
        setSubmitStatus('success');
        setMessage("Application submitted successfully! You will receive a confirmation email shortly.");
      }
    } catch (error) {
      setSubmitStatus('error');
      setMessage("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="">
          {/* Header */}
          <div className="">
            <div className="">
              <div className="">
                <FileText size={32} className="" />
              </div>
              <div>
                <h1 className="">Project Application</h1>
                <p className="">
                  Submit your project proposal for review and approval
                </p>
              </div>
            </div>
            
            {/* Status Indicators */}
            <div className="">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${submitStatus === 'draft' ? 'bg-warning/10 text-warning border border-warning/20' : 'bg-background-tertiary text-text-tertiary border border-border-secondary'}`}>
                <Clock size={16} />
                <span>Draft</span>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${submitStatus === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-background-tertiary text-text-tertiary border border-border-secondary'}`}>
                <CheckCircle size={16} />
                <span>Submitted</span>
              </div>
            </div>
          </div>

          {/* Status Message */}
          {message && (
            <div className={`p-4 rounded-lg ${submitStatus === 'success' ? 'bg-success/10 text-success border border-success/20' : submitStatus === 'error' ? 'bg-error/10 text-error border border-error/20' : 'bg-background-tertiary text-text-tertiary border border-border-secondary'}`}>
              {submitStatus === 'success' ? (
                <CheckCircle size={20} />
              ) : submitStatus === 'error' ? (
                <AlertCircle size={20} />
              ) : (
                <Clock size={20} />
              )}
              <span>{message}</span>
            </div>
          )}

          {/* Application Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Project Application Form</h2>
            <p className="text-gray-600 mb-4">Form is being loaded...</p>

            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Project Title</label>
                <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Enter project title" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Department</label>
                <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Enter department" />
              </div>


              <div>
                <label className="block text-sm font-medium text-gray-700">Subfield</label>
                <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Enter subfield" />
              </div>


              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
                  <option value="">Select a category</option>
                  <option value="research">Research</option>
                  <option value="development">Development</option>
                  <option value="innovation">Innovation</option>
                  <option value="entrepreneurship">Entrepreneurship</option>
                  <option value="social-impact">Social Impact</option>
                  <option value="technology">Technology</option>
                  <option value="other">Other</option>
                </select>
              </div>


              <div>
                <label className="block text-sm font-medium text-gray-700">Proposal Document</label>
                <input type="file" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" accept=".pdf,.doc,.docx" multiple />
              </div>


              <div className="flex space-x-3">
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                  Save as Draft
                </button>
                <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                  Submit Application
                </button>
              </div>
            </div>
          </div>

          {/* Help Section */}
          <div className="">
            <h3 className="">Need Help?</h3>

            <div className="">

              <div className="">
                <h4>Application Guidelines</h4>
                <p>Review our comprehensive guide for writing effective project proposals.</p>
              </div>

              <div className="">
                <h4>Document Requirements</h4>
                <p>Ensure all required documents are uploaded in the correct format.</p>
              </div>

              <div className="">
                <h4>Contact Support</h4>
                <p>Get assistance from our support team if you have any questions.</p>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
