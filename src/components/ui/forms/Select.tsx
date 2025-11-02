import React from 'react';
import { SelectInput } from '../../inputs';

interface Option {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: string | boolean;
  size?: 'small' | 'medium' | 'large';
  label?: string;
  name?: string;
  required?: boolean;
  helperText?: string;
}

export default function Select({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  className = '',
  error = false,
  size = 'medium',
  label,
  name,
  required,
  helperText,
  ...props
}: SelectProps) {
  const errorMessage = typeof error === 'string' ? error : error ? 'Invalid selection' : undefined;
  
  return (
    <SelectInput
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      disabled={disabled}
      className={className}
      error={errorMessage}
      label={label}
      name={name || 'select'}
      required={required}
      helperText={helperText}
      {...props}
    />
  );
}
