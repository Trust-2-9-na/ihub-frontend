import React, { useState, useRef, forwardRef } from 'react';
import { Upload, Camera, X, AlertCircle, CheckCircle, User } from 'lucide-react';
import { Buttons } from '../buttons';

export interface AvatarUploadInputProps {
  label?: string;
  name: string;
  value?: string | File | null; // Can be URL string or File object
  onChange: (file: File | null) => void;
  onBlur?: () => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  maxSize?: number; // in MB
  size?: 'sm' | 'md' | 'lg' | 'xl'; // Avatar size
}

const AvatarUploadInput = forwardRef<HTMLDivElement, AvatarUploadInputProps>(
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
    maxSize = 5, // Default 5MB for avatars
    size = 'lg',
  }, ref) => {
    const [dragActive, setDragActive] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Size configurations
    const sizeConfig = {
      sm: { container: 'w-16 h-16', icon: 16, text: 'text-xs' },
      md: { container: 'w-20 h-20', icon: 20, text: 'text-sm' },
      lg: { container: 'w-24 h-24', icon: 24, text: 'text-base' },
      xl: { container: 'w-32 h-32', icon: 32, text: 'text-lg' },
    };

    const config = sizeConfig[size];

    // Validate file
    const validateFile = (file: File): string | null => {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        return `File is too large. Maximum size is ${maxSize}MB.`;
      }

      // Check file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        return 'Please upload a valid image file (JPEG, PNG, GIF, or WebP).';
      }

      return null;
    };

    // Handle file selection
    const handleFileSelect = (file: File) => {
      const error = validateFile(file);
      if (error) {
        console.error('File validation error:', error);
        return;
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
      onChange(file);
    };

    // Handle drag events
    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        handleFileSelect(e.target.files[0]);
      }
    };

    const removeAvatar = () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
      setPreview(null);
      onChange(null);
    };

    // Get current avatar source
    const getAvatarSrc = (): string | null => {
      if (preview) return preview;
      if (typeof value === 'string' && value) return value;
      return null;
    };

    const avatarSrc = getAvatarSrc();
    const hasError = !!error;
    const hasSuccess = !!success;

    return (
      <div ref={ref} className={`space-y-3 ${className}`}>
        {label && (
          <label className="block text-sm font-medium text-text-primary">
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </label>
        )}

        <div className="flex flex-col items-center space-y-3">
          {/* Avatar Display */}
          <div className={`${config.container} rounded-full overflow-hidden border-2 ${
            dragActive 
              ? 'border-primary-500' 
              : hasError
                ? 'border-error' 
                : hasSuccess
                  ? 'border-success'
                  : 'border-border-primary'
          } ${disabled ? 'opacity-50' : ''}`}>
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Profile avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <User size={config.icon} className="text-white" />
              </div>
            )}
          </div>

          {/* Upload Controls */}
          <div className="flex flex-col items-center space-y-2">
            <div
              className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors-fast ${
                dragActive 
                  ? 'border-primary-500 bg-primary-50' 
                  : hasError
                    ? 'border-error bg-error/5' 
                    : hasSuccess
                      ? 'border-success bg-success/5'
                      : 'border-border-primary hover:border-primary-300 hover:bg-background-secondary'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => !disabled && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleFileInput}
                disabled={disabled}
                className="hidden"
                id={id}
                name={name}
                onBlur={onBlur}
              />

              <div className="flex flex-col items-center space-y-1">
                <Camera size={20} className="text-text-tertiary" />
                <div className={config.text}>
                  <p className="text-text-primary font-medium">
                    {dragActive ? 'Drop image here' : 'Upload photo'}
                  </p>
                  <p className="text-text-tertiary">
                    PNG, JPG, GIF up to {maxSize}MB
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Buttons
                type="button"
                onClick={() => !disabled && fileInputRef.current?.click()}
                disabled={disabled}
                variant="outlined"
                color="default"
                size="small"
              >
                <Upload size={14} />
                Choose File
              </Buttons>
              
              {avatarSrc && (
                <Buttons
                  type="button"
                  onClick={removeAvatar}
                  disabled={disabled}
                  variant="outlined"
                  color="error"
                  size="small"
                >
                  <X size={14} />
                  Remove
                </Buttons>
              )}
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="flex items-center gap-2 text-error">
            <AlertCircle size={16} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 text-success">
            <CheckCircle size={16} />
            <span className="text-sm">{success}</span>
          </div>
        )}

        {helperText && !error && !success && (
          <p className="text-sm text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  }
);

AvatarUploadInput.displayName = 'AvatarUploadInput';

export default AvatarUploadInput;
