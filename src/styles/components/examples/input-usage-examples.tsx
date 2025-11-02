/**
 * Input Components Usage Examples
 * Demonstrates how to use the unified CSS classes in input components
 */

import React from 'react';
import { AlertCircle, CheckCircle, Eye, EyeOff, Phone, Plus, Minus, ChevronDown } from 'lucide-react';

// Example: BaseInput component using unified styles
export const BaseInputExample = () => {
  return (
    <div className="input-container">
      <label className="input-label">
        Field Label
        <span className="input-label-required">*</span>
      </label>
      <div className="input-wrapper">
        <input 
          className="input-field input-field-default" 
          placeholder="Enter value..."
        />
        <div className="input-status-icon">
          <AlertCircle className="input-status-icon-size input-status-icon-error" />
        </div>
      </div>
      <div className="input-message-container">
        <div className="input-error-message">
          <AlertCircle className="input-error-icon" />
          <span className="input-error-text">This field is required</span>
        </div>
      </div>
    </div>
  );
};

// Example: PhoneInput component using unified styles
export const PhoneInputExample = () => {
  return (
    <div className="input-container">
      <label className="input-label">
        Phone Number
        <span className="input-label-required">*</span>
      </label>
      <div className="input-wrapper input-wrapper-with-icon">
        <div className="phone-input-country-code">
          <span className="phone-input-country-display">+1</span>
        </div>
        <input 
          className="input-field input-field-default" 
          placeholder="(555) 123-4567"
        />
        <div className="phone-input-icon">
          <Phone className="phone-input-icon-size phone-input-icon-default" />
        </div>
      </div>
      <div className="input-message-container">
        <div className="input-helper-text">
          Enter your phone number with country code
        </div>
      </div>
    </div>
  );
};

// Example: NumberInput component using unified styles
export const NumberInputExample = () => {
  return (
    <div className="input-container">
      <label className="input-label">
        Quantity
        <span className="input-label-required">*</span>
      </label>
      <div className="input-wrapper input-wrapper-with-controls">
        <input 
          className="input-field input-field-default" 
          type="number"
          value="1"
        />
        <div className="number-input-controls">
          <button className="number-input-control-button number-input-control-md">
            <Plus className="w-4 h-4" />
          </button>
          <button className="number-input-control-button number-input-control-md">
            <Minus className="w-4 h-4" />
          </button>
        </div>
        <div className="input-status-icon input-status-icon-with-controls">
          <CheckCircle className="input-status-icon-size input-status-icon-success" />
        </div>
      </div>
      <div className="input-message-container">
        <div className="input-success-message">
          <CheckCircle className="input-success-icon" />
          <span className="input-success-text">Valid quantity</span>
        </div>
      </div>
    </div>
  );
};

// Example: TextAreaInput component using unified styles
export const TextAreaInputExample = () => {
  return (
    <div className="input-container">
      <label className="input-label">
        Description
        <span className="input-label-required">*</span>
      </label>
      <div className="input-wrapper">
        <textarea 
          className="input-field input-field-default textarea-input" 
          rows={4}
          placeholder="Enter description..."
        />
        <div className="input-status-icon">
          <AlertCircle className="input-status-icon-size input-status-icon-error" />
        </div>
      </div>
      <div className="textarea-character-count">
        <span className="textarea-character-count-label">Characters</span>
        <span className="textarea-character-count-value textarea-character-count-warning">
          450/500
        </span>
      </div>
      <div className="input-message-container">
        <div className="input-error-message">
          <AlertCircle className="input-error-icon" />
          <span className="input-error-text">Description is too long</span>
        </div>
      </div>
    </div>
  );
};

// Example: PasswordInput component using unified styles
export const PasswordInputExample = () => {
  return (
    <div className="input-container">
      <label className="input-label">
        Password
        <span className="input-label-required">*</span>
      </label>
      <div className="input-wrapper input-wrapper-with-icon">
        <input 
          className="input-field input-field-default" 
          type="password"
          placeholder="Enter password..."
        />
        <button className="password-input-toggle">
          <Eye className="password-input-toggle-size" />
        </button>
        <div className="input-status-icon">
          <CheckCircle className="input-status-icon-size input-status-icon-success" />
        </div>
      </div>
      <div className="password-strength-container">
        <div className="password-strength-bar-container">
          <div className="password-strength-bar">
            <div className="password-strength-bar-fill password-strength-bar-strong" 
                 style={{ width: '100%' }} />
          </div>
          <span className="password-strength-label password-strength-label-strong">
            Strong
          </span>
        </div>
      </div>
      <div className="input-message-container">
        <div className="input-success-message">
          <CheckCircle className="input-success-icon" />
          <span className="input-success-text">Password meets all requirements</span>
        </div>
      </div>
    </div>
  );
};

// Example: SelectInput component using unified styles
export const SelectInputExample = () => {
  return (
    <div className="input-container">
      <label className="input-label">
        Country
        <span className="input-label-required">*</span>
      </label>
      <div className="input-wrapper input-wrapper-with-icon">
        <select className="input-field input-field-default">
          <option value="">Select a country</option>
          <option value="us">United States</option>
          <option value="ca">Canada</option>
          <option value="uk">United Kingdom</option>
        </select>
        <div className="select-input-arrow">
          <ChevronDown className="select-input-arrow-icon select-input-arrow-size" />
        </div>
        <button className="select-input-clear">
          <svg className="select-input-clear-size" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        <div className="input-status-icon">
          <AlertCircle className="input-status-icon-size input-status-icon-error" />
        </div>
      </div>
      <div className="input-message-container">
        <div className="input-error-message">
          <AlertCircle className="input-error-icon" />
          <span className="input-error-text">Please select a country</span>
        </div>
      </div>
    </div>
  );
};

// Example: Input Group using unified styles
export const InputGroupExample = () => {
  return (
    <div className="input-group">
      <div className="input-row">
        <div className="input-row-item">
          <div className="input-container">
            <label className="input-label">First Name</label>
            <div className="input-wrapper">
              <input className="input-field input-field-default" placeholder="First name" />
            </div>
          </div>
        </div>
        <div className="input-row-item">
          <div className="input-container">
            <label className="input-label">Last Name</label>
            <div className="input-wrapper">
              <input className="input-field input-field-default" placeholder="Last name" />
            </div>
          </div>
        </div>
      </div>
      
      <div className="input-container">
        <label className="input-label">Email Address</label>
        <div className="input-wrapper input-wrapper-with-icon">
          <div className="input-prefix">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
            </svg>
          </div>
          <input 
            className="input-field input-field-default input-with-prefix" 
            placeholder="email@example.com" 
          />
        </div>
      </div>
    </div>
  );
};

export default {
  BaseInputExample,
  PhoneInputExample,
  NumberInputExample,
  TextAreaInputExample,
  PasswordInputExample,
  SelectInputExample,
  InputGroupExample,
};
