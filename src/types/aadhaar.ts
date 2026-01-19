export interface AadhaarData {
  state_clean: string;
  age_0_5: number;
  age_5_17: number;
  age_18_greater: number;
  demo_age_5_17: number;
  demo_age_17_: number;
  bio_age_5_17: number;
  bio_age_17_: number;
}

export interface ProcessedData extends AadhaarData {
  totalEnrolment: number;
  totalDemographic: number;
  totalBiometric: number;
  totalUpdates: number;
  updateToEnrolmentRatio: number | null;
}

export type MetricType = 'enrolment' | 'demographic' | 'biometric' | 'totalUpdates';
export type AgeGroup = '0-5' | '5-17' | '18+' | 'all';

export interface FilterState {
  selectedStates: string[];
  metric: MetricType;
  ageGroup: AgeGroup;
}

export interface KPIData {
  totalEnrolments: number;
  totalDemographic: number;
  totalBiometric: number;
  overallRatio: number;
}
