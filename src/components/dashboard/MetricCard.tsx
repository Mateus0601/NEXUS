import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change?: {
    value: string;
    positive: boolean;
  };
  icon: LucideIcon;
  variant?: "default" | "primary" | "success" | "warning";
}

export function MetricCard({ 
  title, 
  value, 
  change, 
  icon: Icon,
  variant = "default" 
}: MetricCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/30 hover:shadow-lg">
      {/* Subtle glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      
      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
          
          {change && (
            <div className="flex items-center gap-1.5">
              {change.positive ? (
                <TrendingUp className="h-4 w-4 text-success" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive" />
              )}
              <span className={cn(
                "text-sm font-medium",
                change.positive ? "text-success" : "text-destructive"
              )}>
                {change.value}
              </span>
              <span className="text-sm text-muted-foreground">vs último mês</span>
            </div>
          )}
        </div>

        <div className={cn(
          "flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300",
          variant === "primary" && "bg-primary/10 text-primary group-hover:bg-primary/20",
          variant === "success" && "bg-success/10 text-success group-hover:bg-success/20",
          variant === "warning" && "bg-warning/10 text-warning group-hover:bg-warning/20",
          variant === "default" && "bg-muted text-muted-foreground group-hover:bg-muted/80"
        )}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}