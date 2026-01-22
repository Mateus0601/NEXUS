import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function ImportacaoTest() {
  return (
    <DashboardLayout>
      <div className="animate-slide-up">
        <h1 className="text-2xl font-bold text-foreground">Teste de Importação</h1>
        <p className="mt-2 text-muted-foreground">
          Se você está vendo isso, a página está funcionando!
        </p>
        <div className="mt-8 rounded-xl border border-border bg-card p-6">
          <p className="text-foreground">Conteúdo de teste</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
