import React from 'react';
import Modal from '../common/Modal';
import { Buttons } from '../../buttons';

interface AccountDisabledModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AccountDisabledModal({
  isOpen,
  onClose
}: AccountDisabledModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Account Disabled"
      size="small"
      closeOnOverlayClick={true}
    >
      <div className="text-center">
        {/* Icon */}
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-error/10 flex items-center justify-center">
          <svg 
            className="w-8 h-8 text-error" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" 
            />
          </svg>
        </div>
        
        {/* Message */}
        <div className="mb-6">
          <p className="text-text-primary text-lg font-medium mb-2">
            Account Access Suspended
          </p>
          <p className="text-text-secondary text-sm">
            Your account has been temporarily disabled. Please contact an administrator for assistance.
          </p>
        </div>

        {/* Information Box */}
        <div className="bg-error/5 border border-error/20 rounded-lg p-4 mb-6 text-left">
          <h4 className="text-error font-medium text-sm mb-2">What you can do:</h4>
          <ul className="text-text-secondary text-xs space-y-1">
            <li>• Contact the system administrator for assistance</li>
            <li>• Send an email to: <span className="font-medium text-primary-600">admin@innovationhub.com</span></li>
            <li>• Include your email address in your request</li>
          </ul>
        </div>

        {/* Additional Information */}
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6 text-left">
          <h4 className="text-primary-700 font-medium text-sm mb-2">Why this might have happened:</h4>
          <ul className="text-primary-600 text-xs space-y-1">
            <li>• Account inactivity</li>
            <li>• Policy violation</li>
            <li>• Administrative decision</li>
          </ul>
        </div>
        
        {/* Action Button */}
        <div className="flex justify-center">
          <Buttons
            variant="contained"
            color="add"
            onClick={onClose}
            className="px-8"
          >
            Understood
          </Buttons>
        </div>
      </div>
    </Modal>
  );
}

