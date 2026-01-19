import { RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
  isLoading: boolean;
  onRefresh: () => void;
  lastUpdated?: Date;
}

export function DashboardHeader({ isLoading, onRefresh, lastUpdated }: DashboardHeaderProps) {
  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-soft">
            <span className="text-primary-foreground font-bold text-lg">आ</span>
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-foreground">Aadhaar Insights</h1>
            <p className="text-xs text-muted-foreground">State-wise Enrolment & Update Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-muted-foreground hidden sm:block">
              Last synced: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <a
            href="https://docs.google.com/spreadsheets/d/1EJmImplLjOvigtOdinzu5AxZJpPUJKNqqaOWALMuD98/edit"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground">
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">View Source</span>
            </Button>
          </a>
        </div>
      </div>
    </header>
  );
}
