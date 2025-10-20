import '../styles/globals.css';
import '../styles/pages/signup-pages.css';
import '../styles/components/feedback.css';
import '../styles/components/input-components.css';

import type { AppProps } from 'next/app';
import { AuthProvider } from "../context/AuthContext";
import { FeedbackProvider } from "../context/FeedbackContext";
import IdleTimeoutProvider from "../components/IdleTimeoutProvider";

function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <FeedbackProvider position="top-right" maxItems={5}>
        <IdleTimeoutProvider>
          <Component {...pageProps} />
        </IdleTimeoutProvider>
      </FeedbackProvider>
    </AuthProvider>
  );
}

export default App;
