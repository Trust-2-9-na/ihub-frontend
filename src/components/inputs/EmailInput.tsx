import React, { useState, forwardRef } from 'react';
import BaseInput, { BaseInputProps } from './BaseInput';

export interface EmailInputProps extends Omit<BaseInputProps, 'type' | 'autoComplete'> {
  validateOnBlur?: boolean;
  validateOnChange?: boolean;
}

const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  ({
    value,
    onChange,
    onBlur,
    validateOnBlur = true,
    validateOnChange = false,
    error: externalError,
    ...props
  }, ref) => {
    const [internalError, setInternalError] = useState<string>('');

    const validateEmail = (email: string): string => {
      if (!email) return '';
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return 'Please enter a valid email address';
      }
      return '';
    };

    const handleChange = (newValue: string) => {
      onChange(newValue);
      
      if (validateOnChange) {
        const error = validateEmail(newValue);
        setInternalError(error);
      }
    };

    const handleBlur = () => {
      onBlur?.();
      
      if (validateOnBlur) {
        const error = validateEmail(value as string);
        setInternalError(error);
      }
    };

    const error = externalError || internalError;

    return (
      <BaseInput
        ref={ref}
        type="email"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        autoComplete="email"
        error={error}
        {...props}
      />
    );
  }
);

EmailInput.displayName = 'EmailInput';

export default EmailInput;
