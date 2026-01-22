import { Database, Users, FileText, Clock, AlertTriangle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { useEstatisticas, useAtendimentos } from '@/hooks/useAtendimentos';
import { formatDate } from '@/utils/validators';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ExternalLink, Loader2 } from 'lucide-react';

const statusConfig = {
  'Pendente': { className: 'bg-warning/10 text-warning border-warning/20' },
  'Em Andamento': { className: 'bg-primary/10 text-primary border-primary/20' },
  'Concluído': { className: 'bg-success/10 text-success border-success/20' },
  'Cancelado': { className: 'bg-muted text-muted-foreground border-border' },
};

export default function Dashboard() {
  const { data: estatisticas, isLoading: loadingStats } = useEstatisticas();
  const { atendimentos, isLoading: loadingAtendimentos } = useAtendimentos();

  const recentAtendimentos = atendimentos.slice(0, 5);
  const pendenciasUrgentes = atendimentos.filter(a => {
    if (a.status !== 'Pendente') return false;
    const dataSolicitacao = new Date(a.data_solicitacao);
    const hoje = new Date();
    const diasPendente = Math.floor((hoje.getTime() - dataSolicitacao.getTime()) / (1000 * 60 * 60 * 24));
    return diasPendente > 7;
  });

  const isLoading = loadingStats || loadingAtendimentos;

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Page Title */}
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Visão geral do sistema de atendimentos
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <MetricCard
            title="Total de Atendimentos"
            value={estatisticas?.total.toString() || '0'}
            icon={Database}
            variant="primary"
          />
        </div>
        <div className="animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <MetricCard
            title="Pendentes"
            value={estatisticas?.pendentes.toString() || '0'}
            icon={Clock}
            variant="warning"
          />
        </div>
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <MetricCard
            title="Em Andamento"
            value={estatisticas?.emAndamento.toString() || '0'}
            icon={Users}
            variant="default"
          />
        </div>
        <div className="animate-slide-up" style={{ animationDelay: '0.25s' }}>
          <MetricCard
            title="Concluídos"
            value={estatisticas?.concluidos.toString() || '0'}
            icon={FileText}
            variant="success"
          />
        </div>
      </div>

      {/* Alerts */}
      {pendenciasUrgentes.length > 0 && (
        <div className="mb-8 animate-slide-up rounded-xl border border-warning/30 bg-warning/10 p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-warning" />
            <div>
              <p className="font-medium text-warning">Pendências Urgentes</p>
              <p className="text-sm text-muted-foreground">
                {pendenciasUrgentes.length} atendimento(s) pendente(s) há mais de 7 dias
              </p>
            </div>
            <Link to="/atendimentos?status=Pendente" className="ml-auto">
              <Button variant="outline">Ver Pendências</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Recent Table */}
      <div className="animate-slide-up rounded-xl border border-border bg-card" style={{ animationDelay: '0.45s' }}>
        <div className="flex items-center justify-between border-b border-border p-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Atendimentos Recentes</h3>
            <p className="text-sm text-muted-foreground">Últimos registros cadastrados</p>
          </div>
          <Link to="/atendimentos">
            <Button variant="ghost" className="gap-2 text-primary hover:bg-primary/10 hover:text-primary">
              Ver todos
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Nome</th>
                <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Serviço</th>
                <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentAtendimentos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    Nenhum atendimento cadastrado
                  </td>
                </tr>
              ) : (
                recentAtendimentos.map((a) => (
                  <tr key={a.id} className="group transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="font-medium text-foreground">{a.nome_completo}</span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="text-sm text-muted-foreground">{a.tipo_servico}</span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={cn(
                        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                        statusConfig[a.status].className
                      )}>
                        {a.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="text-sm text-muted-foreground">{formatDate(a.data_solicitacao)}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
