import { ClientOnly } from './client';

// Captura todas as rotas e entrega para o React Router no cliente.
export default function Page() {
  return <ClientOnly />;
}
