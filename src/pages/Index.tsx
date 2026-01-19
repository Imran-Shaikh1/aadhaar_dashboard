import { useState, useMemo } from 'react';
import { useAadhaarData, calculateKPIs } from '@/hooks/useAadhaarData';
import { FilterState } from '@/types/aadhaar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { KPICard } from '@/components/dashboard/KPICard';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { StateComparisonChart } from '@/components/dashboard/StateComparisonChart';
import { EnrolmentBreakdownChart } from '@/components/dashboard/EnrolmentBreakdownChart';
import { DemographicBreakdownChart } from '@/components/dashboard/DemographicBreakdownChart';
import { BiometricBreakdownChart } from '@/components/dashboard/BiometricBreakdownChart';
import { UpdatesComparisonChart } from '@/components/dashboard/UpdatesComparisonChart';
import { GlobalSearch } from '@/components/dashboard/GlobalSearch';
import { LoadingState } from '@/components/dashboard/LoadingState';
import { ErrorState } from '@/components/dashboard/ErrorState';
import { Users, FileText, Fingerprint, TrendingUp, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function formatLargeNumber(num: number): string {
  if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `${(num / 100000).toFixed(2)} L`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toLocaleString('en-IN');
}

const Index = () => {
  const { data, isLoading, error, refetch, dataUpdatedAt } = useAadhaarData();
  const [filters, setFilters] = useState<FilterState>({
    selectedStates: [],
    metric: 'enrolment',
    ageGroup: 'all',
  });
  const [highlightedState, setHighlightedState] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isFilterVisible, setIsFilterVisible] = useState(true);

  const filteredData = useMemo(() => {
    if (!data) return [];
    let result = data;
    
    // Apply state filter
    if (filters.selectedStates.length > 0) {
      result = result.filter(d => filters.selectedStates.includes(d.state_clean));
    }
    
    // Apply global search
    if (globalSearch.trim()) {
      const searchTerm = globalSearch.trim().toLowerCase();
      result = result.filter(d => d.state_clean.toLowerCase().includes(searchTerm));
    }
    
    return result;
  }, [data, filters.selectedStates, globalSearch]);

  const kpis = useMemo(() => {
    if (!filteredData.length) return null;
    return calculateKPIs(filteredData);
  }, [filteredData]);

  const allStates = useMemo(() => {
    if (!data) return [];
    return data.map(d => d.state_clean).sort();
  }, [data]);

  const handleStateClick = (state: string) => {
    setHighlightedState(prev => (prev === state ? null : state));
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={() => refetch()} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        isLoading={isLoading}
        onRefresh={() => refetch()}
        lastUpdated={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined}
      />

      <main className="container mx-auto px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Global Search at Top */}
        <GlobalSearch value={globalSearch} onChange={setGlobalSearch} />

        {/* KPI Cards */}
        {kpis && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <KPICard
              title="Total Enrolments"
              value={formatLargeNumber(kpis.totalEnrolments)}
              subtitle="Total Aadhaar enrolments across all selected states"
              icon={<Users className="w-5 h-5" />}
              variant="enrolment"
              delay={0}
            />
            <KPICard
              title="Demographic Updates"
              value={formatLargeNumber(kpis.totalDemographic)}
              subtitle="Name, address, DOB and other demographic changes"
              icon={<FileText className="w-5 h-5" />}
              variant="demographic"
              delay={100}
            />
            <KPICard
              title="Biometric Updates"
              value={formatLargeNumber(kpis.totalBiometric)}
              subtitle="Fingerprint and iris updates across states"
              icon={<Fingerprint className="w-5 h-5" />}
              variant="biometric"
              delay={200}
            />
            <KPICard
              title="Update Ratio"
              value={`${kpis.overallRatio.toFixed(2)}%`}
              subtitle="Adult updates as percentage of adult enrolments"
              icon={<TrendingUp className="w-5 h-5" />}
              variant="ratio"
              delay={300}
            />
          </section>
        )}

        {/* Main Content - Filter Panel and Charts */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:items-start">
          {/* Filter Toggle Button (visible when filter is hidden) */}
          {!isFilterVisible && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFilterVisible(true)}
              className="lg:fixed lg:left-4 lg:top-24 z-10 flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}

          {/* Sidebar Filters - Collapsible */}
          <aside className={cn(
            "lg:shrink-0 lg:sticky lg:top-4 transition-all duration-300",
            isFilterVisible ? "w-full lg:w-72" : "w-0 overflow-hidden lg:hidden"
          )}>
            <div className="relative">
              <FilterPanel
                states={allStates}
                filters={filters}
                onFiltersChange={setFilters}
              />
              {/* Collapse Button */}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsFilterVisible(false)}
                className="absolute -right-3 top-4 h-6 w-6 rounded-full border shadow-md bg-background hidden lg:flex"
              >
                <ChevronLeft className="w-3 h-3" />
              </Button>
            </div>
          </aside>

          {/* Charts Area - Full Width when filter hidden */}
          <div className={cn(
            "flex-1 min-w-0 space-y-4 sm:space-y-6 transition-all duration-300",
            !isFilterVisible && "lg:ml-12"
          )}>
            {/* State Comparison */}
            <StateComparisonChart
              data={filteredData}
              metric={filters.metric}
              ageGroup={filters.ageGroup}
              onStateClick={handleStateClick}
              highlightedState={highlightedState}
            />

            {/* Age Breakdown Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
              <EnrolmentBreakdownChart
                data={filteredData}
                highlightedState={highlightedState}
              />
              <DemographicBreakdownChart
                data={filteredData}
                highlightedState={highlightedState}
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
              <BiometricBreakdownChart
                data={filteredData}
                highlightedState={highlightedState}
              />
              <UpdatesComparisonChart data={filteredData} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-6 sm:py-8 border-t mt-8 sm:mt-12">
          <p className="text-sm text-muted-foreground">
            Data sourced from{' '}
            <a
              href="https://docs.google.com/spreadsheets/d/1EJmImplLjOvigtOdinzu5AxZJpPUJKNqqaOWALMuD98/edit"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Google Sheets
            </a>{' '}
            
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
