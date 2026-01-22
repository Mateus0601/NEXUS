import { 
  LayoutDashboard, 
  Database, 
  Users, 
  FileText, 
  Settings, 
  BarChart3,
  Layers,
  Bell
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  badge?: number;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: Database, label: "Banco de Dados" },
  { icon: Users, label: "Usuários", badge: 12 },
  { icon: FileText, label: "Cadastros" },
  { icon: BarChart3, label: "Relatórios" },
  { icon: Layers, label: "Integrações" },
];

const bottomItems: NavItem[] = [
  { icon: Bell, label: "Notificações", badge: 3 },
  { icon: Settings, label: "Configurações" },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-border px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 glow-primary">
          <Database className="h-5 w-5 text-primary" />
        </div>
        <span className="text-lg font-semibold text-foreground" translate="no">NEXUS</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Principal
        </p>
        {navItems.map((item) => (
          <NavButton key={item.label} item={item} />
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="border-t border-border p-4">
        {bottomItems.map((item) => (
          <NavButton key={item.label} item={item} />
        ))}
      </div>

      {/* User Profile */}
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3 transition-colors hover:bg-secondary">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20">
            <span className="text-sm font-medium text-primary">AD</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-foreground">Admin User</p>
            <p className="truncate text-xs text-muted-foreground">admin@sistema.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NavButton({ item }: { item: NavItem }) {
  const Icon = item.icon;
  
  return (
    <button
      className={cn(
        "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
        item.active
          ? "bg-primary/10 text-primary glow-primary"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      )}
    >
      <Icon className={cn(
        "h-5 w-5 transition-colors",
        item.active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
      )} />
      <span className="flex-1 text-left">{item.label}</span>
      {item.badge && (
        <span className={cn(
          "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium",
          item.active 
            ? "bg-primary text-primary-foreground" 
            : "bg-muted text-muted-foreground"
        )}>
          {item.badge}
        </span>
      )}
    </button>
  );
}