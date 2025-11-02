import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">

      <Head>
        <title>iHub Management System</title>
        <meta name="description" content="iHub Management System" />
        <link rel="icon" href="/favicon.ico" />
        {/* Allow Google Sign-In iframe and scripts */}
        <meta httpEquiv="Permissions-Policy" content="identity-credentials-get=(self &quot;https://accounts.google.com&quot;)" />
      </Head>



      <body>
        <Main />
        <NextScript />
      </body>

      
    </Html>
  );
}
