import React from 'react';
import { FormControlLabel, Checkbox, CheckboxProps, FormGroup, FormLabel, FormHelperText } from '@mui/material';

interface MuiCheckboxProps extends Omit<CheckboxProps, 'onChange'> {
  label: string;
  helperText?: string;
  error?: boolean;
  onChange?: (checked: boolean) => void;
}

export const MuiCheckbox: React.FC<MuiCheckboxProps> = ({
  label,
  helperText,
  error = false,
  onChange,
  ...props
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(event.target.checked);
    }
  };

  return (
    <FormGroup>
      <FormControlLabel
        control={
          <Checkbox
            {...props}
            onChange={handleChange}
          />
        }
        label={label}
      />
      {helperText && (
        <FormHelperText error={error}>
          {helperText}
        </FormHelperText>
      )}
    </FormGroup>
  );
};

export default MuiCheckbox;
