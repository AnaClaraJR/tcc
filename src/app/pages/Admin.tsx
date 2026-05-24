/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Shield, Upload, Save } from 'lucide-react';
import { Button } from '../components/ui/button';
import { LoadingButton } from '../components/LoadingButton';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { CategoriaPatrimonio, ClassificacaoHistorica } from '../types/patrimonio';
import { toast } from 'sonner';
import { supabase } from '@/app/lib/supabase';

export function Admin() {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [descricaoCompleta, setDescricaoCompleta] = useState('');
  const [categoria, setCategoria] = useState<CategoriaPatrimonio | ''>('');
  const [classificacao, setClassificacao] = useState<ClassificacaoHistorica | ''>('');
  const [localizacao, setLocalizacao] = useState('');
  const [bairro, setBairro] = useState('');
  const [periodoHistorico, setPeriodoHistorico] = useState('');
  const [dataFundacao, setDataFundacao] = useState('');
  const [importanciaCultural, setImportanciaCultural] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categorias: CategoriaPatrimonio[] = [
    'Monumento',
    'Museu',
    'Prédio Histórico',
    'Espaço Cultural',
    'Igreja',
    'Marco Natural',
    'Estação Ferroviária',
  ];

  const classificacoes: ClassificacaoHistorica[] = [
    'Patrimônio Nacional',
    'Patrimônio Estadual',
    'Patrimônio Municipal',
    'Relevância Cultural',
  ];

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome || !descricao || !categoria || !classificacao || !localizacao) {
      toast.error('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('patrimonios')
        .insert([
          {
            nome,
            descricao,
            descricao_completa: descricaoCompleta,
            categoria,
            classificacao,
            localizacao,
            bairro,
            cidade: "Porto Velho", 
            periodo_historico: periodoHistorico,
            data_fundacao: dataFundacao,
            importancia_cultural: importanciaCultural,
            latitude: latitude ? parseFloat(latitude) : null,
            longitude: longitude ? parseFloat(longitude) : null,
            imagem: "https://images.unsplash.com/photo-1562165851-1a87c2b76576", 
            destaque: false,
          },
        ]);

      if (error) throw error;
      toast.success('Patrimônio cadastrado com sucesso no Acervo Rondoniense!');

      setNome('');
      setDescricao('');
      setDescricaoCompleta('');
      setCategoria('');
      setClassificacao('');
      setLocalizacao('');
      setBairro('');
      setPeriodoHistorico('');
      setDataFundacao('');
      setImportanciaCultural('');
      setLatitude('');
      setLongitude('');
      
    } catch (error: any) {
      toast.error('Erro ao salvar no banco de dados: ' + error.message);
      console.error('Erro Supabase:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-semibold">Área Administrativa</h1>
        </div>
        <p className="text-muted-foreground">
          Cadastro de novos patrimônios culturais
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cadastrar Novo Patrimônio</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="nome">
                Nome do Patrimônio <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Catedral Sagrado Coração de Jesus"
                className="mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="descricao">
                Descrição Resumida <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Breve descrição do patrimônio..."
                rows={2}
                className="mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="descricaoCompleta">Descrição Histórica Completa</Label>
              <Textarea
                id="descricaoCompleta"
                value={descricaoCompleta}
                onChange={(e) => setDescricaoCompleta(e.target.value)}
                placeholder="Descrição detalhada com informações históricas..."
                rows={6}
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="categoria">
                  Categoria <span className="text-destructive">*</span>
                </Label>
                <Select value={categoria} onValueChange={(value) => setCategoria(value as CategoriaPatrimonio)}>
                  <SelectTrigger id="categoria" className="mt-2">
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="classificacao">
                  Classificação Histórica <span className="text-destructive">*</span>
                </Label>
                <Select value={classificacao} onValueChange={(value) => setClassificacao(value as ClassificacaoHistorica)}>
                  <SelectTrigger id="classificacao" className="mt-2">
                    <SelectValue placeholder="Selecione uma classificação" />
                  </SelectTrigger>
                  <SelectContent>
                    {classificacoes.map((class_) => (
                      <SelectItem key={class_} value={class_}>
                        {class_}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="localizacao">
                  Endereço/Localização <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="localizacao"
                  type="text"
                  value={localizacao}
                  onChange={(e) => setLocalizacao(e.target.value)}
                  placeholder="Ex: Rua José de Alencar, 2674"
                  className="mt-2"
                  required
                />
              </div>

              <div>
                <Label htmlFor="bairro">Bairro</Label>
                <Input
                  id="bairro"
                  type="text"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  placeholder="Ex: Centro"
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="periodo">Período Histórico</Label>
                <Input
                  id="periodo"
                  type="text"
                  value={periodoHistorico}
                  onChange={(e) => setPeriodoHistorico(e.target.value)}
                  placeholder="Ex: Início do século XX"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="dataFundacao">Data de Fundação</Label>
                <Input
                  id="dataFundacao"
                  type="text"
                  value={dataFundacao}
                  onChange={(e) => setDataFundacao(e.target.value)}
                  placeholder="Ex: 1917"
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="importancia">Importância Cultural</Label>
              <Textarea
                id="importancia"
                value={importanciaCultural}
                onChange={(e) => setImportanciaCultural(e.target.value)}
                placeholder="Descreva a importância cultural e histórica..."
                rows={3}
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="latitude">Latitude (coordenadas GPS)</Label>
                <Input
                  id="latitude"
                  type="text"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="Ex: -8.7608"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="longitude">Longitude (coordenadas GPS)</Label>
                <Input
                  id="longitude"
                  type="text"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="Ex: -63.8998"
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="imagens">Imagens</Label>
              <div className="mt-2 border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Clique para selecionar imagens ou arraste e solte aqui
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Formatos aceitos: JPG, PNG (máx. 5MB cada)
                </p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <LoadingButton
                type="submit"
                loading={isSubmitting}
                className="flex-1 md:flex-none"
              >
                <Save className="w-4 h-4 mr-2" />
                {isSubmitting ? 'Cadastrando...' : 'Cadastrar Patrimônio'}
              </LoadingButton>
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}