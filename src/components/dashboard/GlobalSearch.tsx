import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GlobalSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function GlobalSearch({ value, onChange }: GlobalSearchProps) {
  return (
    <div className="bg-card rounded-2xl border shadow-card p-4 sm:p-6 animate-slide-up">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search states across all data..."
            value={value}
            onChange={e => onChange(e.target.value)}
            className="pl-12 pr-10 h-12 text-base bg-secondary border-0 rounded-xl"
          />
          {value && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
              onClick={() => onChange('')}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
