import { useState, useMemo } from 'react';
import { ProcessedData } from '@/types/aadhaar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Download, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DataTableProps {
  data: ProcessedData[];
  onRowClick?: (state: string) => void;
  highlightedState?: string | null;
  externalSearch?: string;
  hideSearch?: boolean;
}

type SortField = 'state_clean' | 'totalEnrolment' | 'totalDemographic' | 'totalBiometric' | 'updateToEnrolmentRatio';
type SortDirection = 'asc' | 'desc';

function formatNumber(num: number): string {
  return num.toLocaleString('en-IN');
}

export function DataTable({ data, onRowClick, highlightedState, externalSearch = '', hideSearch = false }: DataTableProps) {
  const [internalSearch, setInternalSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('totalEnrolment');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const search = hideSearch ? externalSearch : internalSearch;

  const filteredData = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    
    let result = data.filter(d =>
      d.state_clean.toLowerCase().includes(searchTerm)
    );

    // Create a copy before sorting to avoid mutating the original array
    result = [...result].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'state_clean') {
        return sortDirection === 'asc'
          ? (aVal as string).localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal as string);
      }

      aVal = aVal ?? -Infinity;
      bVal = bVal ?? -Infinity;

      return sortDirection === 'asc'
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return result;
  }, [data, search, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const exportCSV = () => {
    const headers = ['State', 'Total Enrolments', 'Demographic Updates', 'Biometric Updates', 'Update Ratio (%)'];
    const rows = filteredData.map(d => [
      d.state_clean,
      d.totalEnrolment,
      d.totalDemographic,
      d.totalBiometric,
      d.updateToEnrolmentRatio?.toFixed(2) ?? 'N/A',
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aadhaar_data_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-muted-foreground" />;
    return sortDirection === 'asc' 
      ? <ArrowUp className="w-3 h-3 text-primary" />
      : <ArrowDown className="w-3 h-3 text-primary" />;
  };

  return (
    <div className="bg-card rounded-2xl border shadow-card p-4 sm:p-6 animate-slide-up" style={{ animationDelay: '600ms' }}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3 sm:gap-4">
        <div>
          <h3 className="font-semibold font-display text-lg text-foreground">Data Explorer</h3>
          <p className="text-sm text-muted-foreground">Sort and export detailed state data</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {!hideSearch && (
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search states..."
                value={internalSearch}
                onChange={e => setInternalSearch(e.target.value)}
                className="pl-9 w-full sm:w-48 bg-secondary border-0"
              />
            </div>
          )}
          <Button variant="outline" onClick={exportCSV} className="gap-2 shrink-0">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
            <span className="sm:hidden">CSV</span>
          </Button>
        </div>
      </div>

      <div className="rounded-xl border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="cursor-pointer" onClick={() => handleSort('state_clean')}>
                <span className="flex items-center gap-1">State <SortIcon field="state_clean" /></span>
              </TableHead>
              <TableHead className="text-right cursor-pointer" onClick={() => handleSort('totalEnrolment')}>
                <span className="flex items-center justify-end gap-1">Enrolments <SortIcon field="totalEnrolment" /></span>
              </TableHead>
              <TableHead className="text-right cursor-pointer" onClick={() => handleSort('totalDemographic')}>
                <span className="flex items-center justify-end gap-1">Demographic <SortIcon field="totalDemographic" /></span>
              </TableHead>
              <TableHead className="text-right cursor-pointer" onClick={() => handleSort('totalBiometric')}>
                <span className="flex items-center justify-end gap-1">Biometric <SortIcon field="totalBiometric" /></span>
              </TableHead>
              <TableHead className="text-right cursor-pointer" onClick={() => handleSort('updateToEnrolmentRatio')}>
                <span className="flex items-center justify-end gap-1">Ratio % <SortIcon field="updateToEnrolmentRatio" /></span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.slice(0, 15).map((row) => (
              <TableRow
                key={row.state_clean}
                onClick={() => onRowClick?.(row.state_clean)}
                className={cn(
                  'cursor-pointer transition-colors',
                  highlightedState === row.state_clean && 'bg-primary/10'
                )}
              >
                <TableCell className="font-medium">{row.state_clean}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(row.totalEnrolment)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(row.totalDemographic)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(row.totalBiometric)}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.updateToEnrolmentRatio !== null ? `${row.updateToEnrolmentRatio.toFixed(2)}%` : 'N/A'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredData.length > 15 && (
        <p className="text-xs text-muted-foreground mt-3 text-center">
          Showing 15 of {filteredData.length} states. Use search to find specific states.
        </p>
      )}
    </div>
  );
}
