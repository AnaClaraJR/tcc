/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { supabase } from '@/app/lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '../components/ui/alert';

interface Categoria {
  id: string;
  nome: string;
}

export function EditarSugestao() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [feedbackAdmin, setFeedbackAdmin] = useState('');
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
  const [fotosUrls, setFotosUrls] = useState<string[]>(['']);
  const [fotoPrincipalIndex, setFotoPrincipalIndex] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    async function carregarDados() {
      try {
        const { data: categoriasData } = await supabase
          .from('categorias')
          .select('id, nome')
          .order('nome');
        if (categoriasData) setCategorias(categoriasData);

        if (!id) return;
        const { data: solicitacao, error } = await supabase
          .from('solicitacoes_patrimonio')
          .select('*')
          .eq('id', id)
          .eq('usuario_id', user?.id)
          .single();

        if (error) throw error;

        if (solicitacao) {
          setNome(solicitacao.nome || '');
          setSlug(solicitacao.slug || '');
          setCategoriaId(solicitacao.categoria_id || '');
          setClassificacao(solicitacao.classificacao || '');
          setWebsiteOficial(solicitacao.website_oficial || '');
          setDescricaoHistorica(solicitacao.descricao_historica || '');
          setVisitacaoAberta(solicitacao.visitacao_aberta ?? true);
          setEndereco(solicitacao.endereco || '');
          setCidade(solicitacao.cidade || 'Porto Velho');
          setBairro(solicitacao.bairro || '');
          setAno(solicitacao.ano ? String(solicitacao.ano) : '');
          setEstadoConservacao(solicitacao.estado_conservacao || '');
          setDestaque(solicitacao.destaque || false);
          setFeedbackAdmin(solicitacao.feedback_admin || '');

          if (solicitacao.coordenadas) {
            try {
              const coords = JSON.parse(solicitacao.coordenadas);
              if (coords.coordinates) {
                setLongitude(String(coords.coordinates[0]));
                setLatitude(String(coords.coordinates[1]));
              }
            } catch (e) {
              console.error('Erro ao processar coordenadas:', e);
            }
          }

          if (solicitacao.fotos_sugeridas && Array.isArray(solicitacao.fotos_sugeridas)) {
            const urls = solicitacao.fotos_sugeridas.map((foto: any) => foto.url || '');
            const principalIndex = solicitacao.fotos_sugeridas.findIndex((foto: any) => foto.e_principal);
            if (urls.length > 0) {
              setFotosUrls(urls);
              setFotoPrincipalIndex(principalIndex >= 0 ? principalIndex : 0);
            }
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      carregarDados();
    }
  }, [id, user]);

  useEffect(() => {
    if (nome) {
      const slugGerado = nome
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/--+/g, '-')
        .trim();
      setSlug(slugGerado);
    }
  }, [nome]);

  const adicionarFoto = () => {
    setFotosUrls([...fotosUrls, '']);
  };

  const removerFoto = (index: number) => {
    if (fotosUrls.length <= 1) return;
    const novasFotos = fotosUrls.filter((_, i) => i !== index);
    setFotosUrls(novasFotos);
    if (fotoPrincipalIndex === index) {
      setFotoPrincipalIndex(0);
    } else if (fotoPrincipalIndex > index) {
      setFotoPrincipalIndex(fotoPrincipalIndex - 1);
    }
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);

    try {
      if (!nome || !categoriaId || !classificacao) {
        alert('Preencha todos os campos obrigatórios');
        setSalvando(false);
        return;
      }

      let coordenadasGeography = null;
      if (latitude && longitude) {
        coordenadasGeography = `POINT(${longitude} ${latitude})`;
      }

      const fotosFormatadas = fotosUrls
        .filter((url) => url.trim() !== '')
        .map((url, index) => ({
          url,
          legenda: null,
          e_principal: index === fotoPrincipalIndex,
        }));

      const { error } = await supabase
        .from('solicitacoes_patrimonio')
        .update({
          nome,
          slug,
          categoria_id: categoriaId,
          classificacao,
          website_oficial: websiteOficial || null,
          descricao_historica: descricaoHistorica || null,
          visitacao_aberta: visitacaoAberta,
          endereco: endereco || null,
          cidade,
          bairro: bairro || null,
          coordenadas: coordenadasGeography,
          ano: ano ? parseInt(ano) : null,
          estado_conservacao: estadoConservacao || null,
          destaque,
          fotos_sugeridas: fotosFormatadas,
          status: 'pendente', 
          feedback_admin: null, 
        })
        .eq('id', id);

      if (error) throw error;

      alert('Sugestão atualizada com sucesso! Aguarde nova análise.');
      navigate('/minhas-contribuicoes');
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar sugestão. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/minhas-contribuicoes')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Minhas Contribuições
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Corrigir Sugestão</CardTitle>
            <CardDescription>
              Revise e corrija sua sugestão conforme o feedback do administrador
            </CardDescription>
          </CardHeader>

          <CardContent>
            {feedbackAdmin && (
              <Alert className="mb-6 bg-orange-50 border-orange-200">
                <AlertCircle className="h-4 w-4 text-orange-600" />
                <AlertDescription>
                  <p className="font-semibold text-orange-900 mb-1">
                    Feedback do Administrador:
                  </p>
                  <p className="text-orange-800">{feedbackAdmin}</p>
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSalvar}>
              <Tabs defaultValue="geral" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="geral">Geral</TabsTrigger>
                  <TabsTrigger value="historia">História</TabsTrigger>
                  <TabsTrigger value="localizacao">Localização</TabsTrigger>
                  <TabsTrigger value="tecnico">Técnico</TabsTrigger>
                </TabsList>

                <TabsContent value="geral" className="space-y-4">
                  <div>
                    <Label htmlFor="nome">
                      Nome do Patrimônio <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="nome"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="slug">Slug (auto-gerado)</Label>
                    <Input id="slug" value={slug} disabled className="bg-muted" />
                  </div>

                  <div>
                    <Label htmlFor="categoria">
                      Categoria <span className="text-red-500">*</span>
                    </Label>
                    <Select value={categoriaId} onValueChange={setCategoriaId} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        {categorias.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="classificacao">
                      Classificação <span className="text-red-500">*</span>
                    </Label>
                    <Select value={classificacao} onValueChange={setClassificacao} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a classificação" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Patrimônio Nacional">Patrimônio Nacional</SelectItem>
                        <SelectItem value="Patrimônio Estadual">Patrimônio Estadual</SelectItem>
                        <SelectItem value="Patrimônio Municipal">Patrimônio Municipal</SelectItem>
                        <SelectItem value="Relevância Cultural">Relevância Cultural</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="website">Website Oficial</Label>
                    <Input
                      id="website"
                      type="url"
                      value={websiteOficial}
                      onChange={(e) => setWebsiteOficial(e.target.value)}
                      placeholder="https://"
                    />
                  </div>
                </TabsContent>

                <TabsContent value="historia" className="space-y-4">
                  <div>
                    <Label htmlFor="descricao">Descrição Histórica</Label>
                    <Textarea
                      id="descricao"
                      value={descricaoHistorica}
                      onChange={(e) => setDescricaoHistorica(e.target.value)}
                      rows={10}
                      className="resize-y"
                      placeholder="Conte a história deste patrimônio cultural..."
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-0.5">
                      <Label htmlFor="visitacao" className="text-base">
                        Visitação Aberta ao Público
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        O local está aberto para visitação pública?
                      </p>
                    </div>
                    <Switch
                      id="visitacao"
                      checked={visitacaoAberta}
                      onCheckedChange={setVisitacaoAberta}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="localizacao" className="space-y-4">
                  <div>
                    <Label htmlFor="endereco">Endereço Completo</Label>
                    <Input
                      id="endereco"
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      placeholder="Rua, número, complemento"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cidade">Cidade</Label>
                      <Input
                        id="cidade"
                        value={cidade}
                        onChange={(e) => setCidade(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="bairro">Bairro</Label>
                      <Input
                        id="bairro"
                        value={bairro}
                        onChange={(e) => setBairro(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="latitude">Latitude GPS</Label>
                      <Input
                        id="latitude"
                        type="number"
                        step="any"
                        value={latitude}
                        onChange={(e) => setLatitude(e.target.value)}
                        placeholder="-8.7608"
                      />
                    </div>
                    <div>
                      <Label htmlFor="longitude">Longitude GPS</Label>
                      <Input
                        id="longitude"
                        type="number"
                        step="any"
                        value={longitude}
                        onChange={(e) => setLongitude(e.target.value)}
                        placeholder="-63.8998"
                      />
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    💡 Dica: No Google Maps, clique com botão direito no local e copie as coordenadas
                  </p>
                </TabsContent>

                <TabsContent value="tecnico" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="ano">Ano de Construção</Label>
                      <Input
                        id="ano"
                        type="number"
                        min="1500"
                        max={new Date().getFullYear()}
                        value={ano}
                        onChange={(e) => setAno(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="conservacao">Estado de Conservação</Label>
                      <Select value={estadoConservacao} onValueChange={setEstadoConservacao}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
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

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="destaque"
                      checked={destaque}
                      onChange={(e) => setDestaque(e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="destaque" className="cursor-pointer">
                      Destacar na página inicial
                    </Label>
                  </div>

                  <div className="border rounded-lg p-4 space-y-4">
                    <div className="flex justify-between items-center">
                      <Label className="text-base">Galeria de Fotos</Label>
                      <Button type="button" size="sm" onClick={adicionarFoto}>
                        Adicionar Foto
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {fotosUrls.map((url, index) => (
                        <div key={index} className="flex gap-2 items-start">
                          <Input
                            value={url}
                            onChange={(e) => {
                              const novasFotos = [...fotosUrls];
                              novasFotos[index] = e.target.value;
                              setFotosUrls(novasFotos);
                            }}
                            placeholder="URL da imagem"
                            className="flex-1"
                          />
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1 text-sm whitespace-nowrap">
                              <input
                                type="radio"
                                name="fotoPrincipal"
                                checked={fotoPrincipalIndex === index}
                                onChange={() => setFotoPrincipalIndex(index)}
                              />
                              Principal
                            </label>
                            {fotosUrls.length > 1 && (
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => removerFoto(index)}
                              >
                                Remover
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-3 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/minhas-contribuicoes')}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={salvando} className="flex-1">
                  <Save className="w-4 h-4 mr-2" />
                  {salvando ? 'Salvando...' : 'Salvar Correções'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
