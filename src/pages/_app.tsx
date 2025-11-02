import '../styles/globals.css';
import '../styles/pages/signup-pages.css';
import '../styles/components/feedback.css';
import '../styles/components/input-components.css';

import type { AppProps } from 'next/app';
import Head from 'next/head';
import { AuthProvider } from "../context/AuthContext";
import { FeedbackProvider } from "../context/FeedbackContext";
import IdleTimeoutProvider from "../components/IdleTimeoutProvider";
import { GoogleOAuthProvider } from "@react-oauth/google";

function App({ Component, pageProps }: AppProps) {
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  
  // Warn if Google Client ID is not configured
  if (typeof window !== 'undefined' && !googleClientId) {
    console.warn('⚠️ NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured. Google Sign-In will not work.');
  }

  return (
    <GoogleOAuthProvider 
      clientId={googleClientId || ''}
      onScriptLoadError={(error) => {
        const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
        console.error('❌ Failed to load Google Sign-In script.');
        console.error('Current origin:', currentOrigin);
        console.error('Client ID:', googleClientId ? googleClientId.substring(0, 30) + '...' : 'Not configured');
        console.error('');
        console.error('This error (often 403 Forbidden) is usually caused by:');
        console.error('  1. ❗ Client ID not authorized for current origin');
        console.error('     → Go to Google Cloud Console > APIs & Services > Credentials');
        console.error('     → Edit your OAuth 2.0 Client ID');
        console.error('     → Add "' + currentOrigin + '" to "Authorized JavaScript origins"');
        console.error('  2. Third-party cookies being blocked (Chrome/Edge)');
        console.error('  3. Browser privacy settings');
        console.error('  4. Network/ad-blocking extensions');
        if (error) {
          console.error('Error details:', error);
        }
      }}
      onScriptLoadSuccess={() => {
        console.log('✅ Google Sign-In script loaded successfully');
      }}
    >
      <AuthProvider>
        <FeedbackProvider position="top-right" maxItems={5}>
          <IdleTimeoutProvider>
            <Head>
              <meta name="viewport" content="width=device-width, initial-scale=1" />
              {/* Help browsers allow Google Sign-In */}
              <meta httpEquiv="Permissions-Policy" content="identity-credentials-get=(self &quot;https://accounts.google.com&quot;)" />
            </Head>
            <Component {...pageProps} />
          </IdleTimeoutProvider>
        </FeedbackProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
