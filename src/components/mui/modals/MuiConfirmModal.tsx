import React from 'react';
import { MuiModal } from './MuiModal';
import { MuiButton } from '../buttons/MuiButton';
import { Typography, Box } from '@mui/material';

interface MuiConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
  loading?: boolean;
}

export const MuiConfirmModal: React.FC<MuiConfirmModalProps> = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColor = 'primary',
  loading = false,
}) => {
  const actions = (
    <Box display="flex" gap={2}>
      <MuiButton
        variant="outlined"
        onClick={onClose}
        disabled={loading}
      >
        {cancelText}
      </MuiButton>
      <MuiButton
        variant="contained"
        color={confirmColor}
        onClick={onConfirm}
        loading={loading}
      >
        {confirmText}
      </MuiButton>
    </Box>
  );

  return (
    <MuiModal
      open={open}
      onClose={onClose}
      title={title}
      actions={actions}
      maxWidth="sm"
    >
      <Typography variant="body1">
        {message}
      </Typography>
    </MuiModal>
  );
};

export default MuiConfirmModal;
