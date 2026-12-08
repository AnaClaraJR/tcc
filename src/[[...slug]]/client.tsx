'use client';

import dynamic from 'next/dynamic';

// O app usa React Router (createBrowserRouter), AuthContext e Supabase no
// navegador, então ele é carregado apenas no cliente (sem SSR).
const App = dynamic(() => import('../App'), { ssr: false });

export function ClientOnly() {
  return <App />;
}
