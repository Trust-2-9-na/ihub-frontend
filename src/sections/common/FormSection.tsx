import React from 'react';

import { Buttons } from '../../components/buttons/index';
interface FormSectionProps {
  title: string;
  description?: string;
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  loading?: boolean;
  error?: string | null;
  submitText?: string;
  cancelText?: string;
  showCancel?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormSection({
  title,
  description,
  onSubmit,
  onCancel,
  loading = false,
  error,
  submitText = "Save",
  cancelText = "Cancel",
  showCancel = true,
  children,
  className = ""
}: FormSectionProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries());
    onSubmit(data);
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 ${className}`}>
      <div className="relative max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl p-8 shadow-2xl border border-blue-100 mb-8">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full -translate-y-16 translate-x-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-200/20 to-pink-200/20 rounded-full translate-y-12 -translate-x-12"></div>
          
          <div className="relative">
            <div className="flex items-center space-x-4 mb-4">
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                  {title}
                </h1>
                {description && (
                  <p className="mt-2 text-lg text-gray-600 font-medium">
                    {description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="relative">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="p-8">
                {error && (
                  <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                    <strong className="font-bold">Error!</strong>
                    <span className="block sm:inline"> {error}</span>
                  </div>
                )}
                
                {children}
              </div>
              
              {/* Form Actions */}
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row gap-4 justify-end">
                {showCancel && onCancel && (
                  <Buttons type="button"
                    onClick={onCancel}
                    className="group inline-flex items-center justify-center px-6 py-3 border-2 border-gray-200 rounded-xl shadow-lg text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-gray-500/20 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1"
                  >
                    <svg className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    {cancelText}
                  </Buttons>
                )}
                
                <Buttons type="submit"
                  disabled={loading}
                  className="group inline-flex items-center justify-center px-8 py-3 border-2 border-transparent rounded-xl shadow-xl text-sm font-bold text-white bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-4 focus:ring-green-500/30 transition-all duration-300 hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100"
                >
                  {loading ? (
                    <>
                      <div className="mr-3 p-1 bg-white/20 rounded-lg">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      </div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <div className="mr-3 p-1 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors duration-300">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      {submitText}
                      <div className="ml-2 w-2 h-2 bg-white/60 rounded-full group-hover:bg-white/80 transition-colors duration-300"></div>
                    </>
                  )}
                </Buttons>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
