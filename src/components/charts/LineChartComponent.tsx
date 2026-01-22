import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface LineChartComponentProps {
  data: { name: string; value: number }[];
  title: string;
  subtitle?: string;
}

export function LineChartComponent({ data, title, subtitle }: LineChartComponentProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(187, 94%, 43%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(187, 94%, 43%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsl(240, 6%, 18%)" 
              vertical={false}
            />
            <XAxis 
              dataKey="name" 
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
              }}
              labelStyle={{ color: 'hsl(210, 40%, 98%)', fontWeight: 600 }}
              itemStyle={{ color: 'hsl(215, 20%, 65%)' }}
            />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="hsl(187, 94%, 43%)" 
              strokeWidth={3}
              dot={{ fill: 'hsl(187, 94%, 43%)', strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, stroke: 'hsl(187, 94%, 43%)', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
