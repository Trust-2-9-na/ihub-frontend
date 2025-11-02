import React from 'react';

interface FormProps {
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  className?: string;
  loading?: boolean;
}

export default function Form({
  children,
  onSubmit,
  className = '',
  loading = false
}: FormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loading && onSubmit) {
      onSubmit(e);
    }
  };

  return (
    <form 
      className={`space-y-6 ${className}`}
      onSubmit={handleSubmit}
    >
      {children}
    </form>
  );
}
