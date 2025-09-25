import '../styles/globals.css';

import type { AppProps } from 'next/app';
import { AuthProvider } from "../context/AuthContext";
import IdleTimeoutProvider from "../components/IdleTimeoutProvider";

function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <IdleTimeoutProvider>
        <Component {...pageProps} />
      </IdleTimeoutProvider>
    </AuthProvider>
  );
}

export default App;
