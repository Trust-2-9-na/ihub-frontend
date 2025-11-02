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
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string}>
      <AuthProvider>
        <FeedbackProvider position="top-right" maxItems={5}>
          <IdleTimeoutProvider>
            <Head>
              <meta name="viewport" content="width=device-width, initial-scale=1" />
            </Head>
            <Component {...pageProps} />
          </IdleTimeoutProvider>
        </FeedbackProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
