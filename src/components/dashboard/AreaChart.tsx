import { Area, AreaChart as RechartsAreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const data = [
  { month: "Jan", cadastros: 186, acessos: 305 },
  { month: "Fev", cadastros: 305, acessos: 420 },
  { month: "Mar", cadastros: 237, acessos: 380 },
  { month: "Abr", cadastros: 273, acessos: 410 },
  { month: "Mai", cadastros: 409, acessos: 520 },
  { month: "Jun", cadastros: 514, acessos: 610 },
  { month: "Jul", cadastros: 480, acessos: 590 },
];

export function AreaChartComponent() {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Atividade do Sistema</h3>
          <p className="text-sm text-muted-foreground">Cadastros e acessos mensais</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-primary" />
            <span className="text-sm text-muted-foreground">Cadastros</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-primary/40" />
            <span className="text-sm text-muted-foreground">Acessos</span>
          </div>
        </div>
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsAreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCadastros" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(187, 94%, 43%)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="hsl(187, 94%, 43%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorAcessos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(187, 94%, 43%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(187, 94%, 43%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsl(240, 6%, 18%)" 
              vertical={false}
            />
            <XAxis 
              dataKey="month" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(240, 10%, 7%)',
                border: '1px solid hsl(240, 6%, 18%)',
                borderRadius: '8px',
                boxShadow: '0 4px 24px hsl(0, 0%, 0%, 0.4)',
              }}
              labelStyle={{ color: 'hsl(210, 40%, 98%)', fontWeight: 600 }}
              itemStyle={{ color: 'hsl(215, 20%, 65%)' }}
            />
            <Area
              type="monotone"
              dataKey="acessos"
              stroke="hsl(187, 94%, 43%)"
              strokeOpacity={0.5}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorAcessos)"
            />
            <Area
              type="monotone"
              dataKey="cadastros"
              stroke="hsl(187, 94%, 43%)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorCadastros)"
            />
          </RechartsAreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}