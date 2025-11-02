import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Modal from '../common/Modal';
import { Buttons } from '../../buttons';
import { colors } from '../../../styles/components/theme/colors';


interface EmailVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  email?: string;
}

export default function EmailVerificationModal({
  isOpen,
  onClose,
  email
}: EmailVerificationModalProps) {
  const router = useRouter();
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [countdown, setCountdown] = useState(0);



  const handleResendVerification = async () => {
    
    setResendLoading(true);
    setError("");
    setMessage("");

    try {
      
      const response = await fetch('/api/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setMessage("Verification email sent successfully!");
        setCountdown(60); // Reset countdown
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Failed to send verification email");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };








  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Login Failed"
      size="small"
      closeOnOverlayClick={true}
    >
      <div className="text-center">
        {/* Icon */}
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary-50 flex items-center justify-center">
          <svg 
            className="w-8 h-8 text-secondary-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
            />
          </svg>
        </div>
        
        {/* Message */}
        <div className="mb-6">
          <p className="text-text-primary text-lg font-medium mb-2">
            Email not verified
          </p>
          <p className="text-text-secondary text-sm">
            Verify your account before signing in.
          </p>
          {email && (
            <p className="text-text-tertiary text-xs mt-2">
              Check your inbox at <span className="font-medium">{email}</span>
            </p>
          )}
        </div>

        {/* Helpful tips */}
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6 text-left">
          <h4 className="text-primary-700 font-medium text-sm mb-2">What to do next:</h4>
          <ul className="text-primary-600 text-xs space-y-1">
            <li>• Check your email inbox (including spam folder)</li>
            <li>• Click the verification link in the email</li>
            <li>• If you didn't receive the email, try signing up again</li>
          </ul>
        </div>
        
        {/* Action Button */}
        <div className="flex justify-center">
          <Buttons
            variant="contained"
            color="add"
            onClick={() => {
              router.push(`/auth/verify-email?email=${encodeURIComponent(email || '')}`);
            }}
            className="px-8"
          >
            Got it
          </Buttons>
        </div>
      </div>
    </Modal>
  );
}
