import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';

interface PolarChartProps {
  data: { name: string; value: number }[];
  title: string;
  subtitle?: string;
}

export function PolarChart({ data, title, subtitle }: PolarChartProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="80%">
            <PolarGrid stroke="hsl(240, 6%, 18%)" />
            <PolarAngleAxis 
              dataKey="name" 
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }}
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 'auto']}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 10 }}
            />
            <Radar
              name="Atendimentos"
              dataKey="value"
              stroke="hsl(187, 94%, 43%)"
              fill="hsl(187, 94%, 43%)"
              fillOpacity={0.3}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(240, 10%, 7%)',
                border: '1px solid hsl(240, 6%, 18%)',
                borderRadius: '8px',
              }}
              labelStyle={{ color: 'hsl(210, 40%, 98%)', fontWeight: 600 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
