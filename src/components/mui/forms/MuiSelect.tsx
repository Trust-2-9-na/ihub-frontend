import React from 'react';
import { FormControl, InputLabel, Select, MenuItem, FormHelperText, SelectProps } from '@mui/material';

interface MuiSelectProps extends Omit<SelectProps, 'variant'> {
  label: string;
  options: Array<{ value: string | number; label: string; disabled?: boolean }>;
  helperText?: string;
  error?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
}

export const MuiSelect: React.FC<MuiSelectProps> = ({
  label,
  options,
  helperText,
  error = false,
  required = false,
  fullWidth = true,
  size = 'medium',
  ...props
}) => {
  return (
    <FormControl
      fullWidth={fullWidth}
      size={size}
      required={required}
      error={error}
    >
      <InputLabel id={`${label}-label`}>{label}</InputLabel>
      <Select
        labelId={`${label}-label`}
        label={label}
        {...props}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </MenuItem>
        ))}
      </Select>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};

export default MuiSelect;
