/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Save, Loader2, Image as ImageIcon, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '@/app/lib/supabase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { toast } from 'sonner';
import { Checkbox } from '../components/ui/checkbox';

interface Categoria { id: string; nome: string; }
interface FotoUrl { url: string; legenda: string; e_principal: boolean; }

export function NovaSugestao() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [buscandoDados, setBuscandoDados] = useState(false);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [pontosExistentes, setPontosExistentes] = useState<any[]>([]);
  const [tipoAcao, setTipoAcao] = useState<'CRIAR' | 'ATUALIZAR'>('CRIAR');
  const [pontoTuristicoId, setPontoTuristicoId] = useState('');
  const [nome, setNome] = useState('');
  const [slug, setSlug] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [classificacao, setClassificacao] = useState('');
  const [websiteOficial, setWebsiteOficial] = useState('');
  const [descricaoHistorica, setDescricaoHistorica] = useState('');
  const [visitacaoAberta, setVisitacaoAberta] = useState(true);
  const [endereco, setEndereco] = useState('');
  const [cidade, setCidade] = useState('Porto Velho');
  const [bairro, setBairro] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [ano, setAno] = useState('');
  const [estadoConservacao, setEstadoConservacao] = useState('');
  const [destaque, setDestaque] = useState(false);
  const [fotosUrls, setFotosUrls] = useState<FotoUrl[]>([{ url: '', legenda: '', e_principal: true }]);
  const [justificativa, setJustificativa] = useState('');
  const [referencias, setReferencias] = useState('');
  const [autorNome, setAutorNome] = useState('');

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
    if (user) { fetchCategorias(); fetchPontosExistentes(); }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (nome) {
      setSlug(nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/--+/g, '-').trim());
    }
  }, [nome]);

  useEffect(() => {
    async function fetchDadosPontoExistente() {
      if (tipoAcao === 'ATUALIZAR' && pontoTuristicoId) {
        try {
          setBuscandoDados(true);
          const { data, error } = await supabase.from('pontos_turisticos').select('*, galeria_fotos(*)').eq('id', pontoTuristicoId).single();
          
          if (error) throw error;
          if (data) {
            setNome(data.nome || '');
            setCategoriaId(data.categoria_id || '');
            setClassificacao(data.classificacao || '');
            setWebsiteOficial(data.website_oficial || '');
            setDescricaoHistorica(data.descricao_historica || '');
            setEndereco(data.endereco || '');
            setCidade(data.cidade || '');
            setBairro(data.bairro || '');
            setAno(data.ano ? String(data.ano) : '');
            setEstadoConservacao(data.estado_conservacao || '');
            
            if (data.coordenadas) {
              try {
                if (typeof data.coordenadas === 'string' && data.coordenadas.startsWith('POINT')) {
                  const match = data.coordenadas.match(/POINT\(([^ ]+) ([^)]+)\)/);
                  if (match) { setLongitude(match[1]); setLatitude(match[2]); }
                }
              } catch (e) { console.error('Erro ao ler coordenadas'); }
            }

            if (data.galeria_fotos && data.galeria_fotos.length > 0) {
              setFotosUrls(data.galeria_fotos.map((f: any) => ({ url: f.url_imagem, legenda: f.legenda || '', e_principal: f.e_principal })));
            }
            toast.success("Dados preenchidos! Altere apenas o que desejar.");
          }
        } catch (error) {
          toast.error("Erro ao puxar dados do patrimônio.");
        } finally {
          setBuscandoDados(false);
        }
      } else if (tipoAcao === 'CRIAR') {
        setNome(''); setDescricaoHistorica(''); setFotosUrls([{ url: '', legenda: '', e_principal: true }]); setLatitude(''); setLongitude('');
      }
    }
    fetchDadosPontoExistente();
  }, [pontoTuristicoId, tipoAcao]);

  async function fetchCategorias() {
    const { data } = await supabase.from('categorias').select('id, nome').order('nome');
    if (data) setCategorias(data);
  }

  async function fetchPontosExistentes() {
    const { data } = await supabase.from('pontos_turisticos').select('id, nome').order('nome');
    if (data) setPontosExistentes(data);
  }

  const handleAddFotoUrl = () => setFotosUrls([...fotosUrls, { url: '', legenda: '', e_principal: fotosUrls.length === 0 }]);
  const handleRemoveFotoUrl = (index: number) => {
    const novasFotos = fotosUrls.filter((_, i) => i !== index);
    if (fotosUrls[index].e_principal && novasFotos.length > 0) novasFotos[0].e_principal = true;
    setFotosUrls(novasFotos);
  };

  const handleUpdateFotoField = (index: number, field: keyof FotoUrl, value: any) => {
    const novasFotos = [...fotosUrls];
    if (field === 'e_principal' && value === true) {
      novasFotos.forEach((f, i) => f.e_principal = i === index);
    } else {
      novasFotos[index] = { ...novasFotos[index], [field]: value };
    }
    setFotosUrls(novasFotos);
  };

  const handleUploadLocal = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      setLoading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage.from('fotos-patrimonios').upload(filePath, file);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('fotos-patrimonios').getPublicUrl(filePath);
      handleUpdateFotoField(index, 'url', publicUrl);
      toast.success("Foto anexada com sucesso!");
    } catch (error: any) {
      toast.error("Erro no upload: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      setLoading(true);

      let coordenadasGeography = null;
      if (latitude && longitude) {
        coordenadasGeography = `POINT(${longitude} ${latitude})`;
      }

      const fotosFormatadas = fotosUrls.filter(f => f.url.trim() !== '').map(({ url, legenda, e_principal }) => ({ url, legenda, e_principal }));

      const { error } = await supabase.from('solicitacoes_patrimonio').insert({
        usuario_id: user.id,
        tipo_acao: tipoAcao,
        status: 'pendente',
        ponto_turistico_id: tipoAcao === 'ATUALIZAR' ? pontoTuristicoId : null,
        nome, slug, categoria_id: categoriaId, classificacao, website_oficial: websiteOficial || null,
        descricao_historica: descricaoHistorica || null, visitacao_aberta: visitacaoAberta,
        endereco: endereco || null, cidade, bairro: bairro || null, coordenadas: coordenadasGeography,
        ano: ano ? parseInt(ano) : null, estado_conservacao: estadoConservacao || null,
        fotos_sugeridas: fotosFormatadas, destaque,
        justificativa: justificativa || null, referencias: referencias || null, autor_nome: autorNome || null
      });

      if (error) throw error;
      toast.success("Sugestão enviada com sucesso para a curadoria!");
      navigate('/minhas-contribuicoes');
    } catch (error: any) {
      toast.error("Erro ao enviar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <Button variant="ghost" onClick={() => navigate('/minhas-contribuicoes')} className="mb-4"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Button>
        <h1 className="text-3xl font-bold mb-2">Nova Sugestão de Patrimônio</h1>
        <p className="text-muted-foreground">Preencha os dados para sugerir um novo patrimônio ou atualizar um já existente no acervo.</p>
      </div>

      <form onSubmit={handleSubmit} className={buscandoDados ? 'opacity-50 pointer-events-none' : ''}>
        {buscandoDados && <div className="text-primary font-medium mb-4 flex items-center"><Loader2 className="w-4 h-4 mr-2 animate-spin"/> Sincronizando dados com o acervo...</div>}
        
        <Tabs defaultValue="geral" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 mb-6 h-auto p-1">
            <TabsTrigger value="geral" className="py-2">1. Geral</TabsTrigger>
            <TabsTrigger value="historia" className="py-2">2. História</TabsTrigger>
            <TabsTrigger value="localizacao" className="py-2">3. Localização</TabsTrigger>
            <TabsTrigger value="tecnico" className="py-2">4. Mídia</TabsTrigger>
            <TabsTrigger value="detalhes" className="py-2">5. Curadoria</TabsTrigger>
          </TabsList>

          <TabsContent value="geral">
            <Card>
              <CardHeader><CardTitle>Informações Gerais</CardTitle><CardDescription>Dados básicos sobre o patrimônio cultural</CardDescription></CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Tipo de Ação <span className="text-destructive">*</span></Label>
                  <Select value={tipoAcao} onValueChange={(v: 'CRIAR' | 'ATUALIZAR') => setTipoAcao(v)}>
                    <SelectTrigger className="bg-white border-slate-300 shadow-sm focus:ring-1 focus:ring-primary"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CRIAR">Criar novo patrimônio</SelectItem>
                      <SelectItem value="ATUALIZAR">Atualizar patrimônio existente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {tipoAcao === 'ATUALIZAR' && (
                  <div className="space-y-2">
                    <Label>Patrimônio a atualizar <span className="text-destructive">*</span></Label>
                    <Select value={pontoTuristicoId} onValueChange={setPontoTuristicoId} required>
                      <SelectTrigger className="bg-white border-slate-300 shadow-sm focus:ring-1 focus:ring-primary"><SelectValue placeholder="Selecione um patrimônio" /></SelectTrigger>
                      <SelectContent>
                        {pontosExistentes.map((ponto) => (
                          <SelectItem key={ponto.id} value={ponto.id}>{ponto.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Nome do Patrimônio {tipoAcao === 'CRIAR' && <span className="text-destructive">*</span>}</Label>
                    <Input 
  className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
  value={nome} 
  onChange={(e) => setNome(e.target.value)} required={tipoAcao === 'CRIAR'} placeholder="Ex: Catedral Sagrado Coração de Jesus" />
                  </div>
                  <div className="space-y-2">
                    <Label>Slug (auto-gerado)</Label>
                    <Input value={slug} disabled className="bg-muted" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Categoria {tipoAcao === 'CRIAR' && <span className="text-destructive">*</span>}</Label>
                    <Select value={categoriaId} onValueChange={setCategoriaId} required={tipoAcao === 'CRIAR'}>
                      <SelectTrigger className="bg-white border-slate-300 shadow-sm focus:ring-1 focus:ring-primary"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {categorias.map((cat) => <SelectItem key={cat.id} value={cat.id}>{cat.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Classificação {tipoAcao === 'CRIAR' && <span className="text-destructive">*</span>}</Label>
                    <Select value={classificacao} onValueChange={setClassificacao} required={tipoAcao === 'CRIAR'}>
                      <SelectTrigger className="bg-white border-slate-300 shadow-sm focus:ring-1 focus:ring-primary"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Patrimônio Nacional">Patrimônio Nacional</SelectItem>
                        <SelectItem value="Patrimônio Estadual">Patrimônio Estadual</SelectItem>
                        <SelectItem value="Patrimônio Municipal">Patrimônio Municipal</SelectItem>
                        <SelectItem value="Relevância Cultural">Relevância Cultural</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="historia">
            <Card>
              <CardHeader><CardTitle>História e Visitação</CardTitle><CardDescription>Informações históricas e condições de visitação</CardDescription></CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Descrição Histórica {tipoAcao === 'CRIAR' && <span className="text-destructive">*</span>}</Label>
                  <Textarea value={descricaoHistorica} onChange={(e) => setDescricaoHistorica(e.target.value)} rows={8} required={tipoAcao === 'CRIAR'} placeholder="Descreva a história, importância cultural e contexto histórico..." />
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label htmlFor="visitacao" className="text-base">Aberto à Visitação</Label>
                    <p className="text-sm text-muted-foreground">O local está aberto para visitação pública?</p>
                  </div>
                  <Switch id="visitacao" checked={visitacaoAberta} onCheckedChange={setVisitacaoAberta} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="localizacao">
            <Card>
              <CardHeader><CardTitle>Localização</CardTitle><CardDescription>Endereço e coordenadas geográficas</CardDescription></CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Endereço Completo {tipoAcao === 'CRIAR' && <span className="text-destructive">*</span>}</Label>
                  <Input 
  className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
  value={endereco} 
  onChange={(e) => setEndereco(e.target.value)} required={tipoAcao === 'CRIAR'} placeholder="Rua, número - complemento" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label>Cidade {tipoAcao === 'CRIAR' && <span className="text-destructive">*</span>}</Label><Input 
  className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
  value={cidade} 
  onChange={(e) => setCidade(e.target.value)} placeholder="Centro, Arigolândia, etc." /></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label>Latitude (GPS)</Label><Input 
  className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
  type="number" step="any"
  value={latitude} 
  onChange={(e) => setLatitude(e.target.value)} placeholder="-8.7608" /></div>
                  <div className="space-y-2"><Label>Longitude (GPS)</Label><Input 
  className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
  type="number" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="-63.8998" /></div>
                </div>
                <p className="text-xs text-muted-foreground">💡 Dica: Você pode obter as coordenadas no Google Maps clicando com o botão direito no local.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tecnico">
            <Card>
              <CardHeader><CardTitle>Informações Técnicas e Galeria</CardTitle><CardDescription>Dados técnicos e imagens do patrimônio</CardDescription></CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label>Ano de Construção</Label><Input 
  className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
  type="number"
  value={ano} 
  onChange={(e) => setAno(e.target.value)} min="1500" max={new Date().getFullYear()} /></div>
                  <div className="space-y-2">
                    <Label>Estado de Conservação</Label>
                    <Select value={estadoConservacao} onValueChange={setEstadoConservacao}>
                      <SelectTrigger className="bg-white border-slate-300 shadow-sm focus:ring-1 focus:ring-primary"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Excelente">Excelente</SelectItem>
                        <SelectItem value="Bom">Bom</SelectItem>
                        <SelectItem value="Regular">Regular</SelectItem>
                        <SelectItem value="Precário">Precário</SelectItem>
                        <SelectItem value="Ruínas">Ruínas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label>Galeria de Fotos (Links ou Upload Local)</Label>
                  <div className="space-y-4">
                    {fotosUrls.map((foto, index) => (
                      <div key={index} className="p-4 border-2 border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm space-y-4">
                        <div className="grid gap-3">
                          <Label className="text-base font-semibold">Imagem {index + 1}</Label>
                          <div className="flex flex-col md:flex-row gap-3">
                            <Input placeholder="Cole o link da imagem (http://...)" value={foto.url} onChange={(e) => handleUpdateFotoField(index, 'url', e.target.value)} className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary" />
                            <div className="flex items-center justify-center font-bold text-muted-foreground text-xs">OU</div>
                            <div className="shrink-0">
                              <input type="file" id={`file-upload-${index}`} className="hidden" accept="image/*" onChange={(e) => handleUploadLocal(e, index)} />
                              <Button type="button" variant="secondary" className="w-full bg-primary/10 text-primary hover:bg-primary/20" onClick={() => document.getElementById(`file-upload-${index}`)?.click()}>
                                <ImageIcon className="w-4 h-4 mr-2" /> Upload Local
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-4 items-end">
                            <div className="w-[120px] h-[80px] bg-slate-100 rounded-lg border flex items-center justify-center overflow-hidden">
                              {foto.url ? <img src={foto.url} alt="Preview" className="w-full h-full object-cover" /> : <span className="text-[10px] text-muted-foreground text-center p-2">Sem imagem</span>}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs">Legenda</Label>
                              <Input placeholder="Ex: Fachada restaurada em 2021" value={foto.legenda} onChange={(e) => handleUpdateFotoField(index, 'legenda', e.target.value)} className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary" />
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between border-t pt-3">
                          <div className="flex items-center space-x-2">
                            <Checkbox id={`prin-${index}`} checked={foto.e_principal} onCheckedChange={(c) => handleUpdateFotoField(index, 'e_principal', !!c)} />
                            <Label htmlFor={`prin-${index}`} className="text-sm cursor-pointer">Capa principal</Label>
                          </div>
                          <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveFotoUrl(index)} className="text-red-500"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button type="button" variant="outline" onClick={handleAddFotoUrl} className="w-full border-dashed py-8"><ImageIcon className="w-4 h-4 mr-2" /> Adicionar slot de imagem</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detalhes">
            <Card>
              <CardHeader><CardTitle>Informações de Curadoria</CardTitle><CardDescription>Deixe transparente o porquê e as fontes da sua contribuição.</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Justificativa da Edição/Inclusão</Label>
                  <Textarea 
                    value={justificativa} 
                    onChange={(e) => setJustificativa(e.target.value)} 
                    placeholder="Ex: Adicionei uma nova foto histórica que encontrei e corrigi a data..." 
                    className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Referências Bibliográficas ou Links</Label>
                  <Textarea className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary" value={referencias} onChange={(e) => setReferencias(e.target.value)} placeholder="Livros, artigos, sites, etc..." />
                </div>
                <div className="space-y-2">
                  <Label>Como deseja ser citado? (Opcional)</Label>
                  <Input className="bg-white border-slate-300 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary" value={autorNome} onChange={(e) => setAutorNome(e.target.value)} placeholder="Seu nome ou apelido público" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-8 flex justify-end gap-4 border-t pt-6">
          <Button type="button" variant="outline" onClick={() => navigate('/minhas-contribuicoes')}>Cancelar</Button>
          <Button type="submit" disabled={loading}>{loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}<Save className="w-4 h-4 mr-2" /> Enviar Sugestão</Button>
        </div>
      </form>
    </div>
  );
}