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
      'input-field',
      'input-wrapper-with-icon',
      hasError ? 'input-field-error' : '',
      hasSuccess ? 'input-field-success' : '',
      !hasError && !hasSuccess ? 'input-field-default' : '',
      className
    ].filter(Boolean).join(' ');

    const getStrengthColor = (strength: number) => {
      if (strength <= 2) return 'password-strength-bar-weak';
      if (strength <= 3) return 'password-strength-bar-fair';
      if (strength <= 4) return 'password-strength-bar-good';
      return 'password-strength-bar-strong';
    };

    const getStrengthText = (strength: number) => {
      if (strength <= 2) return 'Weak';
      if (strength <= 3) return 'Fair';
      if (strength <= 4) return 'Good';
      return 'Strong';
    };

    const getStrengthLabelClass = (strength: number) => {
      if (strength <= 2) return 'password-strength-label-weak';
      if (strength <= 3) return 'password-strength-label-fair';
      if (strength <= 4) return 'password-strength-label-good';
      return 'password-strength-label-strong';
    };

    return (
      <div className="input-container">
        {label && (
          <label 
            htmlFor={inputId} 
            className="input-label"
          >
            {label}
            {required && <span className="input-label-required">*</span>}
          </label>
        )}

        <div className="input-wrapper">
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
            className="input-action-button input-action-button-right"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} className="input-action-button-size" /> : <Eye size={18} className="input-action-button-size" />}
          </button>

          {/* Status Icons */}
          {hasError && (
            <div className="input-status-icon-with-controls">
              <AlertCircle size={18} className="input-status-icon-error input-status-icon-size" />
            </div>
          )}
          {hasSuccess && (
            <div className="input-status-icon-with-controls">
              <CheckCircle size={18} className="input-status-icon-success input-status-icon-size" />
            </div>
          )}
        </div>

        {/* Password Strength Indicator */}
        {showStrengthIndicator && value && (
          <div className="password-strength-container">
            <div className="password-strength-bar-container">
              <div className="password-strength-bar">
                <div
                  className={`password-strength-bar-fill ${getStrengthColor(strength)}`}
                  style={{ width: `${(strength / 5) * 100}%` }}
                />
              </div>
              <span className={`password-strength-label ${getStrengthLabelClass(strength)}`}>
                {getStrengthText(strength)}
              </span>
            </div>
          </div>
        )}

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="input-message-container">
            {error && (
              <div className="input-error-message">
                <AlertCircle size={16} className="input-error-icon" />
                <span className="input-error-text">{error}</span>
              </div>
            )}
            {success && !error && (
              <div className="input-success-message">
                <CheckCircle size={16} className="input-success-icon" />
                <span className="input-success-text">{success}</span>
              </div>
            )}
            {helperText && !error && !success && (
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

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;