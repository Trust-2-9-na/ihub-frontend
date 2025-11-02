import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Phone, AlertCircle, ChevronDown } from 'lucide-react';
import { COUNTRY_CODES } from '../../data-providers/countryCodes';
import Buttons from '../buttons/Buttons';
import styles from '../../styles/components/phone-input.module.css';

export interface PhoneInputProps {
  label?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
  countryCode?: string;
  showCountryCode?: boolean;
  validateOnBlur?: boolean;
  validateOnChange?: boolean;
  allowCountrySelection?: boolean;
}

// Country codes imported from data provider
const PhoneInput: React.FC<PhoneInputProps> = ({
  label,
  name,
  value,
  onChange,
  placeholder = "Enter phone number",
  required = false,
  disabled = false,
  error,
  helperText,
  className = "",
  countryCode = "+1",
  showCountryCode = true,
  validateOnBlur = true,
  validateOnChange = false,
  allowCountrySelection = false,
}) => {
  const [validationError, setValidationError] = useState<string>("");
  const [isFocused, setIsFocused] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(() =>
    COUNTRY_CODES.find(country => country.code === countryCode) || COUNTRY_CODES[0]
  );
  const dropdownRef = useRef<HTMLDivElement>(null);




  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);











  const validatePhoneNumber = useCallback((phone: string): string => {
    if (!phone.trim()) {
      return required ? "Phone number is required" : "";
    }

    // Use the selected country's pattern for validation
    if (selectedCountry && selectedCountry.pattern) {
      // Test the formatted phone number (without country code) against the country's pattern
      // The pattern expects the full number including country code
      const fullPhoneNumber = `${selectedCountry.code} ${phone}`;
      
      if (!selectedCountry.pattern.test(fullPhoneNumber)) {
        return `Please enter a valid ${selectedCountry.country} phone number`;
      }
    } else {
      // Fallback validation for countries without specific patterns
      const digitsOnly = phone.replace(/[^\d]/g, '');
      
      // Check minimum length (at least 7 digits for most countries)
      if (digitsOnly.length < 7) {
        return "Phone number must be at least 7 digits";
      }
      
      // Check maximum length (15 digits is international standard)
      if (digitsOnly.length > 15) {
        return "Phone number cannot exceed 15 digits";
      }
    }

    return "";
  }, [required, selectedCountry]);






  const handleCountryChange = useCallback((country: typeof COUNTRY_CODES[0]) => {
    setSelectedCountry(country);
    setIsDropdownOpen(false);

    // Clear the current value when country changes
    onChange('');
  }, [onChange]);




  const handleChange = useCallback((newValue: string) => {
    // Remove all non-digit characters
    const digitsOnly = newValue.replace(/[^\d]/g, '');

    // Format the phone number based on selected country
    let formattedValue = '';

    if (selectedCountry.code === '+1') {
      // US format: (XXX) XXX-XXXX
      if (digitsOnly.length === 0) {
        formattedValue = '';
      } else if (digitsOnly.length <= 3) {
        formattedValue = `(${digitsOnly}`;
      } else if (digitsOnly.length <= 6) {
        formattedValue = `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`;
      } else if (digitsOnly.length <= 10) {
        formattedValue = `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
      } else {
        // Truncate to 10 digits for US format
        const truncated = digitsOnly.slice(0, 10);
        formattedValue = `(${truncated.slice(0, 3)}) ${truncated.slice(3, 6)}-${truncated.slice(6)}`;
      }
    } else {
      // For other countries, format with spaces
      const maxLength = selectedCountry.code === '+86' ? 11 : 10; // China has 11 digits
      const truncated = digitsOnly.slice(0, maxLength);

      if (truncated.length <= 3) {
        formattedValue = truncated;
      } else if (truncated.length <= 6) {
        formattedValue = `${truncated.slice(0, 3)} ${truncated.slice(3)}`;
      } else {
        formattedValue = `${truncated.slice(0, 3)} ${truncated.slice(3, 6)} ${truncated.slice(6)}`;
      }
    }

    onChange(formattedValue);

    // Validate on change if enabled
    if (validateOnChange) {
      const error = validatePhoneNumber(formattedValue);
      setValidationError(error);
    }
  }, [onChange, validatePhoneNumber, validateOnChange, selectedCountry]);




  const handleBlur = useCallback(() => {
    setIsFocused(false);

    if (validateOnBlur) {
      const error = validatePhoneNumber(value);
      setValidationError(error);
    }
  }, [value, validatePhoneNumber, validateOnBlur]);





  const handleFocus = useCallback(() => {
    setIsFocused(true);
    setValidationError("");
  }, []);




  const displayError = error || validationError;
  const hasError = Boolean(displayError);
  const inputId = name || 'phone-input';




  return (
    <div className={`${styles.container} ${className}`}>
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
          {required && <span className="input-label-required">*</span>}
        </label>
      )}

      <div className={styles.container}>
        <input
          id={inputId}
          type="tel"
          name={name}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          autoComplete="tel"
          className={`
            ${styles.field}
            ${hasError ? styles.fieldError : ''}
            ${showCountryCode ? (allowCountrySelection ? styles.fieldWithSelector : styles.fieldWithStatic) : styles.fieldNoCountry}
          `}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        />

        {showCountryCode && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10">
            {allowCountrySelection ? (
              <div className="relative" ref={dropdownRef}>
                <Buttons
                  type="button"
                  variant="text"
                  color="default"
                  size="small"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  disabled={disabled}
                  className={`px-3 py-2 h-auto pointer-events-auto ${styles.countrySelectorButton}`}
                >
                  <span className={styles.countryFlag}>{selectedCountry.flag}</span>
                  <span className={styles.countryCode}>{selectedCountry.code}</span>
                  <ChevronDown
                    size={12}
                    className={`${styles.countryChevron} ${isDropdownOpen ? styles.countryChevronOpen : ''}`}
                    aria-hidden="true"
                  />
                </Buttons>

                {isDropdownOpen && (
                  <div className={styles.countryDropdown}>
                    {COUNTRY_CODES.map((country) => (
                      <Buttons
                        key={country.code}
                        type="button"
                        variant="text"
                        color="default"
                        size="small"
                        onClick={() => handleCountryChange(country)}
                        className={`w-full justify-start px-3 py-2 h-auto ${styles.countrySelectorButton}`}
                      >
                        <span className={styles.countryOptionFlag}>{country.flag}</span>
                        <span className={styles.countryOptionCode}>{country.code}</span>
                        <span className={styles.countryOptionName}>{country.country}</span>
                      </Buttons>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className={styles.countryStatic}>
                <span className={styles.countryFlag}>{selectedCountry.flag}</span>
                <span className={styles.countryCode}>{selectedCountry.code}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {hasError && (
        <div className={styles.error} id={`${inputId}-error`}>
          <AlertCircle size={16} className={styles.errorIcon} aria-hidden="true" />
          <span>{displayError}</span>
        </div>
      )}

      {helperText && !hasError && (
        <div className={styles.helper} id={`${inputId}-helper`}>
          {helperText}
        </div>
      )}
    </div>
  );
  
};

export default PhoneInput;
