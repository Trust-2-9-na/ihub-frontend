import '../src/styles/globals.css';

import type { AppProps } from 'next/app';
import { AuthProvider } from "../src/context/AuthContext";
import IdleTimeoutProvider from "../src/components/IdleTimeoutProvider";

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
