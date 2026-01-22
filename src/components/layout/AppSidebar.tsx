import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  FileText,
  BarChart3,
  LogOut,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: Plus, label: 'Novo Cadastro', href: '/cadastro' },
  { icon: FileText, label: 'Atendimentos', href: '/atendimentos' },
  { icon: BarChart3, label: 'Relatórios', href: '/relatorios' },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const initials = user?.email?.substring(0, 2).toUpperCase() || 'US';

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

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
          <NavButton 
            key={item.href} 
            item={item} 
            active={location.pathname === item.href}
          />
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="border-t border-border p-4">
        <button
          onClick={handleSignOut}
          className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-secondary hover:text-foreground"
        >
          <LogOut className="h-5 w-5" />
          <span>Sair</span>
        </button>
      </div>

      {/* User Profile */}
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3 transition-colors hover:bg-secondary">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20">
            <span className="text-sm font-medium text-primary">{initials}</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-foreground">
              {user?.user_metadata?.nome || 'Usuário'}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NavButton({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  
  return (
    <Link
      to={item.href}
      className={cn(
        'group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
        active
          ? 'bg-primary/10 text-primary glow-primary'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      )}
    >
      <Icon className={cn(
        'h-5 w-5 transition-colors',
        active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
      )} />
      <span className="flex-1 text-left">{item.label}</span>
    </Link>
  );
}
