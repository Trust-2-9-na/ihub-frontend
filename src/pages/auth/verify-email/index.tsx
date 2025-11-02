import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import Spinner from '../../../components/spinners/Spinners';
import { Mail, CheckCircle, AlertCircle, Clock, ArrowLeft, RefreshCw } from "lucide-react";

export default function EmailVerification() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    // Get email from URL params or localStorage
    const urlEmail = router.query.email as string;
    const storedEmail = localStorage.getItem('signup_email');
    setEmail(urlEmail || storedEmail || '');

    // Get token from URL params
    const urlToken = router.query.token as string;
    if (urlToken) {
      setToken(urlToken);
    }

    // Start countdown for resend button
    setCountdown(60);
  }, [router.query.email, router.query.token]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleResendVerification = async () => {
    if (!email) {
      setError("Email address not found. Please sign up again.");
      return;
    }

    setResendLoading(true);
    setError("");
    setMessage("");

    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setMessage("Verification email sent successfully!");
        setCountdown(60); // Reset countdown
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Failed to send verification email");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!token) {
      setError("Verification token not found. Please check your email verification link.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      // Send token to backend for verification via Next.js API route
      const response = await fetch(`/api/verify-email?token=${encodeURIComponent(token)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Verification response:', data);
        
        // Check if verification was successful based on the response structure
        if (data.status === "Email verified successfully" || data.success || data.verified) {
          setMessage("Email verified successfully! Redirecting to login...");
          localStorage.removeItem('signup_email');
          setTimeout(() => {
            router.push("/auth/login");
          }, 2000);
        } else {
          setError("Email not yet verified. Please check your inbox and click the verification link.");
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || errorData.status || "Failed to verify email. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToSignup = () => {
    localStorage.removeItem('signup_email');
    router.push("/auth/signup");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-secondary via-primary-50 to-primary-100">
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {/* Header */}
        <div className="w-full max-w-2xl text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#0C1E74] to-[#0C1E74] bg-clip-text text-transparent mb-4">
            Email Verification Required
          </h1>
          <p className="text-lg text-text-secondary">
            We need to verify your email address to complete your account setup
          </p>
        </div>

        {/* Verification Card */}
        <div className="w-full max-w-2xl">
          <div className="bg-background-primary rounded-2xl shadow-2xl border border-border-primary overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-br from-[#0C1E74] to-[#0C1E74] p-8 text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="relative z-10 text-center">
                <div className="flex items-center justify-center mb-6">
                  <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                    <Mail size={32} className="text-white" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold mb-2">Check Your Email</h2>
                <p className="text-white/90 text-lg">
                  We've sent a verification link to
                </p>
                <p className="text-white font-semibold text-lg mt-2 break-all">
                  {email}
                </p>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
              <div className="absolute -bottom-2 -left-2 w-16 h-16 bg-white/5 rounded-full"></div>
            </div>

            {/* Card Content */}
            <div className="p-8">
              {/* Status Messages */}
              {message && (
                <div className="mb-6 p-4 bg-success-light border border-success rounded-xl flex items-start space-x-3 animate-in">
                  <CheckCircle className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-success font-medium">{message}</p>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 bg-error-light border border-error rounded-xl flex items-start space-x-3 error-shake">
                  <AlertCircle className="w-5 h-5 text-error mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-error font-medium">{error}</p>
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary mb-2">Next Steps:</h3>
                    <ol className="text-sm text-text-secondary space-y-1">
                      <li>1. Check your email inbox for a message from iHub</li>
                      <li>2. Click the verification link in the email</li>
                      <li>3. Return here and click "I've Verified My Email"</li>
                    </ol>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4">
                <Buttons
                  type="button"
                  variant="contained"
                  color="primary"
                  size="medium"
                  fullWidth
                  onClick={handleCheckVerification}
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <Spinner size={20} color="white" />
                      <span>Checking verification...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <CheckCircle className="w-5 h-5" />
                      <span>I've Verified My Email</span>
                    </div>
                  )}
                </Buttons>

                <Buttons 
                  type="button"
                  variant="contained"
                  color="primary"
                  size="medium"
                  fullWidth
                  onClick={handleResendVerification}
                  disabled={resendLoading || countdown > 0}
                >
                  {resendLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <Spinner size={16} color="currentColor" />
                      <span>Sending...</span>
                    </div>
                  ) : countdown > 0 ? (
                    <div className="flex items-center justify-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>Resend in {countdown}s</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <RefreshCw className="w-4 h-4" />
                      <span>Resend Verification Email</span>
                    </div>
                  )}
                </Buttons>

                {/* Help Text */}
                <div className="text-center py-4">
                  <p className="text-sm text-text-secondary mb-4">
                    Didn't receive the email? Check your spam folder or try resending.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Buttons 
                      variant="contained" 
                      color="primary" 
                      size="medium"
                      onClick={() => router.push("/auth/login")}
                    >
                      Already verified? Login here
                    </Buttons>
                    
                    <Buttons 
                      variant="contained" 
                      color="primary" 
                      size="medium"
                      onClick={handleBackToSignup}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Sign Up</span>
                    </Buttons>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
