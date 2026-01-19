import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { FilterState, MetricType, AgeGroup } from '@/types/aadhaar';
import { Search, RotateCcw, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FilterPanelProps {
  states: string[];
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

const metricOptions: { value: MetricType; label: string }[] = [
  { value: 'enrolment', label: 'Enrolment' },
  { value: 'demographic', label: 'Demographic Updates' },
  { value: 'biometric', label: 'Biometric Updates' },
  { value: 'totalUpdates', label: 'Total Updates' },
];

const ageGroupOptions: { value: AgeGroup; label: string }[] = [
  { value: 'all', label: 'All Ages' },
  { value: '0-5', label: '0–5 years' },
  { value: '5-17', label: '5–17 years' },
  { value: '18+', label: '18+ years' },
];

export function FilterPanel({ states, filters, onFiltersChange }: FilterPanelProps) {
  const [stateSearch, setStateSearch] = useState('');
  const [statesExpanded, setStatesExpanded] = useState(true);

  const filteredStates = states.filter(state =>
    state.toLowerCase().includes(stateSearch.toLowerCase())
  );

  const toggleState = (state: string) => {
    const newSelected = filters.selectedStates.includes(state)
      ? filters.selectedStates.filter(s => s !== state)
      : [...filters.selectedStates, state];
    onFiltersChange({ ...filters, selectedStates: newSelected });
  };

  const selectAllStates = () => {
    onFiltersChange({ ...filters, selectedStates: [...states] });
  };

  const clearStates = () => {
    onFiltersChange({ ...filters, selectedStates: [] });
  };

  const resetFilters = () => {
    onFiltersChange({
      selectedStates: [],
      metric: 'enrolment',
      ageGroup: 'all',
    });
    setStateSearch('');
  };

  return (
    <div className="bg-card rounded-2xl border shadow-card p-5 space-y-5 animate-slide-up">
      <div className="flex items-center gap-2 text-foreground">
        <Filter className="w-4 h-4" />
        <h3 className="font-semibold font-display">Filters</h3>
      </div>

      {/* Metric Selector */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Metric
        </Label>
        <div className="flex flex-wrap gap-2">
          {metricOptions.map(option => (
            <button
              key={option.value}
              onClick={() => onFiltersChange({ ...filters, metric: option.value })}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                filters.metric === option.value
                  ? 'bg-primary text-primary-foreground shadow-soft'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Age Group Selector */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Age Group
        </Label>
        <div className="flex flex-wrap gap-2">
          {ageGroupOptions.map(option => (
            <button
              key={option.value}
              onClick={() => onFiltersChange({ ...filters, ageGroup: option.value })}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                filters.ageGroup === option.value
                  ? 'bg-primary text-primary-foreground shadow-soft'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* State Selector */}
      <div className="space-y-2">
        <button
          onClick={() => setStatesExpanded(!statesExpanded)}
          className="flex items-center justify-between w-full"
        >
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide cursor-pointer">
            States {filters.selectedStates.length > 0 && `(${filters.selectedStates.length})`}
          </Label>
          {statesExpanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </button>

        {statesExpanded && (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search states..."
                value={stateSearch}
                onChange={e => setStateSearch(e.target.value)}
                className="pl-9 bg-secondary border-0"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={selectAllStates} className="text-xs">
                Select All
              </Button>
              <Button variant="ghost" size="sm" onClick={clearStates} className="text-xs">
                Clear
              </Button>
            </div>

            <ScrollArea className="h-48">
              <div className="space-y-1 pr-3">
                {filteredStates.map(state => (
                  <label
                    key={state}
                    className={cn(
                      'flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors',
                      filters.selectedStates.includes(state)
                        ? 'bg-primary/10'
                        : 'hover:bg-secondary'
                    )}
                  >
                    <Checkbox
                      checked={filters.selectedStates.includes(state)}
                      onCheckedChange={() => toggleState(state)}
                    />
                    <span className="text-sm truncate">{state}</span>
                  </label>
                ))}
              </div>
            </ScrollArea>
          </>
        )}
      </div>

      {/* Selected States Pills */}
      {filters.selectedStates.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {filters.selectedStates.slice(0, 5).map(state => (
            <Badge
              key={state}
              variant="secondary"
              className="cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors"
              onClick={() => toggleState(state)}
            >
              {state} ×
            </Badge>
          ))}
          {filters.selectedStates.length > 5 && (
            <Badge variant="outline">+{filters.selectedStates.length - 5} more</Badge>
          )}
        </div>
      )}

      {/* Reset Button */}
      <Button
        variant="outline"
        onClick={resetFilters}
        className="w-full gap-2"
      >
        <RotateCcw className="w-4 h-4" />
        Reset Filters
      </Button>
    </div>
  );
}
