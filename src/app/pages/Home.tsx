/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, Loader2, Search } from 'lucide-react';
import { supabase } from '@/app/lib/supabase';
import { Patrimonio } from '../types/patrimonio';
import { PatrimonioCard } from '../components/PatrimonioCard';
import { Button } from '../components/ui/button';

export function Home() {
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [patrimonios, setPatrimonios] = useState<Patrimonio[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSugestoes, setShowSugestoes] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sugestoes, setSugestoes] = useState<Patrimonio[]>([]);

    useEffect(() => {
      async function fetchPatrimonios() {
        try {
          setLoading(true);
          const { data, error } = await supabase
            .from('pontos_turisticos')
            .select('*, categorias(nome), galeria_fotos(*)')
            .order('created_at', { ascending: false });

          if (error) throw error;
          if (data) {
            const formatados = data.map((item: any) => ({
              ...item,
              categoria: item.categorias?.nome,
              imagem_principal: item.galeria_fotos?.find((f: any) => f.e_principal)?.url_imagem || item.galeria_fotos?.[0]?.url_imagem
            }));
            setPatrimonios(formatados as Patrimonio[]);
          }
        } catch (error) {
          console.error('Erro ao carregar banco:', error);
        } finally {
          setLoading(false);
        }
      }
      fetchPatrimonios();
    }, []);

  useEffect(() => {
  const buscarSugestoes = async () => {
    if (searchQuery.length < 2) {
      setSugestoes([]);
      return;
    }
    
    const { data } = await supabase
      .from('pontos_turisticos')
      .select('slug, nome, cidade, categoria:categorias(nome)')
      .or(`nome.ilike.%${searchQuery}%,cidade.ilike.%${searchQuery}%,descricao_historica.ilike.%${searchQuery}%`)
      .limit(5);
    
    if (data) {
      const formatados = data.map((p: any) => ({
        ...p,
        categoria: p.categoria?.nome || p.categoria
      }));
      setSugestoes(formatados);
    }
  };

  const timer = setTimeout(buscarSugestoes, 300);
  return () => clearTimeout(timer);
}, [searchQuery]);

  if (loading) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center space-y-4 mb-12">
        <div className="h-12 bg-muted animate-pulse rounded-md w-2/3 mx-auto" />
        <div className="h-6 bg-muted animate-pulse rounded-md w-1/2 mx-auto" />
        <div className="h-14 bg-muted animate-pulse rounded-full w-full max-w-2xl mx-auto mt-8" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border bg-card overflow-hidden">
            <div className="aspect-video bg-muted animate-pulse" />
            <div className="p-5 space-y-3">
              <div className="h-6 bg-muted animate-pulse rounded w-3/4" />
              <div className="h-4 bg-muted animate-pulse rounded w-full" />
              <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearching(true);
      navigate(`/patrimonios?busca=${encodeURIComponent(searchQuery)}`);
      setIsSearching(false);
    }
  };

  const destaques = patrimonios.filter((p: Patrimonio) => p.destaque === true).slice(0, 3);
  return (
    <div>
      <section className="relative h-[500px] bg-gradient-to-br from-primary to-accent">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1562165851-1a87c2b76576?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaXN0b3JpYyUyMHRyYWluJTIwc3RhdGlvbiUyMEJyYXppbHxlbnwxfHx8fDE3NzQ0NTk0ODV8MA&ixlib=rb-4.1.0&q=80&w=1080)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="relative h-full flex items-center">          
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="max-w-2xl animate-fade-in">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 drop-shadow-lg">
                  Acervo Rondoniense
                </h1>
                  <p className="text-lg md:text-xl text-white/95 mb-8 drop-shadow-md leading-relaxed">
                    Explore a rica história e cultura de Rondônia através de nosso acervo digital
                  </p>

                <div className="relative max-w-2xl mx-auto w-full mt-8">
    <div 
      className="relative"
      onFocus={() => setShowSugestoes(true)}
      onBlur={() => setTimeout(() => setShowSugestoes(false), 200)}
    >
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 w-5 h-5" />
        
        <input
          type="text"
          placeholder="Busque por nome, cidade ou história..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-14 pl-12 pr-4 rounded-full border-2 border-white/20 bg-white/10 backdrop-blur-md text-white placeholder:text-white/70 focus:outline-none focus:ring-2 focus:ring-primary transition-all shadow-lg text-lg"
          autoComplete="off"
        />
      </div>

      {showSugestoes && sugestoes.length > 0 && (
        <ul className="absolute z-[100] w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl mt-2 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
          {sugestoes.map((p) => (
            <li 
              key={p.slug} 
              className="p-4 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer border-b last:border-0 transition-colors flex flex-col text-left"
              onClick={() => navigate(`/patrimonios/${p.slug}`)}
            >
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {p.nome}
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-medium px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md">
                  {p.cidade}
                </span>
                {p.categoria && (
                  <span className="text-xs text-muted-foreground italic">
                    • {p.categoria}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
                  <form onSubmit={handleSearch} className="mt-4">
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-secondary hover:bg-secondary/90 h-12"
                    disabled={isSearching}
                  >
                    Buscar
                  </Button>
                </form>
              </div>
            </div>
          </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-bold">Patrimônios em Destaque</h2>
          <Link to="/patrimonios">
            <Button variant="outline" className="hidden md:flex gap-2">
              Ver todos <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {destaques.map((p) => (
              <PatrimonioCard key={p.id} patrimonio={p} />
            ))}
          </div>
        )}

        <Link to="/patrimonios" className="md:hidden">
          <Button variant="outline" className="w-full flex items-center justify-center gap-2">
            Ver todos os patrimônios
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </section>

      <section className="bg-muted py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Preservando Nossa História</h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Esta plataforma foi criada para catalogar e preservar o patrimônio cultural material
              de Rondônia, facilitando o acesso da população e turistas à rica história do estado.
            </p>
            <Link to="/sobre">
              <Button
                variant="default"
                size="lg"
                className="hover:scale-105 transition-transform shadow-lg"
              >
                Saiba mais sobre o projeto
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
