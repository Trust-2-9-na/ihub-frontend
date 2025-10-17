import React, { forwardRef } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

export interface BaseInputProps {
  label?: string;
  name: string;
  value: string | number | boolean;
  onChange: (value: any) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
}

export interface InputFieldProps extends BaseInputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  autoComplete?: string;
  pattern?: string;
  min?: number;
  max?: number;
  step?: number;
  maxLength?: number;
  minLength?: number;
}

const BaseInput = forwardRef<HTMLInputElement, InputFieldProps>(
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
    type = 'text',
    autoComplete,
    pattern,
    min,
    max,
    step,
    maxLength,
    minLength,
    ...props
  }, ref) => {
    const inputId = id || name;
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;

    const baseInputClasses = [
      'w-full px-4 py-3 border-2 rounded-xl bg-background-primary text-text-primary',
      'placeholder-text-tertiary placeholder:font-normal',
      'focus:outline-none focus:ring-4 focus:ring-opacity-20 focus:border-transparent',
      'transition-all duration-300 ease-in-out',
      'disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-background-tertiary',
      'hover:border-opacity-80 hover:shadow-sm',
      'text-sm font-medium',
      hasError ? 'border-error focus:ring-error' : '',
      hasSuccess ? 'border-success focus:ring-success' : '',
      !hasError && !hasSuccess ? 'border-border-primary focus:ring-primary-500' : '',
      className
    ].filter(Boolean).join(' ');

    return (
      <div className="space-y-2">
        {label && (
          <label 
            htmlFor={inputId} 
            className="block text-sm font-semibold text-text-primary mb-2 transition-colors duration-200"
          >
            {label}
            {required && <span className="text-error ml-1 font-bold">*</span>}
          </label>
        )}

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type={type}
            value={value as string | number | readonly string[] | undefined}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            autoComplete={autoComplete}
            pattern={pattern}
            min={min}
            max={max}
            step={step}
            maxLength={maxLength}
            minLength={minLength}
            className={baseInputClasses}
            {...props}
          />

          {/* Status Icons */}
          {hasError && (
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <AlertCircle size={18} className="text-error animate-pulse" />
            </div>
          )}
          {hasSuccess && (
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <CheckCircle size={18} className="text-success" />
            </div>
          )}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="mt-2">
            {error && (
              <div className="flex items-start space-x-2 text-error bg-error/5 px-3 py-2 rounded-lg border border-error/20">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}
            {success && !error && (
              <div className="flex items-start space-x-2 text-success bg-success/5 px-3 py-2 rounded-lg border border-success/20">
                <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{success}</span>
              </div>
            )}
            {helperText && !error && !success && (
              <div className="text-sm text-text-tertiary bg-background-tertiary/30 px-3 py-2 rounded-lg">
                {helperText}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

BaseInput.displayName = 'BaseInput';

export default BaseInput;
