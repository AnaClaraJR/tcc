import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Plus, FileText, Clock, CheckCircle2, AlertCircle, XCircle, Edit } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '@/app/lib/supabase';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Skeleton } from '../components/ui/skeleton';

interface Solicitacao {
  id: string;
  tipo_acao: 'criar' | 'atualizar';
  nome: string;
  status: 'pendente' | 'aprovado' | 'revisao' | 'rejeitado';
  feedback_admin?: string;
  motivo_rejeicao?: string;
  criado_em: string;
  analisado_em?: string;
}

export function MinhasContribuicoes() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);

async function fetchSolicitacoes() { try {
      setLoading(true);
      const { data, error } = await supabase
        .from('solicitacoes_patrimonio')
        .select('*')
        .eq('usuario_id', user?.id)
        .order('criado_em', { ascending: false });

      if (error) throw error;
      setSolicitacoes(data || []);
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error);
    } finally {
      setLoading(false);
    } }

useEffect(() => {
  if (user) {
    fetchSolicitacoes();
  }
}, [user, authLoading, navigate]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      fetchSolicitacoes();
    }
  }, [user, authLoading, navigate]);

  const getStatusConfig = (status: Solicitacao['status']) => {
    const configs = {
      pendente: {
        label: 'Pendente',
        icon: Clock,
        variant: 'secondary' as const,
        color: 'text-yellow-600',
        bg: 'bg-yellow-50',
      },
      aprovado: {
        label: 'Aprovado',
        icon: CheckCircle2,
        variant: 'default' as const,
        color: 'text-green-600',
        bg: 'bg-green-50',
      },
      revisao: {
        label: 'Em Revisão',
        icon: AlertCircle,
        variant: 'secondary' as const,
        color: 'text-orange-600',
        bg: 'bg-orange-50',
      },
      rejeitado: {
        label: 'Rejeitado',
        icon: XCircle,
        variant: 'destructive' as const,
        color: 'text-red-600',
        bg: 'bg-red-50',
      },
    };
    return configs[status];
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Minhas Contribuições</h1>
          <p className="text-muted-foreground">
            Acompanhe o status das suas sugestões de patrimônios
          </p>
        </div>
        <Button onClick={() => navigate('/nova-sugestao')} size="lg">
          <Plus className="w-4 h-4 mr-2" />
          Nova Sugestão
        </Button>
      </div>

      {solicitacoes.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma sugestão enviada</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Você ainda não enviou nenhuma sugestão de patrimônio. Comece a contribuir agora!
            </p>
            <Button onClick={() => navigate('/nova-sugestao')}>
              <Plus className="w-4 h-4 mr-2" />
              Enviar Primeira Sugestão
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {solicitacoes.map((solicitacao) => {
            const statusConfig = getStatusConfig(solicitacao.status);
            const StatusIcon = statusConfig.icon;

            return (
              <Card key={solicitacao.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl">{solicitacao.nome}</CardTitle>
                        <Badge variant={statusConfig.variant} className="flex items-center gap-1">
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.label}
                        </Badge>
                      </div>
                      <CardDescription>
                        Tipo: {solicitacao.tipo_acao === 'criar' ? 'Novo patrimônio' : 'Atualização'}
                        {' · '}
                        Enviado em {new Date(solicitacao.criado_em).toLocaleDateString('pt-BR')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                {solicitacao.status === 'revisao' && solicitacao.feedback_admin && (
                  <CardContent>
                    <Alert className="bg-orange-50 border-orange-200">
                      <AlertCircle className="h-4 w-4 text-orange-600" />
                      <AlertDescription>
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <p className="font-semibold text-orange-900 mb-1">
                              Solicitação de ajustes do administrador:
                            </p>
                            <p className="text-orange-800">{solicitacao.feedback_admin}</p>
                          </div>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => navigate(`/editar-sugestao/${solicitacao.id}`)}
                            className="bg-orange-600 hover:bg-orange-700 whitespace-nowrap"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Corrigir Agora
                          </Button>
                        </div>
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                )}

                {solicitacao.status === 'rejeitado' && solicitacao.motivo_rejeicao && (
                  <CardContent>
                    <Alert variant="destructive">
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>
                        <p className="font-semibold mb-1">Motivo da rejeição:</p>
                        <p>{solicitacao.motivo_rejeicao}</p>
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                )}

                {solicitacao.status === 'aprovado' && solicitacao.analisado_em && (
                  <CardContent>
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <AlertDescription>
                        <p className="text-green-800">
                          Sugestão aprovada em {new Date(solicitacao.analisado_em).toLocaleDateString('pt-BR')}!
                          O patrimônio foi adicionado ao acervo.
                        </p>
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                )}
                {solicitacao.status === 'aprovado' && solicitacao.analisado_em && (
                  <CardContent>
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <AlertDescription>
                        <p className="text-green-800 font-semibold mb-1">
                          Sugestão aprovada em {new Date(solicitacao.analisado_em).toLocaleDateString('pt-BR')}!
                        </p>
                        <p className="text-green-700 text-sm">O patrimônio foi atualizado no acervo público.</p>
                        
                        {solicitacao.feedback_admin && (
                          <div className="mt-3 pt-3 border-t border-green-200">
                            <p className="text-xs uppercase tracking-wider text-green-600 font-bold mb-1">Nota da Curadoria</p>
                            <p className="text-sm text-green-800 italic">"{solicitacao.feedback_admin}"</p>
                          </div>
                        )}
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
