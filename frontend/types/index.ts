export type UserProfile = {
  age: number;
  gender: string;
  income: number;
  state: string;
  category: string;
  occupation: string;
  disability: boolean;
  education: string;
  familySize: number;
  whatsapp_number?: string;
  wa_consent?: boolean;
  opted_schemes?: string[];
};

export interface Scheme {
  id: string;
  name: string;
  description: string;
  summary: string;
  tags: string[];
  scheme_category: string[];
  eligibility_rules: EligibilityRule[];
  benefits: string;
  link?: string;
  required_documents: string[];
  application_complexity: 'low' | 'medium' | 'high';
  eligibility_criteria: string;
  application_process: string;
  gender: string[];
  age_criteria: { general?: { gte?: number; lte?: number } };
  caste: string[];
  disability: boolean;
  occupation: string[];
  is_student: boolean;
  is_bpl: boolean;
  beneficiary_state: string[];
  residence: string[];
}

export interface EligibilityRule {
  field: string;
  operator: string;
  value: string | number | boolean;
}

export interface UserAnswers {
  age: number;
  gender: string;
  state: string;
  category: string;
  disability: boolean;
  occupation: string;
  income: number;
  isStudent: boolean;
  isBpl: boolean;
  education: string;
}

export interface MatchResult {
  scheme: Scheme;
  eligible: boolean;
  score: number;
  rank?: number;
  matchedCriteria?: string[];
  missingCriteria?: string[];
  notes?: string;
  matchedRules?: number;
  totalRules?: number;
}

export interface EvaluationResponse {
  profile: UserAnswers;
  recommendations: MatchResult[];
}

export type SchemeVideoStatus = 'ready' | 'disabled';

export interface SchemeVideoResponse {
  status: SchemeVideoStatus;
  videoUrl: string | null;
  script: string;
  message?: string;
}
