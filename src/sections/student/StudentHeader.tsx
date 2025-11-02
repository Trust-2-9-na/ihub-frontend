import React from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function StudentHeader() {
  const { user } = useAuth();
  
  console.log('🎓 StudentHeader - User data:', user);
  console.log('🎓 StudentHeader - Username:', user?.username);

  return (
    <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="px-8 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Welcome back, {user?.username || 'Student'}!
              </h1>
              <p className="mt-0 text-base text-gray-600 font-medium">
                Manage your projects and applications from your dashboard
              </p>
            </div>
          </div>
          <div className="flex space-x-4">
            <Link
              href="/dashboard/student/application"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-xl"
            >
              <FileText size={20} className="mr-2" />
              New Application
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
