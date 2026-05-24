import { useParams, Link } from 'react-router';
import { ArrowLeft, MapPin, Calendar, Clock, ExternalLink, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/app/lib/supabase';
import { Patrimonio } from '../types/patrimonio';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ImageCarousel } from '../components/ImageCarousel';
import { ShareButton } from '../components/ShareButton';
import { Breadcrumb } from '../components/Breadcrumb';
import { Separator } from '../components/ui/separator';

export function PatrimonioDetalhes() {
  const { slug } = useParams<{ slug: string }>();
  const [patrimonio, setPatrimonio] = useState<Patrimonio | null>(null);
  const [loading, setLoading] = useState(true);
  const [fotoExpandidaIndex, setFotoExpandidaIndex] = useState<number | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

useEffect(() => {
  async function fetchPatrimonio() {
    if (!slug) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log("Buscando slug:", slug);

      const { data, error } = await supabase
  .from('pontos_turisticos')
  .select(`
    *, 
    categorias(nome), 
    galeria_fotos(*),
    referencias,
    autor_nome,
    estado_conservacao
  `)
  .eq('slug', slug)
  .maybeSingle();

        console.log("Dados que vieram do banco:", data);

      if (error) throw error;

      if (!data) {
        console.error("Nenhum dado retornado para o slug:", slug);
        setPatrimonio(null);
      } else {

        const formatado: Patrimonio = {
        ...data,
        categoria: data.categorias?.nome,
        ano: data.ano, 
        imagem_principal: data.galeria_fotos?.find((f: any) => f.e_principal)?.url_imagem || data.galeria_fotos?.[0]?.url_imagem,
        galeria: data.galeria_fotos?.map((f: any) => f.url_imagem) || []
      };
        setPatrimonio(formatado as Patrimonio);
      }
    } catch (err) {
      console.error("Erro na requisição:", err);
    } finally {
      setLoading(false);
    }
  }

  fetchPatrimonio();
}, [slug]);

if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-4 bg-muted animate-pulse rounded w-1/4 mb-10 mt-2"></div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="aspect-video bg-muted animate-pulse rounded-lg border"></div>
            
            <section className="space-y-6">
              <div className="h-10 bg-muted animate-pulse rounded-md w-3/4"></div>
              <div className="h-4 bg-muted animate-pulse rounded w-1/3"></div>
              
              <Separator className="my-6" />
              
              <div className="space-y-3">
                <div className="h-4 bg-muted animate-pulse rounded w-full"></div>
                <div className="h-4 bg-muted animate-pulse rounded w-full"></div>
                <div className="h-4 bg-muted animate-pulse rounded w-5/6"></div>
                <div className="h-4 bg-muted animate-pulse rounded w-full"></div>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <Card className="border-2">
              <CardContent className="p-6 h-[350px] bg-muted/50 animate-pulse flex flex-col justify-between">
                 <div className="h-6 bg-muted rounded w-1/2 mb-6"></div>
                 <div className="space-y-4">
                   <div className="h-4 bg-muted rounded w-3/4"></div>
                   <div className="h-4 bg-muted rounded w-full"></div>
                   <div className="h-4 bg-muted rounded w-2/3"></div>
                 </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 h-[250px] bg-muted/50 animate-pulse flex flex-col items-center justify-center">
                 <div className="h-6 bg-muted rounded w-1/2 mb-4"></div>
                 <div className="aspect-square w-full bg-muted rounded-lg"></div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }
  if (!patrimonio) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <h1 className="text-2xl font-semibold mb-4">Patrimônio não encontrado</h1>
      <Link to="/patrimonios">
        <Button variant="outline">Voltar à listagem</Button>
      </Link>
    </div>
  );
}

  const obterCoordenadas = () => {
    if (!patrimonio?.coordenadas) return null;
    const partes = patrimonio.coordenadas.split(',');
    if (partes.length !== 2) return null;
    return {
      lat: partes[0].trim(),
      lng: partes[1].trim()
    };
  };
  const coords = obterCoordenadas();

  const descricaoExibicao = patrimonio.descricao_historica || patrimonio.descricao || patrimonio.descricaoCompleta || 'Descrição não disponível.';
  const enderecoExibicao = patrimonio.endereco || patrimonio.localizacao || 'Endereço não disponível.';
  const conservacaoExibicao = patrimonio.estado_conservacao || 'Estado de conservação não informado.';
  const construcaoExibicao = patrimonio.ano || patrimonio.dataFundacao || 'Não informada';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb
        items={[
          { label: 'Patrimônios', href: '/patrimonios' },
          { label: patrimonio.nome }
        ]}
      />

      <Link to="/patrimonios" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 transition-colors mt-4">
        <ArrowLeft className="w-4 h-4" />
        Voltar para resultados
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="relative">
            <ImageCarousel 
              images={patrimonio.galeria || [patrimonio.imagem || 'https://via.placeholder.com/800']} 
              alt={patrimonio.nome} 
            />
              <Button 
                variant="secondary" 
                size="sm" 
                className="absolute bottom-4 right-4 z-10 opacity-80 hover:opacity-100 shadow-md"
                onClick={() => setFotoExpandidaIndex(currentImageIndex)} 
              >
                Ver em tela cheia
              </Button>            
              </section>

          <section className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">{patrimonio.nome}</h1>
              <ShareButton title={patrimonio.nome} />
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{enderecoExibicao}</span>
            </div>

            <Separator className="my-6" />

            <div className="prose prose-slate max-w-none">
              <h2 className="text-xl font-semibold mb-3">História e Descrição</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {descricaoExibicao}
              </p>
              {(patrimonio.referencias || patrimonio.autor_nome) && (
    <div className="pt-4 border-t border-gray-100 space-y-3">
      {patrimonio.referencias && (
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase">Referências</p>
          <p className="text-sm text-gray-700">{patrimonio.referencias}</p>
        </div>
      )}
      {patrimonio.autor_nome && (
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase">Colaborador</p>
          <p className="text-sm text-gray-700">{patrimonio.autor_nome}</p>
        </div>
      )}
    </div>
  )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <Card className="border-2">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-6 border-b pb-2">Informações Técnicas</h2>
              <dl className="space-y-5 text-sm">
                <div>
                  <dt className="text-muted-foreground mb-1">Categoria</dt>
                  <dd className="font-semibold text-foreground text-base">{patrimonio.categoria || '-'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground mb-1">Classificação</dt>
                  <dd className="font-semibold text-foreground text-base">{patrimonio.classificacao || '-'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground mb-1">Localização</dt>
                  <dd className="font-semibold text-foreground text-base">
                    {patrimonio.endereco || 'Endereço não informado'}<br />
                    Cidade: <span className="font-normal">{patrimonio.cidade || '-'}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground mb-1">Ano</dt>
                  <dd className="font-semibold text-foreground text-base">
                    {patrimonio.ano || '-'}
                  </dd>
                </div>                
                <div>
                  <dt className="text-muted-foreground mb-1">Estado de Conservação</dt>
                  <dd className="font-semibold text-foreground text-base">
                    {conservacaoExibicao || '-'}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Localização no Mapa
              </h2>
              
              <div className="aspect-square rounded-lg overflow-hidden bg-muted flex flex-col items-center justify-center border relative">
              <iframe
                title={`Mapa - ${patrimonio.nome}`}
                width="100%"
                height="100%"
                style={{ border: 0, position: 'absolute', top: 0, left: 0 }}
                loading="lazy"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(patrimonio.endereco + ', ' + patrimonio.cidade)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              />              </div>
              <div className="mt-4 text-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${patrimonio.endereco}, ${patrimonio.cidade}`)}`, '_blank')}                className="w-full"
              >
                Traçar rota no Google Maps <ExternalLink className="w-4 h-4 ml-2" />
              </Button>              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      {fotoExpandidaIndex !== null && patrimonio?.galeria_fotos && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4" 
          onClick={() => setFotoExpandidaIndex(null)}
        >
          <button className="absolute top-4 right-4 text-white hover:text-gray-300 font-bold text-lg">
            Fechar
          </button>

          <div className="relative flex items-center justify-center w-full max-w-6xl gap-4">
            {patrimonio.galeria_fotos.length > 1 && (
              <Button 
                variant="ghost" 
                className="text-white hover:bg-white/20 rounded-full w-12 h-12 flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  setFotoExpandidaIndex((prev) => 
                    prev !== null ? (prev - 1 + patrimonio.galeria_fotos!.length) % patrimonio.galeria_fotos!.length : 0
                  );
                }}
              >
                <ArrowLeft className="w-8 h-8" /> 
              </Button>
            )}

            <img 
              src={(patrimonio.galeria_fotos[fotoExpandidaIndex] as any).url_imagem} 
              alt="Galeria"
              className="max-w-full max-h-[80vh] rounded-lg object-contain shadow-2xl" 
              onClick={(e) => e.stopPropagation()} 
              loading="lazy"
            />
            {patrimonio.galeria_fotos.length > 1 && (
              <Button 
                variant="ghost" 
                className="text-white hover:bg-white/20 rounded-full w-12 h-12 flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  setFotoExpandidaIndex((prev) => 
                    prev !== null ? (prev + 1) % patrimonio.galeria_fotos!.length : 0
                  );
                }}
              >
                <ArrowRight className="w-8 h-8" />
              </Button>
            )}
          </div>
          
          <p className="mt-4 text-white text-center font-medium bg-black/50 p-2 rounded">
  {patrimonio.galeria_fotos[fotoExpandidaIndex] && (
    (patrimonio.galeria_fotos[fotoExpandidaIndex] as any).legenda || "Sem legenda"
  )}
</p>
          <p className="text-white/50 text-sm mt-2">
            {fotoExpandidaIndex + 1} de {patrimonio.galeria_fotos.length}
          </p>
        </div>
      )}    </div>
  );
}