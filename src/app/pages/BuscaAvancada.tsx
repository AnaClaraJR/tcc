/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Search, SlidersHorizontal } from 'lucide-react';
import { supabase } from '@/app/lib/supabase';
import { Patrimonio } from '../types/patrimonio';
import { PatrimonioCard } from '../components/PatrimonioCard';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Card, CardContent } from '../components/ui/card';

export function BuscaAvancada() {
  const navigate = useNavigate();
  
  const [patrimonios, setPatrimonios] = useState<Patrimonio[]>([]);
  const [loading, setLoading] = useState(true);
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState<string>('todas');
  const [classificacao, setClassificacao] = useState<string>('todas');
  const [cidade, setCidade] = useState<string>('todos');
  const [periodoHistorico, setPeriodoHistorico] = useState<string>('todos');
  const [ordenacao, setOrdenacao] = useState<string>('relevancia');
  const [resultados, setResultados] = useState<Patrimonio[]>([]);
  const [buscaRealizada, setBuscaRealizada] = useState(false);
  const [showSugestoes, setShowSugestoes] = useState(false);

  useEffect(() => {
    async function fetchPatrimonios() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('pontos_turisticos')
          .select('*, categorias(nome), galeria_fotos(url_imagem)');

        if (error) throw error;

        if (data) {
          const formatados = data.map((item: any) => {
            let categoriaNome = '';
            if (item.categorias) {
              categoriaNome = Array.isArray(item.categorias)
                ? item.categorias[0]?.nome
                : item.categorias?.nome;
            }

            return {
              ...item,
              ano: item.ano, 
              categoria: categoriaNome || null, 
              galeria: item.galeria_fotos?.map((f: any) => f.url_imagem) || [],
              imagem_principal: item.galeria_fotos?.[0]?.url_imagem 
            };
          });
          setPatrimonios(formatados as Patrimonio[]);
        }
      } catch (error) {
        console.error('Erro ao buscar dados para busca avançada:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPatrimonios();
  }, []);

  const classificacoes = useMemo(() => {
    const classes = patrimonios.map(p => p.classificacao).filter((c): c is string => !!c);
    return Array.from(new Set(classes)).sort();
  }, [patrimonios]);

  const cidades: string[] = useMemo(() => {
    return [...new Set(patrimonios.map((p) => p.cidade).filter((c): c is string => !!c))].sort();
  }, [patrimonios]);

  const categorias = useMemo(() => {
    const cats = patrimonios.map(p => p.categoria).filter((c): c is string => !!c);
    return Array.from(new Set(cats)).sort();
  }, [patrimonios]);

  const periodosHistoricos = useMemo(() => {
    const anos = new Set<string>();
    patrimonios.forEach((p) => {
      const anoNum = Number(p.ano);
      if (!anoNum || isNaN(anoNum)) return;
      if (anoNum < 1900) anos.add('Século XIX ou anterior');
      else if (anoNum <= 1950) anos.add('Início do Século XX');
      else if (anoNum <= 2000) anos.add('Fim do Século XX');
      else anos.add('Século XXI');
    });

    return Array.from(anos).sort();
  }, [patrimonios]);

  const sugestoesDropdown = useMemo(() => {
    const termo = nome.trim().toLowerCase();
    if (termo.length < 2) return [];
    
    return patrimonios.filter((p) => {
      const nomeMatch = p.nome?.toLowerCase().includes(termo);
      const descMatch = (p.descricao_historica || p.descricao || '').toLowerCase().includes(termo);
      const localMatch = (p.cidade || '').toLowerCase().includes(termo);
      const catMatch = (p.categoria || '').toLowerCase().includes(termo);
      
      return nomeMatch || descMatch || localMatch || catMatch;
    }).slice(0, 3);
  }, [nome, patrimonios]);

  const realizarBusca = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);

    let filtrados = [...patrimonios];

    if (nome.trim()) {
      const termo = nome.toLowerCase();
      filtrados = filtrados.filter((p) => {
        const nomeMatch = p.nome?.toLowerCase().includes(termo);
        const descMatch = (p.descricao_historica || p.descricao || '').toLowerCase().includes(termo);
        const localMatch = (p.cidade || '').toLowerCase().includes(termo);
        const catMatch = (p.categoria || '').toLowerCase().includes(termo);
        
        return nomeMatch || descMatch || localMatch || catMatch;
      });
    }

    if (categoria !== 'todas') {
      filtrados = filtrados.filter((p) => p.categoria === categoria);
    }

    if (classificacao !== 'todas') {
      filtrados = filtrados.filter((p) => p.classificacao === classificacao);
    }

    if (cidade !== 'todos') {
      filtrados = filtrados.filter((p) => p.cidade === cidade);
    }

    if (periodoHistorico !== 'todos') {
      filtrados = filtrados.filter((p) => {
        if (!p.ano) return false;
        if (periodoHistorico === 'Século XIX ou anterior') return p.ano < 1900;
        if (periodoHistorico === 'Início do Século XX') return p.ano >= 1900 && p.ano <= 1950;
        if (periodoHistorico === 'Fim do Século XX') return p.ano > 1950 && p.ano <= 2000;
        if (periodoHistorico === 'Século XXI') return p.ano > 2000;
        return true;
      });
    }

    if (ordenacao === 'alfabetica_az') {
      filtrados.sort((a, b) => a.nome.localeCompare(b.nome));
    } else if (ordenacao === 'alfabetica_za') {
      filtrados.sort((a, b) => b.nome.localeCompare(a.nome));
    } else if (ordenacao === 'ano_mais_antigo') {
      filtrados.sort((a, b) => (a.ano || 0) - (b.ano || 0));
    } else if (ordenacao === 'ano_mais_recente') {
      filtrados.sort((a, b) => (b.ano || 0) - (a.ano || 0));
    } else {
      filtrados.sort((a, b) => {
        if (a.destaque && !b.destaque) return -1;
        if (!a.destaque && b.destaque) return 1;
        return 0;
      });
    }

    setResultados(filtrados);
    setBuscaRealizada(true);
    setLoading(false); 
  };

  const limparFiltros = () => {
    setNome('');
    setCategoria('todas');
    setClassificacao('todas');
    setCidade('todos');
    setPeriodoHistorico('todos');
    setOrdenacao('relevancia');
    setResultados([]);
    setBuscaRealizada(false);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="rounded-xl border p-6 space-y-6">
          <div className="h-8 bg-muted animate-pulse rounded w-1/4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-muted animate-pulse rounded w-1/3" />
                <div className="h-10 bg-muted animate-pulse rounded w-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted/30 animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">Pesquisa Avançada</h1>
        <p className="text-muted-foreground">
          Utilize os filtros abaixo para cruzar dados e encontrar patrimônios específicos no acervo
        </p>
      </div>

      <Card className="mb-8 border-2 hover:border-primary/20 transition-colors">
        <CardContent className="p-6 md:p-8">
          <form onSubmit={(e) => { e.preventDefault(); realizarBusca(); }} className="space-y-6">
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b pb-4">
                <SlidersHorizontal className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Parâmetros de Filtragem</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="md:col-span-2 relative">
                  <Label htmlFor="nome" className="text-base text-slate-700 dark:text-slate-300">
                    Termo de pesquisa livre
                  </Label>
                  <div 
                    className="relative mt-2"
                    onFocus={() => setShowSugestoes(true)}
                    onBlur={() => setTimeout(() => setShowSugestoes(false), 200)}
                  >
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="nome"
                      type="text"
                      placeholder="Busque por nome, descrição, cidade ou palavra-chave..."
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      autoComplete="off"
                      className="pl-12 h-12 text-base bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 shadow-sm focus-visible:ring-primary"
                    />
                    
                    {showSugestoes && sugestoesDropdown.length > 0 && (
                      <ul className="absolute z-[100] w-full bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 rounded-lg mt-1 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                        {sugestoesDropdown.map((p: Patrimonio) => (
                          <li 
                            key={p.id} 
                            className="p-4 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer border-b last:border-0 transition-colors flex flex-col"
                            onClick={() => navigate(`/patrimonios/${p.slug}`)}
                          >
                            <span className="font-bold text-slate-900 dark:text-slate-100">{p.nome}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                              <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{p.cidade}</span>
                              {p.categoria && <span>• {p.categoria}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categoria" className="text-sm font-medium">Categoria do Patrimônio</Label>
                  <Select value={categoria} onValueChange={setCategoria}>
                    <SelectTrigger id="categoria" className="h-12 bg-muted/30">
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todas">Todas as categorias</SelectItem>
                      {categorias.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="classificacao" className="text-sm font-medium">Classificação Histórica / Tombamento</Label>
                  <Select value={classificacao} onValueChange={setClassificacao}>
                    <SelectTrigger id="classificacao" className="h-12 bg-muted/30">
                      <SelectValue placeholder="Selecione uma classificação" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todas">Todas as classificações</SelectItem>
                      {classificacoes.map((class_) => (
                        <SelectItem key={class_} value={class_}>{class_}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cidade" className="text-sm font-medium">Recorte Espacial (Cidade)</Label>
                  <Select value={cidade} onValueChange={setCidade}>
                    <SelectTrigger id="cidade" className="h-12 bg-muted/30">
                      <SelectValue placeholder="Selecione uma cidade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todas as cidades catalogadas</SelectItem>
                      {cidades.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="periodo" className="text-sm font-medium">Recorte Temporal</Label>
                  <Select value={periodoHistorico} onValueChange={setPeriodoHistorico}>
                    <SelectTrigger id="periodo" className="h-12 bg-muted/30">
                      <SelectValue placeholder="Selecione um período" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos os períodos históricos</SelectItem>
                      {periodosHistoricos.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="md:col-span-2 space-y-2 border-t pt-6 mt-2">
                  <Label htmlFor="ordenacao" className="text-sm font-medium">Ordenação dos Resultados</Label>
                  <Select
                    value={ordenacao}
                    onValueChange={(value) => setOrdenacao(value as any)}
                  >
                    <SelectTrigger id="ordenacao" className="h-12 w-full md:w-1/2 bg-muted/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevancia">Relevância (Destaques primeiro)</SelectItem>
                      <SelectItem value="alfabetica_az">Ordem Alfabética (A-Z)</SelectItem>
                      <SelectItem value="alfabetica_za">Ordem Alfabética (Z-A)</SelectItem>
                      <SelectItem value="ano_mais_antigo">Mais Antigos Primeiro</SelectItem>
                      <SelectItem value="ano_mais_recente">Mais Recentes Primeiro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t mt-8">
                <Button type="submit" size="lg" className="flex-1 sm:flex-none w-full sm:w-auto h-12 px-8">
                  <Search className="w-5 h-5 mr-2" />
                  Aplicar Filtros e Buscar
                </Button>
                <Button type="button" onClick={limparFiltros} variant="outline" size="lg" className="flex-1 sm:flex-none w-full sm:w-auto h-12 px-8">
                  Limpar critérios
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {buscaRealizada && (
        <div className="animate-fade-in">
          <div className="mb-6 flex items-center justify-between border-b pb-4">
            <h2 className="text-xl font-semibold">
              <span className="text-primary">{resultados.length}</span> item(ns) correspondente(s) no acervo
            </h2>
          </div>

          {resultados.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {resultados.map((patrimonio) => (
                <PatrimonioCard key={patrimonio.id} patrimonio={patrimonio} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/30 rounded-lg border-2 border-dashed">
              <Search className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
              <p className="text-lg text-muted-foreground font-medium mb-2">
                Nenhum registro encontrado no acervo.
              </p>
              <p className="text-sm text-muted-foreground">
                Tente remover ou alterar alguns filtros para expandir sua busca.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}