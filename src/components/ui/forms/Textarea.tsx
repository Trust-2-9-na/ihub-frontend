import React from 'react';
import { TextAreaInput } from '../../inputs';

interface TextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: string | boolean;
  rows?: number;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  label?: string;
  name?: string;
  required?: boolean;
  helperText?: string;
}

export default function Textarea({
  value,
  onChange,
  placeholder,
  disabled = false,
  className = '',
  error = false,
  rows = 4,
  resize = 'vertical',
  label,
  name,
  required,
  helperText,
  ...props
}: TextareaProps) {
  const errorMessage = typeof error === 'string' ? error : error ? 'Invalid input' : undefined;
  
  return (
    <TextAreaInput
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={className}
      error={errorMessage}
      rows={rows}
      label={label}
      name={name || 'textarea'}
      required={required}
      helperText={helperText}
      {...props}
    />
  );
}
