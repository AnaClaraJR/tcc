import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import { Filter, Loader2, Search } from 'lucide-react';
import { supabase } from '@/app/lib/supabase';
import { Patrimonio } from '../types/patrimonio';
import { PatrimonioCard } from '../components/PatrimonioCard';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { SearchBar } from '../components/SearchBar';
import { Checkbox } from '../components/ui/checkbox';
import { Label } from '../components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../components/ui/sheet';
import { CategoriaPatrimonio, ClassificacaoHistorica } from '../types/patrimonio';

export function Patrimonios() {
  const navigate = useNavigate();
  const [showSugestoes, setShowSugestoes] = useState(false);
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('busca') || '';
  const [patrimonios, setPatrimonios] = useState<Patrimonio[]>([]);
  const [resultados, setResultados] = useState<Patrimonio[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategorias, setSelectedCategorias] = useState<CategoriaPatrimonio[]>([]);
  const [selectedClassificacoes, setSelectedClassificacoes] = useState<ClassificacaoHistorica[]>([]);
  const [selectedCidades, setSelectedCidades] = useState<string[]>([]);
  const [imagemExpandida, setImagemExpandida] = useState<{url: string, legenda?: string} | null>(null);

  useEffect(() => {
  async function fetchPatrimonios() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pontos_turisticos')
        .select('*, categorias(nome), galeria_fotos(url_imagem, legenda, e_principal)');

      if (error) throw error;

      if (data) {
        const formatados = data.map((item: any) => {
          const fotoPrincipal = item.galeria_fotos?.find((f: any) => f.e_principal);
          
          return {
            ...item,
            ano_construcao: item.ano,
            categoria: item.categorias?.nome,
            galeria: item.galeria_fotos?.map((f: any) => f.url_imagem) || [],
            imagem_principal: fotoPrincipal?.url_imagem || item.galeria_fotos?.[0]?.url_imagem
          };
        });
        setPatrimonios(formatados as Patrimonio[]);
        setResultados(formatados as Patrimonio[]);
      }
    } catch (error) {
      console.error('Erro ao carregar patrimônios:', error);
    } finally {
      setLoading(false);
    }
  }

  fetchPatrimonios();
}, []);

  const categorias: CategoriaPatrimonio[] = [
    'Arquitetura e Edificações', 'Patrimônio Ferroviário e Industrial', 'Espaço Público e Lazer', 'Equipamento Cultural', 'Sítio Arqueológico e Natural',
  ];

  const classificacoes: ClassificacaoHistorica[] = [
    'Patrimônio Tombado', 'Patrimônio Arqueológico', 'Bem de Interesse Cultural', 'Patrimônio Imaterial',
  ];

  const cidades = [
  ...new Set(
    patrimonios
      .map((p: Patrimonio) => p.cidade) 
      .filter((cidade: string | undefined): cidade is string => !!cidade),
  ),
].sort();

  const toggleCategoria = (categoria: CategoriaPatrimonio) => {
    setSelectedCategorias((prev) =>
      prev.includes(categoria)
        ? prev.filter((c) => c !== categoria)
        : [...prev, categoria]
    );
  };

  const toggleClassificacao = (classificacao: ClassificacaoHistorica) => {
    setSelectedClassificacoes((prev) =>
      prev.includes(classificacao)
        ? prev.filter((c) => c !== classificacao)
        : [...prev, classificacao]
    );
  };

  const toggleCidade = (cidade: string) => {
    setSelectedCidades((prev) =>
      prev.includes(cidade) ? prev.filter((c) => c !== cidade) : [...prev, cidade]
    );
  };

  const patrimoniosFiltrados = useMemo(() => {
    return patrimonios.filter((patrimonio) => {
      const nomeSafe = patrimonio.nome || '';
      const descSafe = patrimonio.descricao_historica || patrimonio.descricao || '';
      const endSafe = patrimonio.endereco || patrimonio.localizacao || '';
      const catSafe = patrimonio.categoria || '';
      const classSafe = patrimonio.classificacao || '';
      const cidadeSafe = patrimonio.cidade || '';

      const matchSearch =
        searchQuery.trim() === '' ||
        nomeSafe.toLowerCase().includes(searchQuery.toLowerCase()) ||
        descSafe.toLowerCase().includes(searchQuery.toLowerCase()) ||
        endSafe.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategoria =
        selectedCategorias.length === 0 ||
        selectedCategorias.includes(catSafe as CategoriaPatrimonio);

      const matchClassificacao =
        selectedClassificacoes.length === 0 ||
        selectedClassificacoes.includes(classSafe as ClassificacaoHistorica);

      const matchCidade =
        selectedCidades.length === 0 ||
        selectedCidades.includes(cidadeSafe);

      return matchSearch && matchCategoria && matchClassificacao && matchCidade;
    });
  }, [searchQuery, selectedCategorias, selectedClassificacoes, selectedCidades, patrimonios]);

  if (loading) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 space-y-6">
          <div className="h-10 bg-muted animate-pulse rounded" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
              <div className="h-8 bg-muted animate-pulse rounded w-full" />
            </div>
          ))}
        </div>

        <div className="flex-1">
          <div className="h-6 bg-muted animate-pulse rounded w-32 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 bg-muted/50 animate-pulse rounded-xl border" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

  const FilterContent = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-3">Categoria</h3>
        <div className="space-y-2">
          {categorias.map((categoria) => (
            <div key={categoria} className="flex items-center gap-2">
              <Checkbox
                id={`cat-${categoria}`}
                checked={selectedCategorias.includes(categoria)}
                onCheckedChange={() => toggleCategoria(categoria)}
              />
              <Label htmlFor={`cat-${categoria}`} className="cursor-pointer">
                {categoria}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-semibold mb-3">Classificação Histórica</h3>
        <div className="space-y-2">
          {classificacoes.map((classificacao) => (
            <div key={classificacao} className="flex items-center gap-2">
              <Checkbox
                id={`class-${classificacao}`}
                checked={selectedClassificacoes.includes(classificacao)}
                onCheckedChange={() => toggleClassificacao(classificacao)}
              />
              <Label htmlFor={`class-${classificacao}`} className="cursor-pointer">
                {classificacao}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-semibold mb-3">Localização</h3>
        <div className="space-y-2">
          {cidades.map((cidade) => (
            <div key={cidade} className="flex items-center gap-2">
              <Checkbox
                id={`cidade-${cidade}`}
                checked={selectedCidades.includes(cidade)}
                onCheckedChange={() => toggleCidade(cidade)}
              />
              <Label htmlFor={`cidade-${cidade}`} className="cursor-pointer">
                {cidade}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {(selectedCategorias.length > 0 ||
        selectedClassificacoes.length > 0 ||
        selectedCidades.length > 0) && (
        <div className="border-t pt-6">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedCategorias([]);
              setSelectedClassificacoes([]);
              setSelectedCidades([]);
            }}
            className="w-full"
          >
            Limpar filtros
          </Button>
        </div>
      )}
    </div>
  );

  const realizarBusca = () => {
  const filtrados = patrimonios.filter(p => 
    p.nome.toLowerCase().includes(searchQuery.toLowerCase())
  );
  setResultados(filtrados);
};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div className="mb-8">
      <h1 className="text-3xl font-semibold mb-6">Patrimônios Culturais</h1>
      
      <div className="relative max-w-xl mb-8 flex gap-2">
  <div 
    className="relative flex-1"
    onFocus={() => setShowSugestoes(true)}
    onBlur={() => setTimeout(() => setShowSugestoes(false), 200)} // Timeout para dar tempo de clicar
  >
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
    <Input 
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      placeholder="Busque por nome, descrição ou local..." 
      className="pl-10 h-12 bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 shadow-sm focus-visible:ring-primary"
      autoComplete="off"
    />
    
    {showSugestoes && searchQuery.length >= 2 && patrimoniosFiltrados.length > 0 && (
      <ul className="absolute z-50 w-full bg-white dark:bg-slate-950 border-2 dark:border-slate-800 rounded-lg mt-2 shadow-xl overflow-hidden">
        {patrimoniosFiltrados.slice(0, 5).map((p) => (
          <li 
            key={p.id} 
            className="p-3 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer border-b last:border-0 transition-colors"
            onClick={() => navigate(`/patrimonios/${p.slug}`)}
          >
            <div className="font-semibold text-slate-900 dark:text-slate-100">{p.nome}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {p.cidade} {p.categoria ? `• ${p.categoria}` : ''}
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
  
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-12 lg:hidden">
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <FilterContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>

      <div className="flex gap-8">
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-24 bg-card p-6 rounded-lg border">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filtros
            </h2>
            <FilterContent />
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
              <p className="text-lg">Carregando patrimônios...</p>
            </div>
          ) : (
            <>
              <div className="mb-6 text-sm text-muted-foreground">
                <strong className="text-foreground text-base">
                  {patrimoniosFiltrados.length}
                </strong>{' '}
                patrimônio{patrimoniosFiltrados.length !== 1 ? 's' : ''} encontrado
                {patrimoniosFiltrados.length !== 1 ? 's' : ''}
              </div>

              {patrimoniosFiltrados.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {patrimoniosFiltrados.map((patrimonio) => (
                    <PatrimonioCard key={patrimonio.id} patrimonio={patrimonio} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-muted rounded-lg">
                  <p className="text-lg text-muted-foreground">
                    Nenhum patrimônio encontrado com os filtros selecionados.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategorias([]);
                      setSelectedClassificacoes([]);
                      setSelectedCidades([]);
                    }}
                  >
                    Limpar todos os filtros
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}