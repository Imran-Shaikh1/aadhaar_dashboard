import { useQuery } from '@tanstack/react-query';
import { AadhaarData, ProcessedData } from '@/types/aadhaar';

const SHEET_ID = '1EJmImplLjOvigtOdinzu5AxZJpPUJKNqqaOWALMuD98';
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`;

function parseCSV(csv: string): AadhaarData[] {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  return lines.slice(1).map(line => {
    // Handle quoted values with commas
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    const row: Record<string, string | number> = {};
    headers.forEach((header, i) => {
      const value = values[i]?.replace(/"/g, '') || '';
      row[header] = header === 'state_clean' ? value : parseInt(value) || 0;
    });

    return row as unknown as AadhaarData;
  }).filter(row => row.state_clean && row.state_clean.length > 0);
}

function processData(data: AadhaarData[]): ProcessedData[] {
  return data.map(row => {
    const totalEnrolment = row.age_0_5 + row.age_5_17 + row.age_18_greater;
    const totalDemographic = row.demo_age_5_17 + row.demo_age_17_;
    const totalBiometric = row.bio_age_5_17 + row.bio_age_17_;
    const totalUpdates = totalDemographic + totalBiometric;
    
    // Update-to-enrolment ratio for 18+ (as specified)
    const updateToEnrolmentRatio = row.age_18_greater > 0 
      ? ((row.demo_age_17_ + row.bio_age_17_) / row.age_18_greater) * 100 
      : null;

    return {
      ...row,
      totalEnrolment,
      totalDemographic,
      totalBiometric,
      totalUpdates,
      updateToEnrolmentRatio,
    };
  });
}

async function fetchAadhaarData(): Promise<ProcessedData[]> {
  const response = await fetch(CSV_URL);
  if (!response.ok) {
    throw new Error('Failed to fetch data from Google Sheets');
  }
  const csv = await response.text();
  const rawData = parseCSV(csv);
  return processData(rawData);
}

export function useAadhaarData() {
  return useQuery({
    queryKey: ['aadhaar-data'],
    queryFn: fetchAadhaarData,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

export function calculateKPIs(data: ProcessedData[]) {
  const totalEnrolments = data.reduce((sum, d) => sum + d.totalEnrolment, 0);
  const totalDemographic = data.reduce((sum, d) => sum + d.totalDemographic, 0);
  const totalBiometric = data.reduce((sum, d) => sum + d.totalBiometric, 0);
  const totalAge18 = data.reduce((sum, d) => sum + d.age_18_greater, 0);
  const totalAge18Updates = data.reduce((sum, d) => sum + d.demo_age_17_ + d.bio_age_17_, 0);
  
  const overallRatio = totalAge18 > 0 ? (totalAge18Updates / totalAge18) * 100 : 0;

  return {
    totalEnrolments,
    totalDemographic,
    totalBiometric,
    overallRatio,
  };
}
