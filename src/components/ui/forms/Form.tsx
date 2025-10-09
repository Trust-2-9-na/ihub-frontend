import React from 'react';
import styles from './Form.module.css';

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
      className={`${styles.form} ${className}`}
      onSubmit={handleSubmit}
    >
      {children}
    </form>
  );
}
