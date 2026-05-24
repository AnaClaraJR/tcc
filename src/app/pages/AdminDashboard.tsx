/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from 'react';
import { Shield, Loader2, CheckCircle, XCircle, AlertCircle, Eye, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '@/app/lib/supabase';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../components/ui/sheet';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [solicitacoes, setSolicitacoes] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [solicitacaoAtiva, setSolicitacaoAtiva] = useState<any>(null);
  const [editDescricao, setEditDescricao] = useState('');
  const [editReferencias, setEditReferencias] = useState('');
  const [editAutor, setEditAutor] = useState('');
  const [editEstadoConservacao, setEditEstadoConservacao] = useState('');
  const [feedbackRevisao, setFeedbackRevisao] = useState('');
  const [motivoRejeicao, setMotivoRejeicao] = useState('');

  const carregarSolicitacoes = async () => {
    setCarregando(true);
    const { data, error } = await supabase.from('solicitacoes_patrimonio').select('*');
    if (error) toast.error("Erro ao carregar");
    else setSolicitacoes(data || []);
    setCarregando(false);
  };

// eslint-disable-next-line react-hooks/set-state-in-effect
useEffect(() => { carregarSolicitacoes(); }, []);

  const abrirDetalhes = (item: any) => {
    setSolicitacaoAtiva(item);
    setEditDescricao(item.descricao_historica || '');
    setEditReferencias(item.referencias || '');           
    setEditAutor(item.autor_nome || '');                   
    setEditEstadoConservacao(item.estado_conservacao || ''); 
    setFeedbackRevisao('');
    setSheetOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'aprovado': return 'bg-green-100 text-green-800';
      case 'rejeitado': return 'bg-red-100 text-red-800';
      case 'revisao': return 'bg-amber-100 text-amber-800';
      default: return 'bg-yellow-100 text-yellow-800'; 
    }
  };

  const handleAprovar = async () => {
    if (!solicitacaoAtiva) return;
    setProcessando(true);
    
    try {
      const fotosFormatadas = Array.isArray(solicitacaoAtiva.fotos_sugeridas)
        ? solicitacaoAtiva.fotos_sugeridas.map((f: any) => ({
            url_imagem: f.url_imagem || f.url,
            legenda: f.legenda || '',
            e_principal: f.e_principal || false
          }))
        : [];

      const tipoAcaoFormatado = (solicitacaoAtiva.tipo_acao || 'CRIAR').toUpperCase();

      const { error } = await supabase
        .from('solicitacoes_patrimonio')
        .update({ 
          status: 'aprovado', 
          feedback_admin: feedbackRevisao,
          nome: solicitacaoAtiva.nome,
          descricao_historica: editDescricao,
          estado_conservacao: editEstadoConservacao,
          referencias: editReferencias,
          autor_nome: editAutor,
          fotos_sugeridas: fotosFormatadas,
          tipo_acao: tipoAcaoFormatado 
        })
        .eq('id', solicitacaoAtiva.id);
      
      if (error) throw error;
      
      toast.success("Patrimônio aprovado e publicado com sucesso!");
      setSheetOpen(false);
      carregarSolicitacoes();
    } catch (error: any) {
      console.error("Erro ao aprovar:", error);
      toast.error("Erro ao aprovar: " + (error.message || "Erro interno"));
    } finally {
      setProcessando(false);
    }
  };

  const handleRejeitar = async () => {
    setProcessando(true);
    const { error } = await supabase.from('solicitacoes_patrimonio')
      .update({ status: 'rejeitado', motivo_rejeicao: motivoRejeicao })
      .eq('id', solicitacaoAtiva.id);
    
    if (error) toast.error("Erro ao rejeitar");
    else { toast.success("Rejeitado"); setSheetOpen(false); carregarSolicitacoes(); }
    setProcessando(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Painel de Moderação</CardTitle>
          <CardDescription>Revise as sugestões enviadas pelos colaboradores</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {solicitacoes.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.nome}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(item.status)}>{item.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" onClick={() => abrirDetalhes(item)}><Eye className="w-4 h-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="overflow-y-auto w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Revisar Sugestão</SheetTitle>
          </SheetHeader>
          
          {solicitacaoAtiva && (
            <div className="space-y-6 mt-6">
              <div>
                <Label>Nome do Patrimônio</Label>
                <p className="p-2 bg-slate-100 rounded text-sm">{solicitacaoAtiva.nome}</p>
              </div>

              {/* Fotos */}
              {solicitacaoAtiva.fotos_sugeridas && (
                <div>
                  <Label>Fotos Sugeridas</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {solicitacaoAtiva.fotos_sugeridas.map((f: any, i: number) => (
                      <img key={i} src={f.url} className="rounded w-full h-20 object-cover" />
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>História e Descrição</Label>
                <Textarea value={editDescricao} onChange={(e) => setEditDescricao(e.target.value)} rows={4} />
              </div>

              <div className="space-y-2">
                <Label>Referências</Label>
                <Input value={editReferencias} onChange={(e) => setEditReferencias(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Autor/Colaborador</Label>
                <Input value={editAutor} onChange={(e) => setEditAutor(e.target.value)} />
              </div>

              {/* Ações */}
              <div className="space-y-3 pt-4 border-t">
                <Button onClick={handleAprovar} disabled={processando} className="w-full bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4 mr-2" /> Aprovar e Publicar
                </Button>
                
                <div className="space-y-1">
                   <Label className="text-xs text-muted-foreground">Feedback para ajustes:</Label>
                   <Textarea value={feedbackRevisao} onChange={(e) => setFeedbackRevisao(e.target.value)} placeholder="Motivo para solicitar ajustes..." />
                   <Button onClick={handleAprovar} variant="secondary" disabled={processando || !feedbackRevisao} className="w-full">
                     <AlertCircle className="w-4 h-4 mr-2" /> Solicitar Ajustes
                   </Button>
                </div>

                <div className="space-y-1">
                   <Label className="text-xs text-muted-foreground">Motivo da rejeição:</Label>
                   <Textarea value={motivoRejeicao} onChange={(e) => setMotivoRejeicao(e.target.value)} placeholder="Motivo da rejeição..." />
                   <Button onClick={handleRejeitar} variant="destructive" disabled={processando || !motivoRejeicao} className="w-full">
                     <XCircle className="w-4 h-4 mr-2" /> Rejeitar Proposta
                   </Button>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}