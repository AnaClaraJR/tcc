import { Link, useLocation } from 'react-router';
import { Building2, Menu, X, LogIn, User, Shield, Plus } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Button } from './ui/button';
import { signOut } from '../lib/auth';
import { useNavigate } from 'react-router';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isAdmin: authIsAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAdmin = authIsAdmin || user?.email === 'anaclaralovely2@gmail.com';

  const navItems = [
    { label: 'Início', path: '/' },
    { label: 'Patrimônios', path: '/patrimonios' },
    { label: 'Pesquisa Avançada', path: '/busca-avancada' },
    { label: 'Sobre', path: '/sobre' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Erro ao sair:', error);
    }
  };

  return (
    <header className="bg-primary text-primary-foreground shadow-lg sticky top-0 z-50 backdrop-blur-sm bg-primary/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-90 transition-all duration-200 hover:scale-105"
          >
            <Building2 className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-semibold">Acervo Rondoniense</h1>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-4">
            <nav className="flex gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-md transition-all duration-200 ${
                    isActive(item.path)
                      ? 'bg-primary-foreground/20 font-medium shadow-sm'
                      : 'hover:bg-primary-foreground/10 hover:scale-105 active:scale-95'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {!user ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/auth')}
                className="ml-2"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Entrar
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <Avatar className="h-8 w-8 border-2 border-primary-foreground/20">
                      <AvatarImage src={profile?.avatar_url} />
                      <AvatarFallback className="bg-secondary text-secondary-foreground">
                        {profile?.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium">{profile?.name || 'Usuário'}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {isAdmin && (
                    <>
                      <DropdownMenuItem onClick={() => navigate('/admin/dashboard')}>
                        <Shield className="w-4 h-4 mr-2" />
                        Painel de Gestão
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}

                  <DropdownMenuItem onClick={() => navigate('/minhas-contribuicoes')}>
                    <User className="w-4 h-4 mr-2" />
                    Minhas Contribuições
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => navigate('/nova-sugestao')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Sugestão
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                    <LogIn className="w-4 h-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-primary-foreground/10 rounded-md transition-all duration-200 hover:scale-110 active:scale-95"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 border-t border-primary-foreground/20 pt-4 animate-in slide-in-from-top">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-md transition-all duration-200 mb-1 ${
                  isActive(item.path)
                    ? 'bg-primary-foreground/20 font-medium'
                    : 'hover:bg-primary-foreground/10 active:bg-primary-foreground/15'
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-4 pt-4 border-t border-primary-foreground/20">
              {!user ? (
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/auth');
                  }}
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Entrar
                </Button>
              ) : (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-md hover:bg-primary-foreground/10 mb-1"
                    >
                      <Shield className="w-4 h-4" />
                      Painel de Gestão
                    </Link>
                  )}
                  <Link
                    to="/minhas-contribuicoes"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-md hover:bg-primary-foreground/10 mb-1"
                  >
                    <User className="w-4 h-4" />
                    Minhas Contribuições
                  </Link>
                  <Link
                    to="/nova-sugestao"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-md hover:bg-primary-foreground/10 mb-1"
                  >
                    <Plus className="w-4 h-4" />
                    Nova Sugestão
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleSignOut();
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-md hover:bg-primary-foreground/10 text-destructive w-full text-left mt-2 pt-4 border-t border-primary-foreground/20"
                  >
                    <LogIn className="w-4 h-4" />
                    Sair
                  </button>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
