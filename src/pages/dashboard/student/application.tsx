import React, { useState } from "react";
import DashboardLayout from "../../../layouts/DashboardLayout";
import ProtectedRoute from "../../../guards/ProtectedRoute";
import ApplicationForm from "../../../components/forms/ApplicationForm";
import { CheckCircle, AlertCircle, FileText, Clock } from "lucide-react";
import styles from "../../../styles/pagesStyles/ApplicationPage.module.css";

interface ApplicationData {
  projectTitle: string;
  projectDescription: string;
  objectives: string;
  methodology: string;
  expectedOutcomes: string;
  budget: string;
  timeline: string;
  teamMembers: string;
  supervisor: string;
  department: string;
  proposalFiles: File[];
  supportingDocuments: File[];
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
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerContent}>
              <div className={styles.iconContainer}>
                <FileText size={32} className={styles.headerIcon} />
              </div>
              <div>
                <h1 className={styles.title}>Project Application</h1>
                <p className={styles.subtitle}>
                  Submit your project proposal for review and approval
                </p>
              </div>
            </div>
            
            {/* Status Indicators */}
            <div className={styles.statusContainer}>
              <div className={`${styles.statusItem} ${submitStatus === 'draft' ? styles.active : ''}`}>
                <Clock size={16} />
                <span>Draft</span>
              </div>
              <div className={`${styles.statusItem} ${submitStatus === 'success' ? styles.active : ''}`}>
                <CheckCircle size={16} />
                <span>Submitted</span>
              </div>
            </div>
          </div>

          {/* Status Message */}
          {message && (
            <div className={`${styles.message} ${styles[submitStatus]}`}>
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
          <ApplicationForm
            onSubmit={handleSubmit}
            loading={isSubmitting}
          />

          {/* Help Section */}
          <div className={styles.helpSection}>
            <h3 className={styles.helpTitle}>Need Help?</h3>
            <div className={styles.helpContent}>
              <div className={styles.helpItem}>
                <h4>Application Guidelines</h4>
                <p>Review our comprehensive guide for writing effective project proposals.</p>
              </div>
              <div className={styles.helpItem}>
                <h4>Document Requirements</h4>
                <p>Ensure all required documents are uploaded in the correct format.</p>
              </div>
              <div className={styles.helpItem}>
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
