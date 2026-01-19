import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: ReactNode;
  variant: 'enrolment' | 'demographic' | 'biometric' | 'ratio';
  delay?: number;
}

const variantStyles = {
  enrolment: 'bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20',
  demographic: 'bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-transparent border-purple-500/20',
  biometric: 'bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border-accent/20',
  ratio: 'bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/20',
};

const iconStyles = {
  enrolment: 'bg-primary/15 text-primary',
  demographic: 'bg-purple-500/15 text-purple-600',
  biometric: 'bg-accent/15 text-accent',
  ratio: 'bg-amber-500/15 text-amber-600',
};

export function KPICard({ title, value, subtitle, icon, variant, delay = 0 }: KPICardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border p-6 shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1',
        variantStyles[variant],
        'animate-slide-up'
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <p className="text-3xl font-bold font-display tracking-tight text-foreground animate-number">
            {value}
          </p>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{subtitle}</p>
        </div>
        <div className={cn('rounded-xl p-3 shrink-0', iconStyles[variant])}>
          {icon}
        </div>
      </div>
      
      {/* Decorative element */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-gradient-to-br from-foreground/[0.02] to-transparent" />
    </div>
  );
}
