import React, { useState, useRef } from "react";
import { Upload, File, X, CheckCircle } from "lucide-react";
import { Buttons } from '../buttons/index';


interface FileUploadProps {
  label: string;
  accept?: string;
  maxSize?: number; // in MB
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  error?: string;
  required?: boolean;
}

export default function FileUpload({
  label,
  accept = ".pdf,.doc,.docx",
  maxSize = 10,
  multiple = false,
  onFilesChange,
  error,
  required = false
}: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    const validFiles: File[] = [];
    const errors: string[] = [];

    fileArray.forEach(file => {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        errors.push(`${file.name} is too large. Maximum size is ${maxSize}MB.`);
        return;
      }

      // Check file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      const acceptedTypes = accept.split(',').map(type => type.trim().toLowerCase());
      
      if (!acceptedTypes.includes(fileExtension)) {
        errors.push(`${file.name} is not a supported file type.`);
        return;
      }

      validFiles.push(file);
    });

    if (errors.length > 0) {
      // You might want to show these errors to the user
      console.error('File upload errors:', errors);
    }

    const updatedFiles = multiple ? [...files, ...validFiles] : validFiles;
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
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
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-text-primary">
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </label>
      
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors-fast ${
          dragActive 
            ? 'border-primary-500 bg-primary-50' 
            : error 
              ? 'border-error bg-error/5' 
              : 'border-border-primary hover:border-primary-300 hover:bg-background-secondary'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          className="hidden"
        />
        
        <div className="flex flex-col items-center space-y-2">
          <Upload size={24} className="text-text-tertiary" />
          <div className="text-sm">
            <p className="text-text-primary font-medium">
              {dragActive ? 'Drop files here' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-text-tertiary">
              {accept} (max {maxSize}MB)
            </p>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-background-secondary rounded-lg">
              <div className="flex items-center space-x-3">
                <File size={16} className="text-text-tertiary" />
                <div className="text-sm">
                  <span className="text-text-primary font-medium">{file.name}</span>
                  <span className="text-text-tertiary ml-2">{formatFileSize(file.size)}</span>
                </div>
              </div>
              <Buttons
                type="button"
                variant="text"
                color="error"
                size="small"
                onClick={() => removeFile(index)}
                className="!p-1 !min-h-auto"
              >
                <X size={16} />
              </Buttons>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-2 text-error text-sm">
          <X size={16} />
          {error}
        </div>
      )}
    </div>
  );
}
