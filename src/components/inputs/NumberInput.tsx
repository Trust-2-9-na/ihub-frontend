import React, { useState, forwardRef } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

export interface NumberInputProps {
  label?: string;
  name: string;
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  size?: 'sm' | 'md' | 'lg';
  allowNegative?: boolean;
  allowDecimal?: boolean;
}

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({
    label,
    name,
    value,
    onChange,
    onBlur,
    placeholder,
    required = false,
    disabled = false,
    error,
    success,
    helperText,
    className = '',
    id,
    min,
    max,
    step = 1,
    precision = 0,
    size = 'md',
    allowNegative = true,
    allowDecimal = true,
  }, ref) => {
    const [internalError, setInternalError] = useState<string>('');
    const hasError = !!error || !!internalError;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const sizeClasses = {
      sm: 'px-2 py-1 text-sm',
      md: 'px-3 py-2 text-sm',
      lg: 'px-4 py-3 text-base'
    };


    const validateValue = (newValue: number): string => {
      if (isNaN(newValue)) {
        return 'Please enter a valid number';
      }

      if (min !== undefined && newValue < min) {
        return `Value must be at least ${min}`;
      }

      if (max !== undefined && newValue > max) {
        return `Value must be at most ${max}`;
      }

      if (!allowNegative && newValue < 0) {
        return 'Negative values are not allowed';
      }

      if (!allowDecimal && newValue % 1 !== 0) {
        return 'Decimal values are not allowed';
      }

      return '';
    };

    const handleChange = (newValue: number) => {
      const error = validateValue(newValue);
      setInternalError(error);
      onChange(newValue);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      
      if (inputValue === '') {
        onChange(0);
        setInternalError('');
        return;
      }

      const numValue = parseFloat(inputValue);
      handleChange(numValue);
    };


    const baseInputClasses = [
      'input-field',
      hasError ? 'input-field-error' : '',
      hasSuccess ? 'input-field-success' : '',
      !hasError && !hasSuccess ? 'input-field-default' : '',
      sizeClasses[size],
      className
    ].filter(Boolean).join(' ');

    return (
      <div className="space-y-2">
        {label && (
          <label 
            htmlFor={inputId} 
            className="input-label"
          >
            {label}
            {required && <span className="input-label-required">*</span>}
          </label>
        )}

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="number"
            value={value}
            onChange={handleInputChange}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            className={baseInputClasses}
          />


        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || internalError || success) && (
          <div className="input-message-container">
            {(error || internalError) && (
              <div className="input-error-message">
                <AlertCircle size={16} className="input-error-icon" />
                <span className="input-error-text">{error || internalError}</span>
              </div>
            )}
            {success && !error && !internalError && (
              <div className="input-success-message">
                <CheckCircle size={16} className="input-success-icon" />
                <span className="input-success-text">{success}</span>
              </div>
            )}
            {helperText && !error && !internalError && !success && (
              <div className="input-helper-text">
                {helperText}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

NumberInput.displayName = 'NumberInput';

export default NumberInput;
