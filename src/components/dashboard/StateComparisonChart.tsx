import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ProcessedData, MetricType, AgeGroup } from '@/types/aadhaar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StateComparisonChartProps {
  data: ProcessedData[];
  metric: MetricType;
  ageGroup: AgeGroup;
  onStateClick?: (state: string) => void;
  highlightedState?: string | null;
}

function getMetricValue(row: ProcessedData, metric: MetricType, ageGroup: AgeGroup): number {
  if (metric === 'enrolment') {
    if (ageGroup === '0-5') return row.age_0_5;
    if (ageGroup === '5-17') return row.age_5_17;
    if (ageGroup === '18+') return row.age_18_greater;
    return row.totalEnrolment;
  }
  if (metric === 'demographic') {
    if (ageGroup === '5-17') return row.demo_age_5_17;
    if (ageGroup === '18+') return row.demo_age_17_;
    return row.totalDemographic;
  }
  if (metric === 'biometric') {
    if (ageGroup === '5-17') return row.bio_age_5_17;
    if (ageGroup === '18+') return row.bio_age_17_;
    return row.totalBiometric;
  }
  return row.totalUpdates;
}

function formatNumber(num: number): string {
  if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

const metricLabels: Record<MetricType, string> = {
  enrolment: 'Enrolments',
  demographic: 'Demographic Updates',
  biometric: 'Biometric Updates',
  totalUpdates: 'Total Updates',
};

export function StateComparisonChart({ data, metric, ageGroup, onStateClick, highlightedState }: StateComparisonChartProps) {
  const [viewMode, setViewMode] = useState<'top' | 'least' | 'all'>('top');

  const chartData = (() => {
    let sorted = data
      .map(row => ({
        state: row.state_clean,
        value: getMetricValue(row, metric, ageGroup),
        ...row,
      }))
      .sort((a, b) => 
        viewMode === 'least' 
          ? a.value - b.value 
          : b.value - a.value
      );

    if (viewMode !== 'all') {
      sorted = sorted.slice(0, 10);
    }

    return sorted;
  })();

  const chartHeight = viewMode === 'all' ? Math.max(400, chartData.length * 35) : 400;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-card border rounded-xl p-3 shadow-card">
          <p className="font-semibold font-display text-foreground mb-2">{d.state}</p>
          <div className="space-y-1 text-sm">
            <p><span className="text-muted-foreground">Enrolments:</span> {formatNumber(d.totalEnrolment)}</p>
            <p><span className="text-muted-foreground">Demographic:</span> {formatNumber(d.totalDemographic)}</p>
            <p><span className="text-muted-foreground">Biometric:</span> {formatNumber(d.totalBiometric)}</p>
            <p><span className="text-muted-foreground">Update Ratio:</span> {d.updateToEnrolmentRatio?.toFixed(2) ?? 'N/A'}%</p>
          </div>
        </div>
      );
    }
    return null;
  };

  if (chartData.length === 0 || chartData.every(d => d.value === 0)) {
    return (
      <div className="bg-card rounded-2xl border shadow-card p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
        <h3 className="font-semibold font-display text-lg text-foreground mb-4">State-wise Comparison</h3>
        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
          No data available for the selected filters.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border shadow-card p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold font-display text-lg text-foreground">State-wise Comparison</h3>
          <p className="text-sm text-muted-foreground">{metricLabels[metric]} by state</p>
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

      <div style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 10, right: 30, left: 100, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={formatNumber}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <YAxis
              type="category"
              dataKey="state"
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 11 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              width={95}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.5)' }} />
            <Bar
              dataKey="value"
              radius={[0, 6, 6, 0]}
              cursor="pointer"
              onClick={(data) => onStateClick?.(data.state)}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.state}
                  fill={entry.state === highlightedState ? 'hsl(var(--accent))' : 'hsl(var(--primary))'}
                  className="transition-all duration-200"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="text-xs text-muted-foreground mt-4 italic">
        💡 {chartData[0]?.state} leads with {formatNumber(chartData[0]?.value)} {metricLabels[metric].toLowerCase()}.
      </p>
    </div>
  );
}
