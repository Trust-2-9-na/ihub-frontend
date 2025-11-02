import React, { useState } from 'react';
import Modal from '../common/Modal';
import { PasswordInput } from '../../inputs';
import { Buttons } from '../../buttons';
import { Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { passwordApi } from '../../../lib/api/passwords';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({
  isOpen,
  onClose
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [currentPasswordError, setCurrentPasswordError] = useState<string | null>(null);
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setCurrentPasswordError(null);
    setNewPasswordError(null);
    setConfirmPasswordError(null);
    setSuccess(false);

    // Validation
    if (!currentPassword) {
      setCurrentPasswordError('Please enter your current password');
      setLoading(false);
      return;
    }

    if (!newPassword) {
      setNewPasswordError('Please enter your new password');
      setLoading(false);
      return;
    }

    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your new password');
      setLoading(false);
      return;
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Check password requirements
    if (newPassword.length < 8) {
      setNewPasswordError('Password must be at least 8 characters long');
      setLoading(false);
      return;
    }

    // Check if new password is different from current password
    if (currentPassword === newPassword) {
      setNewPasswordError('New password must be different from current password');
      setLoading(false);
      return;
    }

    try {
      const response = await passwordApi.changePassword(
        currentPassword,
        newPassword,
        confirmPassword
      );

      if (response.success) {
        setSuccess(true);
        setError(null);
        
        // Clear form after successful change
        setTimeout(() => {
          onClose();
          // Reset form
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setSuccess(false);
        }, 2000);
      } else {
        setError(response.message || 'Failed to change password. Please try again.');
        if (response.message?.toLowerCase().includes('current') || response.message?.toLowerCase().includes('incorrect')) {
          setCurrentPasswordError(response.message);
        }
      }
    } catch (err) {
      console.error('Change password error:', err);
      setError('Unable to change password. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
      // Reset form
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError(null);
      setCurrentPasswordError(null);
      setNewPasswordError(null);
      setConfirmPasswordError(null);
      setSuccess(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Change Password"
      size="medium"
      closeOnOverlayClick={!loading}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {success ? (
          <div className="space-y-4">
            {/* Success Message */}
            <div className="bg-success/10 border border-success/20 rounded-lg p-6">
              <div className="flex items-start">
                <CheckCircle className="w-6 h-6 text-success mr-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-success font-semibold text-lg mb-2">
                    Password Changed Successfully!
                  </h3>
                  <p className="text-text-secondary text-sm">
                    Your password has been changed successfully. You will need to login again with your new password.
                  </p>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <Buttons
              type="button"
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              onClick={handleClose}
            >
              Close
            </Buttons>
          </div>
        ) : (
          <>
            {/* Current Password Input */}
            <PasswordInput
              label="Current Password"
              name="currentPassword"
              placeholder="Enter your current password"
              value={currentPassword}
              onChange={(value) => {
                setCurrentPassword(value);
                if (currentPasswordError) setCurrentPasswordError(null);
              }}
              error={currentPasswordError || undefined}
              required
              disabled={loading}
            />

            {/* New Password Input */}
            <PasswordInput
              label="New Password"
              name="newPassword"
              placeholder="Enter your new password"
              value={newPassword}
              onChange={(value) => {
                setNewPassword(value);
                if (newPasswordError) setNewPasswordError(null);
              }}
              error={newPasswordError || undefined}
              showStrengthIndicator
              minLength={8}
              requireUppercase
              requireNumbers
              requireSpecialChars
              required
              disabled={loading}
            />

            {/* Confirm Password Input */}
            <PasswordInput
              label="Confirm New Password"
              name="confirmPassword"
              placeholder="Confirm your new password"
              value={confirmPassword}
              onChange={(value) => {
                setConfirmPassword(value);
                if (confirmPasswordError) setConfirmPasswordError(null);
              }}
              error={confirmPasswordError || undefined}
              minLength={8}
              required
              disabled={loading}
            />

            {/* Error Messages */}
            {error && (
              <div className="bg-error/10 border border-error/20 rounded-lg p-4 animate-in slide-in-from-top-2 duration-300">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-error mr-3 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <span className="text-error text-sm font-medium">{error}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <Buttons
                type="button"
                variant="outlined"
                color="default"
                size="large"
                onClick={handleClose}
                disabled={loading}
              >
                Cancel
              </Buttons>
              <Buttons
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                loading={loading}
                disabled={loading}
                fullWidth
              >
                <Shield className="w-5 h-5 mr-2" />
                {loading ? 'Changing Password...' : 'Change Password'}
              </Buttons>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}

