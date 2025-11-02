import React, { useState, useRef, forwardRef } from 'react';
import { Upload, File, X, AlertCircle, CheckCircle } from 'lucide-react';

export interface FileUploadInputProps {
  label?: string;
  name: string;
  value: File[];
  onChange: (files: File[]) => void;
  onBlur?: () => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  accept?: string;
  maxSize?: number; // in MB
  multiple?: boolean;
  maxFiles?: number;
  showPreview?: boolean;
}

const FileUploadInput = forwardRef<HTMLDivElement, FileUploadInputProps>(
  ({
    label,
    name,
    value = [],
    onChange,
    onBlur,
    required = false,
    disabled = false,
    error,
    success,
    helperText,
    className = '',
    id,
    accept = "*/*",
    maxSize = 10,
    multiple = false,
    maxFiles = 5,
    showPreview = true,
  }, ref) => {
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const validateFile = (file: File): string | null => {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        return `${file.name} is too large. Maximum size is ${maxSize}MB.`;
      }

      // Check file type
      if (accept !== "*/*") {
        const acceptedTypes = accept.split(',').map(type => type.trim().toLowerCase());
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
        const mimeType = file.type.toLowerCase();
        
        const isAccepted = acceptedTypes.some(type => 
          type === fileExtension || 
          type === mimeType ||
          (type.startsWith('.') && mimeType.includes(type.substring(1)))
        );
        
        if (!isAccepted) {
          return `${file.name} is not a supported file type.`;
        }
      }

      return null;
    };

    const handleFiles = (newFiles: FileList | File[]) => {
      const fileArray = Array.from(newFiles);
      const validFiles: File[] = [];
      const errors: string[] = [];

      fileArray.forEach(file => {
        const error = validateFile(file);
        if (error) {
          errors.push(error);
        } else {
          validFiles.push(file);
        }
      });

      if (errors.length > 0) {
        console.error('File upload errors:', errors);
      }

      const updatedFiles = multiple ? [...value, ...validFiles] : validFiles;
      
      // Limit number of files
      if (maxFiles && updatedFiles.length > maxFiles) {
        const limitedFiles = updatedFiles.slice(0, maxFiles);
        onChange(limitedFiles);
      } else {
        onChange(updatedFiles);
      }
    };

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
        handleFiles(e.dataTransfer.files);
      }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        handleFiles(e.target.files);
      }
    };

    const removeFile = (index: number) => {
      const updatedFiles = value.filter((_, i) => i !== index);
      onChange(updatedFiles);
    };

    const formatFileSize = (bytes: number) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileIcon = (file: File) => {
      const type = file.type.split('/')[0];
      switch (type) {
        case 'image':
          return '🖼️';
        case 'video':
          return '🎥';
        case 'audio':
          return '🎵';
        case 'application':
          if (file.type.includes('pdf')) return '📄';
          if (file.type.includes('word') || file.type.includes('document')) return '📝';
          if (file.type.includes('sheet') || file.type.includes('excel')) return '📊';
          return '📄';
        default:
          return '📁';
      }
    };

    return (
      <div ref={ref} className={`space-y-2 ${className}`}>
        {label && (
          <label className="block text-sm font-medium text-text-primary">
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </label>
        )}

        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors-fast ${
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
            accept={accept}
            multiple={multiple}
            onChange={handleFileInput}
            disabled={disabled}
            className="hidden"
          />

          <div className="flex flex-col items-center space-y-2">
            <Upload size={24} className="text-text-tertiary" />
            <div className="text-sm">
              <p className="text-text-primary font-medium">
                {dragActive ? 'Drop files here' : 'Click to upload or drag and drop'}
              </p>
              <p className="text-text-tertiary">
                {accept} (max {maxSize}MB{maxFiles ? `, up to ${maxFiles} files` : ''})
              </p>
            </div>
          </div>
        </div>

        {/* File List */}
        {value.length > 0 && showPreview && (
          <div className="space-y-2">
            {value.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-background-secondary rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{getFileIcon(file)}</span>
                  <div className="text-sm">
                    <span className="text-text-primary font-medium">{file.name}</span>
                    <span className="text-text-tertiary ml-2">{formatFileSize(file.size)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="p-1 text-text-tertiary hover:text-error transition-colors-fast"
                  disabled={disabled}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* File Count */}
        {value.length > 0 && (
          <div className="text-xs text-text-tertiary text-right">
            {value.length} file{value.length !== 1 ? 's' : ''} selected
          </div>
        )}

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

FileUploadInput.displayName = 'FileUploadInput';

export default FileUploadInput;
