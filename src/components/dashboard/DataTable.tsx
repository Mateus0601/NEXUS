import { MoreHorizontal, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface DataRow {
  id: string;
  name: string;
  type: string;
  status: "active" | "pending" | "inactive";
  records: number;
  lastUpdate: string;
}

const data: DataRow[] = [
  { id: "TBL001", name: "Clientes", type: "Tabela Principal", status: "active", records: 2847, lastUpdate: "Há 5 min" },
  { id: "TBL002", name: "Produtos", type: "Catálogo", status: "active", records: 1563, lastUpdate: "Há 12 min" },
  { id: "TBL003", name: "Pedidos", type: "Transações", status: "pending", records: 892, lastUpdate: "Há 1 hora" },
  { id: "TBL004", name: "Fornecedores", type: "Cadastro", status: "active", records: 234, lastUpdate: "Há 3 horas" },
  { id: "TBL005", name: "Estoque", type: "Inventário", status: "inactive", records: 4521, lastUpdate: "Ontem" },
];

const statusConfig = {
  active: { label: "Ativo", className: "bg-success/10 text-success border-success/20" },
  pending: { label: "Pendente", className: "bg-warning/10 text-warning border-warning/20" },
  inactive: { label: "Inativo", className: "bg-muted text-muted-foreground border-border" },
};

export function DataTable() {
  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border p-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Tabelas Recentes</h3>
          <p className="text-sm text-muted-foreground">Últimas tabelas acessadas no sistema</p>
        </div>
        <Button variant="ghost" className="gap-2 text-primary hover:bg-primary/10 hover:text-primary">
          Ver todas
          <ExternalLink className="h-4 w-4" />
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">ID</th>
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Nome</th>
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Tipo</th>
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Registros</th>
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Atualização</th>
              <th className="px-6 py-4 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row) => (
              <tr 
                key={row.id} 
                className="group transition-colors hover:bg-muted/30"
              >
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="font-mono text-sm text-muted-foreground">{row.id}</span>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="font-medium text-foreground">{row.name}</span>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="text-sm text-muted-foreground">{row.type}</span>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                    statusConfig[row.status].className
                  )}>
                    {statusConfig[row.status].label}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="text-sm text-foreground">{row.records.toLocaleString()}</span>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="text-sm text-muted-foreground">{row.lastUpdate}</span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-muted-foreground opacity-0 transition-opacity hover:bg-secondary hover:text-foreground group-hover:opacity-100"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}