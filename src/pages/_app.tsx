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
      onScriptLoadError={() => {
        console.error('❌ Failed to load Google Sign-In script. This is often due to:');
        console.error('  1. Third-party cookies being blocked');
        console.error('  2. Browser privacy settings');
        console.error('  3. Network/ad-blocking extensions');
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
