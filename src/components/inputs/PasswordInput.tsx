import React, { useState, forwardRef } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export interface PasswordInputProps {
  label?: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  showStrengthIndicator?: boolean;
  minLength?: number;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireNumbers?: boolean;
  requireSpecialChars?: boolean;
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({
    label,
    name,
    value,
    onChange,
    onBlur,
    placeholder,
    required = false,
    disabled = false,
    error: externalError,
    success,
    helperText,
    className = '',
    id,
    showStrengthIndicator = false,
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumbers = true,
    requireSpecialChars = true,
  }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const [internalError, setInternalError] = useState<string>('');

    const validatePassword = (password: string): { error: string; strength: number } => {
      if (!password) return { error: '', strength: 0 };

      let error = '';
      let strength = 0;

      // Length check
      if (password.length < minLength) {
        error = `Password must be at least ${minLength} characters long`;
        return { error, strength };
      }

      // Character requirements
      if (requireUppercase && !/[A-Z]/.test(password)) {
        error = 'Password must contain at least one uppercase letter';
        return { error, strength };
      }

      if (requireLowercase && !/[a-z]/.test(password)) {
        error = 'Password must contain at least one lowercase letter';
        return { error, strength };
      }

      if (requireNumbers && !/\d/.test(password)) {
        error = 'Password must contain at least one number';
        return { error, strength };
      }

      if (requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        error = 'Password must contain at least one special character';
        return { error, strength };
      }

      // Calculate strength
      if (password.length >= minLength) strength += 1;
      if (requireUppercase && /[A-Z]/.test(password)) strength += 1;
      if (requireLowercase && /[a-z]/.test(password)) strength += 1;
      if (requireNumbers && /\d/.test(password)) strength += 1;
      if (requireSpecialChars && /[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1;

      return { error, strength };
    };

    const handleChange = (newValue: string) => {
      onChange(newValue);
      
      if (showStrengthIndicator) {
        const { error } = validatePassword(newValue);
        setInternalError(error);
      }
    };

    const handleBlur = () => {
      onBlur?.();
      
      const { error } = validatePassword(value);
      setInternalError(error);
    };

    const error = externalError || internalError;
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;
    const { strength } = validatePassword(value);

    const baseInputClasses = [
      'w-full px-4 py-3 pr-12 border-2 rounded-xl bg-background-primary text-text-primary',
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

    const getStrengthColor = (strength: number) => {
      if (strength <= 2) return 'bg-error';
      if (strength <= 3) return 'bg-warning';
      if (strength <= 4) return 'bg-info';
      return 'bg-success';
    };

    const getStrengthText = (strength: number) => {
      if (strength <= 2) return 'Weak';
      if (strength <= 3) return 'Fair';
      if (strength <= 4) return 'Good';
      return 'Strong';
    };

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
            type={showPassword ? 'text' : 'password'}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            autoComplete="current-password"
            className={baseInputClasses}
          />

          {/* Password Toggle Button */}
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-text-tertiary hover:text-primary-500 hover:bg-primary-50 rounded-md p-1 transition-all duration-200"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>

          {/* Status Icons */}
          {hasError && (
            <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
              <AlertCircle size={18} className="text-error animate-pulse" />
            </div>
          )}
          {hasSuccess && (
            <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
              <CheckCircle size={18} className="text-success" />
            </div>
          )}
        </div>

        {/* Password Strength Indicator */}
        {showStrengthIndicator && value && (
          <div className="space-y-2 mt-3">
            <div className="flex items-center space-x-3">
              <div className="flex-1 bg-background-tertiary rounded-full h-2 overflow-hidden">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ease-out ${getStrengthColor(strength)}`}
                  style={{ width: `${(strength / 5) * 100}%` }}
                />
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-md ${
                strength <= 2 ? 'text-error bg-error/10' :
                strength <= 3 ? 'text-warning bg-warning/10' :
                strength <= 4 ? 'text-info bg-info/10' : 'text-success bg-success/10'
              }`}>
                {getStrengthText(strength)}
              </span>
            </div>
          </div>
        )}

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

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;