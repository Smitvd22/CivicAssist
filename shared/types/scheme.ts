import type { UserProfile } from './user';

export type ComparisonOperator = '>' | '<' | '=' | '>=' | '<=';

export interface EligibilityRule {
  field: keyof UserProfile | string;
  operator: ComparisonOperator;
  value: unknown;
}

export interface Scheme {
  id: string;
  name: string;
  description: string;
  eligibilityRules: EligibilityRule[];
  benefits: string;
  requiredDocuments: string[];
  applicationComplexity: 'low' | 'medium' | 'high';
}
