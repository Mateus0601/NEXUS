import { Database, Users, FileText, Activity } from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { AreaChartComponent } from "@/components/dashboard/AreaChart";
import { DataTable } from "@/components/dashboard/DataTable";
import { QuickStats } from "@/components/dashboard/QuickStats";

const Index = () => {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="ml-64 flex flex-1 flex-col">
        <Header />

        <main className="flex-1 p-6">
          {/* Page Title */}
          <div className="mb-8 animate-slide-up">
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="mt-1 text-muted-foreground">
              Visão geral do sistema de banco de dados
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
              <MetricCard
                title="Total de Registros"
                value="45.892"
                change={{ value: "+12.5%", positive: true }}
                icon={Database}
                variant="primary"
              />
            </div>
            <div className="animate-slide-up" style={{ animationDelay: "0.15s" }}>
              <MetricCard
                title="Usuários Ativos"
                value="1.247"
                change={{ value: "+8.2%", positive: true }}
                icon={Users}
                variant="success"
              />
            </div>
            <div className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <MetricCard
                title="Cadastros Hoje"
                value="328"
                change={{ value: "-3.1%", positive: false }}
                icon={FileText}
                variant="warning"
              />
            </div>
            <div className="animate-slide-up" style={{ animationDelay: "0.25s" }}>
              <MetricCard
                title="Operações/min"
                value="892"
                change={{ value: "+24.7%", positive: true }}
                icon={Activity}
                variant="default"
              />
            </div>
          </div>

          {/* Charts and Stats Row */}
          <div className="mb-8 grid gap-6 lg:grid-cols-3">
            <div className="animate-slide-up lg:col-span-2" style={{ animationDelay: "0.3s" }}>
              <AreaChartComponent />
            </div>
            <div className="animate-slide-up" style={{ animationDelay: "0.35s" }}>
              <QuickStats />
            </div>
          </div>

          {/* Data Table */}
          <div className="animate-slide-up" style={{ animationDelay: "0.4s" }}>
            <DataTable />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;