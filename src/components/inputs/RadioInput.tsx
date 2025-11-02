import React, { forwardRef } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

export interface RadioOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  description?: string;
}

export interface RadioInputProps {
  label?: string;
  name: string;
  value: string | number;
  onChange: (value: string | number) => void;
  onBlur?: () => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  options: RadioOption[];
  orientation?: 'vertical' | 'horizontal';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

const RadioInput = forwardRef<HTMLDivElement, RadioInputProps>(
  ({
    label,
    name,
    value,
    onChange,
    onBlur,
    required = false,
    disabled = false,
    error,
    success,
    helperText,
    className = '',
    id,
    options,
    orientation = 'vertical',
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

    const labelSizeClasses = {
      sm: 'text-sm',
      md: 'text-sm',
      lg: 'text-base'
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

    const radioClasses = [
      'appearance-none border rounded-full bg-background-primary',
      'focus:outline-none focus:ring-2 focus:ring-offset-0',
      'transition-all duration-200 cursor-pointer',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      sizeClasses[size],
      getVariantClasses(),
    ].filter(Boolean).join(' ');

    const containerClasses = [
      orientation === 'horizontal' ? 'flex flex-wrap gap-4' : 'space-y-3',
      className
    ].filter(Boolean).join(' ');

    return (
      <div ref={ref} className="space-y-2">
        {label && (
          <label className="block text-sm font-medium text-text-primary">
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </label>
        )}

        <div className={containerClasses}>
          {options.map((option, index) => {
            const optionId = `${inputId}-${index}`;
            const isChecked = value === option.value;
            const isDisabled = disabled || option.disabled;

            return (
              <div key={option.value} className="flex items-start space-x-3">
                <div className="relative flex-shrink-0">
                  <input
                    id={optionId}
                    name={name}
                    type="radio"
                    value={option.value}
                    checked={isChecked}
                    onChange={(e) => onChange(e.target.value)}
                    onBlur={onBlur}
                    required={required}
                    disabled={isDisabled}
                    className={radioClasses}
                  />
                  
                  {/* Custom Radio Button */}
                  {isChecked && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className={`w-2 h-2 rounded-full bg-white ${size === 'sm' ? 'w-1.5 h-1.5' : size === 'lg' ? 'w-3 h-3' : ''}`} />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <label 
                    htmlFor={optionId} 
                    className={`cursor-pointer select-none ${labelSizeClasses[size]} ${
                      isDisabled ? 'text-text-tertiary' : 'text-text-primary'
                    }`}
                  >
                    {option.label}
                  </label>
                  {option.description && (
                    <p className={`text-xs mt-1 ${
                      isDisabled ? 'text-text-tertiary' : 'text-text-secondary'
                    }`}>
                      {option.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="text-sm">
            {error && (
              <div className="flex items-center space-x-1 text-error">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
            {success && !error && (
              <div className="flex items-center space-x-1 text-success">
                <CheckCircle size={14} />
                <span>{success}</span>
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

RadioInput.displayName = 'RadioInput';

export default RadioInput;
