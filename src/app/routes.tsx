import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { RequireAdmin } from './components/RequireAdmin';
import { Home } from './pages/Home';
import { Patrimonios } from './pages/Patrimonios';
import { PatrimonioDetalhes } from './pages/PatrimonioDetalhes';
import { BuscaAvancada } from './pages/BuscaAvancada';
import { Sobre } from './pages/Sobre';
import { Admin } from './pages/Admin';
import { Auth } from './pages/Auth';
import { MinhasContribuicoes } from './pages/MinhasContribuicoes';
import { NovaSugestao } from './pages/NovaSugestao';
import { EditarSugestao } from './pages/EditarSugestao';
import AdminDashboard from './pages/AdminDashboard';
import { NotFound } from './pages/NotFound';
import { AuthCallback } from './pages/AuthCallback';
import { RedefinirSenha } from './pages/RedefinirSenha';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'patrimonios', Component: Patrimonios },
      { path: 'patrimonios/:slug', Component: PatrimonioDetalhes },
      { path: 'busca-avancada', Component: BuscaAvancada },
      { path: 'sobre', Component: Sobre },
      { path: 'auth', Component: Auth },
      { path: 'redefinir-senha', Component: RedefinirSenha },
      { path: 'auth/callback', Component: AuthCallback },
      { path: 'minhas-contribuicoes', Component: MinhasContribuicoes },
      { path: 'nova-sugestao', Component: NovaSugestao },
      { path: 'editar-sugestao/:id', Component: EditarSugestao },
      {
        Component: RequireAdmin,
        children: [
          { path: 'admin', Component: Admin },
          { path: 'admin/dashboard', Component: AdminDashboard },
        ],
      },
      { path: '*', Component: NotFound },
    ],
  },
]);
