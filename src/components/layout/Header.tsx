import { Search, Bell, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur-lg">
      {/* Search */}
      <div className="relative max-w-md flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar atendimentos..."
          className="h-10 border-border bg-secondary/50 pl-10 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative h-10 w-10 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
        </Button>

        {/* New Entry Button */}
        <Link to="/cadastro">
          <Button className="h-10 gap-2 bg-primary px-4 text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:shadow-primary/25">
            <Plus className="h-4 w-4" />
            <span className="font-medium">Novo Cadastro</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
