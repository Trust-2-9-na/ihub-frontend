import React from 'react';
import { Button, ButtonProps, CircularProgress } from '@mui/material';

interface MuiButtonProps extends Omit<ButtonProps, 'variant'> {
  variant?: 'contained' | 'outlined' | 'text';
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export const MuiButton: React.FC<MuiButtonProps> = ({
  children,
  variant = 'contained',
  loading = false,
  loadingText,
  fullWidth = false,
  size = 'medium',
  disabled,
  ...props
}) => {
  return (
    <Button
      variant={variant}
      fullWidth={fullWidth}
      size={size}
      disabled={disabled || loading}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
      {...props}
    >
      {loading ? loadingText || 'Loading...' : children}
    </Button>
  );
};

export default MuiButton;
