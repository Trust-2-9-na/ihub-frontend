import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import Spinner from '../../../components/spinners/Spinners';
import { colors } from '../../../styles/components/theme/colors';

export default function EmailVerification() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    // Get email from URL params or localStorage
    const urlEmail = router.query.email as string;
    const storedEmail = localStorage.getItem('signup_email');
    setEmail(urlEmail || storedEmail || '');

    // Start countdown for resend button
    setCountdown(60);
  }, [router.query.email]);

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
      const response = await fetch('/api/auth/resend-verification', {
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
    if (!email) {
      setError("Email address not found. Please sign up again.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/auth/check-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.verified) {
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
        setError(errorData.message || "Failed to check verification status");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToSignup = () => {
    localStorage.removeItem('signup_email');
    router.push("/auth/signup");
  };

  return (
    <div className="signup-page signup-page--verification">
      <Navbar />

      <div className="signup-container">
        <div className="signup-form-wrapper">
          {/* Header */}
          <div className="signup-header">
            <h1 className="signup-title">Innovation Hub</h1>
            <p className="signup-subtitle">Email Verification Required</p>
          </div>

          {/* Verification Card */}
          <div className="signup-card">
            <div className="signup-card-header">
              <div className="verification-icon">
                <svg className="w-16 h-16 mx-auto text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="signup-form-title">Check Your Email</h2>
              <p className="signup-form-description">
                We've sent a verification link to <strong>{email}</strong>
              </p>
              <p className="text-sm text-text-secondary mt-2">
                Please check your inbox and click the verification link to activate your account.
              </p>
            </div>

            <div className="signup-form">
              {/* Status Messages */}
              {message && (
                <div className="signup-success">
                  <svg className="signup-success-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="signup-success-text">{message}</span>
                </div>
              )}

              {error && (
                <div className="signup-error">
                  <svg className="signup-error-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="signup-error-text">{error}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="signup-button-section">
                <Buttons 
                  type="button"
                  className="signup-submit-button signup-submit-button--verification"
                  onClick={handleCheckVerification}
                  disabled={loading}
                >
                  {loading ? (
                    <div className="signup-loading-content">
                      <Spinner size={20} color="white" />
                      <span>Checking verification...</span>
                    </div>
                  ) : (
                    "I've Verified My Email"
                  )}
                </Buttons>

                <Buttons 
                  type="button"
                  className="signup-resend-button"
                  onClick={handleResendVerification}
                  disabled={resendLoading || countdown > 0}
                >
                  {resendLoading ? (
                    <div className="signup-loading-content">
                      <Spinner size={16} color="currentColor" />
                      <span>Sending...</span>
                    </div>
                  ) : countdown > 0 ? (
                    `Resend in ${countdown}s`
                  ) : (
                    "Resend Verification Email"
                  )}
                </Buttons>

                <div className="signup-login-link signup-login-link--verification">
                  <a href="/auth/login">
                    Already verified? Login here
                  </a>
                </div>

                <div className="verification-help">
                  <p className="text-sm text-text-secondary text-center">
                    Didn't receive the email? Check your spam folder or try resending.
                  </p>
                </div>

                <div className="signup-back-link">
                  <button 
                    onClick={handleBackToSignup}
                    className="text-text-tertiary hover:text-text-primary text-sm transition-colors duration-200"
                  >
                    ← Back to Sign Up
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
