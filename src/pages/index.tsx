import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from "../lib/utils/dashboard";




export default function HomePage() {



  const router = useRouter();
  const { user } = useAuth();




  useEffect(() => {
    if (typeof window !== 'undefined') {
      // If user is already logged in, redirect to their dashboard
      if (user) {
        const dashboardPath = getDashboardPath(user.role, user.adminType);
        window.location.href = dashboardPath;
      } else {
        // If not logged in, redirect to login page
        window.location.href = '/auth/login';
      }
    }
  }, [user]);





  // Show loading state while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 text-lg">
          {user ? 'Redirecting to your dashboard...' : 'Redirecting to login...'}
        </p>
      </div>
    </div>
  );



}
