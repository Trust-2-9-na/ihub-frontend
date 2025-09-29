import React from 'react';
import { FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, FormHelperText } from '@mui/material';

interface RadioOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

interface MuiRadioGroupProps {
  label: string;
  options: RadioOption[];
  value: string | number;
  onChange: (value: string | number) => void;
  helperText?: string;
  error?: boolean;
  required?: boolean;
  row?: boolean;
  name?: string;
}

export const MuiRadioGroup: React.FC<MuiRadioGroupProps> = ({
  label,
  options,
  value,
  onChange,
  helperText,
  error = false,
  required = false,
  row = false,
  name,
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <FormControl
      required={required}
      error={error}
      component="fieldset"
    >
      <FormLabel component="legend">{label}</FormLabel>
      <RadioGroup
        name={name}
        value={value}
        onChange={handleChange}
        row={row}
      >
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={<Radio />}
            label={option.label}
            disabled={option.disabled}
          />
        ))}
      </RadioGroup>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};

export default MuiRadioGroup;
