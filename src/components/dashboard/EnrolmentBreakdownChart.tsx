import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ProcessedData } from '@/types/aadhaar';
import { Button } from '@/components/ui/button';

interface EnrolmentBreakdownChartProps {
  data: ProcessedData[];
  highlightedState?: string | null;
}

function formatNumber(num: number): string {
  if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function EnrolmentBreakdownChart({ data, highlightedState }: EnrolmentBreakdownChartProps) {
  const [showPercentage, setShowPercentage] = useState(false);
  const [viewMode, setViewMode] = useState<'top' | 'least' | 'all'>('top');

  const chartData = (() => {
    let sorted = data.slice().sort((a, b) => 
      viewMode === 'least' 
        ? a.totalEnrolment - b.totalEnrolment 
        : b.totalEnrolment - a.totalEnrolment
    );
    
    if (viewMode !== 'all') {
      sorted = sorted.slice(0, 10);
    }
    
    return sorted.map(row => {
      if (showPercentage) {
        const total = row.totalEnrolment || 1;
        return {
          state: row.state_clean,
          '0-5': (row.age_0_5 / total) * 100,
          '5-17': (row.age_5_17 / total) * 100,
          '18+': (row.age_18_greater / total) * 100,
        };
      }
      return {
        state: row.state_clean,
        '0-5': row.age_0_5,
        '5-17': row.age_5_17,
        '18+': row.age_18_greater,
      };
    });
  })();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-xl p-3 shadow-card">
          <p className="font-semibold font-display text-foreground mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            {payload.map((entry: any) => (
              <p key={entry.name} style={{ color: entry.fill }}>
                <span className="text-muted-foreground">{entry.name}:</span>{' '}
                {showPercentage ? `${entry.value.toFixed(1)}%` : formatNumber(entry.value)}
              </p>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const maxEnrolment = Math.max(...data.map(d => d.totalEnrolment));
  const dominantGroup = data.reduce((acc, d) => acc + d.age_18_greater, 0) > 
    data.reduce((acc, d) => acc + d.age_0_5 + d.age_5_17, 0) ? '18+' : 'children (0-17)';

  return (
    <div className="bg-card rounded-2xl border shadow-card p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold font-display text-lg text-foreground">Age-wise Enrolment Breakdown</h3>
          <p className="text-sm text-muted-foreground">Distribution across age groups by state</p>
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPercentage(!showPercentage)}
            className="text-xs"
          >
            {showPercentage ? 'Absolute' : 'Percentage'}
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
                tickFormatter={showPercentage ? (v) => `${v}%` : formatNumber}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.5)' }} />
              <Legend
                wrapperStyle={{ paddingTop: 20 }}
                formatter={(value) => <span className="text-sm text-foreground">{value} years</span>}
              />
              <Bar dataKey="0-5" stackId="a" fill="hsl(var(--chart-4))" radius={[0, 0, 0, 0]} />
              <Bar dataKey="5-17" stackId="a" fill="hsl(var(--chart-3))" radius={[0, 0, 0, 0]} />
              <Bar dataKey="18+" stackId="a" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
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
        💡 Adults ({dominantGroup}) represent the majority of Aadhaar enrolments across states.
      </p>
    </div>
  );
}
