import React, { forwardRef } from 'react';
import { Check } from 'lucide-react';

export interface CheckboxInputProps {
  label?: string;
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  onBlur?: () => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

const CheckboxInput = forwardRef<HTMLInputElement, CheckboxInputProps>(
  ({
    label,
    name,
    checked,
    onChange,
    onBlur,
    required = false,
    disabled = false,
    error,
    success,
    helperText,
    className = '',
    id,
    size = 'md',
    variant = 'default',
  }, ref) => {
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6'
    };

    const iconSizes = {
      sm: 12,
      md: 14,
      lg: 16
    };

    const getVariantClasses = () => {
      if (hasError) {
        return 'border-error focus:ring-error checked:bg-error checked:border-error';
      }
      if (hasSuccess) {
        return 'border-success focus:ring-success checked:bg-success checked:border-success';
      }
      
      switch (variant) {
        case 'primary':
          return 'border-border-primary focus:ring-primary-500 checked:bg-primary-500 checked:border-primary-500';
        case 'success':
          return 'border-border-primary focus:ring-success checked:bg-success checked:border-success';
        case 'warning':
          return 'border-border-primary focus:ring-warning checked:bg-warning checked:border-warning';
        case 'error':
          return 'border-border-primary focus:ring-error checked:bg-error checked:border-error';
        default:
          return 'border-border-primary focus:ring-primary-500 checked:bg-primary-500 checked:border-primary-500';
      }
    };

    const checkboxClasses = [
      'appearance-none border rounded bg-background-primary',
      'focus:outline-none focus:ring-2 focus:ring-offset-0',
      'transition-all duration-200 cursor-pointer',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      sizeClasses[size],
      getVariantClasses(),
      className
    ].filter(Boolean).join(' ');

    return (
      <div className="space-y-2">
        <div className="flex items-start space-x-3">
          <div className="relative flex-shrink-0">
            <input
              ref={ref}
              id={inputId}
              name={name}
              type="checkbox"
              checked={checked}
              onChange={(e) => onChange(e.target.checked)}
              onBlur={onBlur}
              required={required}
              disabled={disabled}
              className={checkboxClasses}
            />
            
            {/* Custom Checkmark */}
            {checked && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Check 
                  size={iconSizes[size]} 
                  className="text-white" 
                />
              </div>
            )}
          </div>

          {label && (
            <label 
              htmlFor={inputId} 
              className={`text-sm font-medium cursor-pointer select-none ${
                disabled ? 'text-text-tertiary' : 'text-text-primary'
              }`}
            >
              {label}
              {required && <span className="text-error ml-1">*</span>}
            </label>
          )}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="text-sm ml-8">
            {error && (
              <div className="text-error">
                {error}
              </div>
            )}
            {success && !error && (
              <div className="text-success">
                {success}
              </div>
            )}
            {helperText && !error && !success && (
              <div className="text-text-tertiary">
                {helperText}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

CheckboxInput.displayName = 'CheckboxInput';

export default CheckboxInput;
