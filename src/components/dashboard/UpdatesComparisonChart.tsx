import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ProcessedData } from '@/types/aadhaar';
import { Button } from '@/components/ui/button';

interface UpdatesComparisonChartProps {
  data: ProcessedData[];
}

export function UpdatesComparisonChart({ data }: UpdatesComparisonChartProps) {
  const [viewMode, setViewMode] = useState<'top' | 'least' | 'all'>('top');

  const chartData = (() => {
    let sorted = data
      .slice()
      .sort((a, b) => 
        viewMode === 'least'
          ? (a.demo_age_17_ + a.bio_age_17_) - (b.demo_age_17_ + b.bio_age_17_)
          : (b.demo_age_17_ + b.bio_age_17_) - (a.demo_age_17_ + a.bio_age_17_)
      );

    if (viewMode !== 'all') {
      sorted = sorted.slice(0, 10);
    }

    return sorted.map(row => {
      const total = row.demo_age_17_ + row.bio_age_17_ || 1;
      return {
        state: row.state_clean,
        demographic: (row.demo_age_17_ / total) * 100,
        biometric: (row.bio_age_17_ / total) * 100,
        demoRaw: row.demo_age_17_,
        bioRaw: row.bio_age_17_,
      };
    });
  })();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-card border rounded-xl p-3 shadow-card">
          <p className="font-semibold font-display text-foreground mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <p style={{ color: 'hsl(var(--chart-3))' }}>
              Demographic: {d.demographic.toFixed(1)}% ({d.demoRaw.toLocaleString()})
            </p>
            <p style={{ color: 'hsl(var(--chart-2))' }}>
              Biometric: {d.biometric.toFixed(1)}% ({d.bioRaw.toLocaleString()})
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const avgDemo = chartData.reduce((a, b) => a + b.demographic, 0) / chartData.length;
  const updateType = avgDemo > 50 ? 'Demographic' : 'Biometric';

  return (
    <div className="bg-card rounded-2xl border shadow-card p-6 animate-slide-up" style={{ animationDelay: '400ms' }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold font-display text-lg text-foreground">Demographic vs Biometric Updates</h3>
          <p className="text-sm text-muted-foreground">Update type distribution for adults (18+)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={viewMode === 'top' ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode('top')}
            className="text-xs"
          >
            Top 10
          </Button>
          <Button
            variant={viewMode === 'least' ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode('least')}
            className="text-xs"
          >
            Least 10
          </Button>
          <Button
            variant={viewMode === 'all' ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode('all')}
            className="text-xs"
          >
            All States
          </Button>
        </div>
      </div>

      <div className={viewMode === 'all' ? "overflow-x-auto" : ""}>
        <div className={viewMode === 'all' ? "min-w-[1200px]" : ""} style={{ height: 350 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis
                dataKey="state"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={80}
                axisLine={{ stroke: 'hsl(var(--border))' }}
              />
              <YAxis
                tickFormatter={(v) => `${v}%`}
                domain={[0, 100]}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.5)' }} />
              <Legend
                wrapperStyle={{ paddingTop: 20 }}
                formatter={(value) => <span className="text-sm text-foreground capitalize">{value} Updates</span>}
              />
              <Bar dataKey="demographic" stackId="a" fill="hsl(var(--chart-3))" radius={[0, 0, 0, 0]} />
              <Bar dataKey="biometric" stackId="a" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {viewMode === 'all' && (
        <p className="text-xs text-muted-foreground mt-2 italic">
          ← Scroll horizontally to see all states →
        </p>
      )}

      <p className="text-xs text-muted-foreground mt-2 italic">
        💡 {updateType} updates dominate on average ({avgDemo > 50 ? avgDemo.toFixed(0) : (100 - avgDemo).toFixed(0)}%).
      </p>
    </div>
  );
}
