import React from 'react';
import Modal from './Modal';
import { Buttons } from '../../buttons';


interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  loading?: boolean;
}

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false
}: ConfirmModalProps) {
  const handleConfirm = () => {
    onConfirm();
  };

  const getVariantColor = () => {
    switch (variant) {
      case 'danger': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'error';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="small"
      closeOnOverlayClick={!loading}
    >
      <div className="text-center">
        <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center text-2xl ${
          variant === 'danger' ? 'bg-error/10 text-error' :
          variant === 'warning' ? 'bg-warning/10 text-warning' :
          'bg-info/10 text-info'
        }`}>
          {variant === 'danger' && '⚠️'}
          {variant === 'warning' && '⚠️'}
          {variant === 'info' && 'ℹ️'}
        </div>
        
        <p className="text-text-secondary mb-6">{message}</p>
        
        <div className="flex space-x-3 justify-end">
          <Buttons
            variant="outlined"
            color="default"
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </Buttons>
          <Buttons
            variant="contained"
            color={getVariantColor()}
            onClick={handleConfirm}
            disabled={loading}
            loading={loading}
          >
            {confirmText}
          </Buttons>
        </div>
      </div>
    </Modal>
  );
}
