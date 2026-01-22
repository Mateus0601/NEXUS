import { Activity, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatItem {
  icon: React.ElementType;
  label: string;
  value: string;
  variant: "primary" | "success" | "warning" | "muted";
}

const stats: StatItem[] = [
  { icon: Activity, label: "Uptime", value: "99.9%", variant: "success" },
  { icon: Clock, label: "Tempo resposta", value: "45ms", variant: "primary" },
  { icon: CheckCircle2, label: "Queries hoje", value: "12.4k", variant: "muted" },
  { icon: AlertCircle, label: "Erros", value: "0.02%", variant: "warning" },
];

export function QuickStats() {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted-foreground">
        Status do Sistema
      </h3>
      <div className="space-y-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg",
                  stat.variant === "primary" && "bg-primary/10 text-primary",
                  stat.variant === "success" && "bg-success/10 text-success",
                  stat.variant === "warning" && "bg-warning/10 text-warning",
                  stat.variant === "muted" && "bg-muted text-muted-foreground"
                )}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </div>
              <span className={cn(
                "text-sm font-semibold",
                stat.variant === "primary" && "text-primary",
                stat.variant === "success" && "text-success",
                stat.variant === "warning" && "text-warning",
                stat.variant === "muted" && "text-foreground"
              )}>
                {stat.value}
              </span>
            </div>
          );
        })}
      </div>
      
      {/* Status Indicator */}
      <div className="mt-6 flex items-center gap-2 rounded-lg bg-success/5 px-4 py-3">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
        </span>
        <span className="text-sm text-success">Todos os sistemas operacionais</span>
      </div>
    </div>
  );
}