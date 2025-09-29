import React from 'react';
import { TextField, TextFieldProps } from '@mui/material';

interface MuiTextFieldProps extends Omit<TextFieldProps, 'variant'> {
  variant?: 'outlined' | 'filled' | 'standard';
  helperText?: string;
  error?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
}

export const MuiTextField: React.FC<MuiTextFieldProps> = ({
  variant = 'outlined',
  helperText,
  error = false,
  required = false,
  fullWidth = true,
  size = 'medium',
  ...props
}) => {
  return (
    <TextField
      variant={variant}
      fullWidth={fullWidth}
      size={size}
      required={required}
      error={error}
      helperText={helperText}
      {...props}
    />
  );
};

export default MuiTextField;
