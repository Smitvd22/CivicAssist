export interface Rules {
  general?: { gte?: number; lte?: number; eq?: number };
  [key: string]: any;
}

export interface EligibilityRule {
  field: string;
  operator: '==' | '!=' | '>' | '<' | '>=' | '<=' | 'in' | 'not in';
  value: any;
}

export interface Scheme {
  id: string;
  name: string;
  description: string;
  summary?: string;
  benefits?: string;
  eligibility_criteria?: string;
  application_process?: string;
  required_documents?: string[];
  tags: string[];
  scheme_category: string[];
  gender: string[];
  caste: string[];
  residence: string[];
  state?: string[];
  disability?: boolean;
  is_student?: boolean;
  is_bpl?: boolean;
  age_criteria?: Rules;
  income_criteria?: Rules;
  application_complexity?: string;
  eligibility_rules?: EligibilityRule[];
}

export interface UserAnswers {
  age?: number;
  gender?: string;
  state?: string;
  category?: string;
  disability?: boolean;
  occupation?: string;
  income?: number;
  isStudent?: boolean;
  isBpl?: boolean;
  education?: string;
}

export interface MatchResult {
  scheme: Scheme;
  score: number;
  eligible: boolean;
  matchedRules?: number;
  totalRules?: number;
  matchedCriteria?: string[];
  missingCriteria?: string[];
}

export interface EvaluationResponse {
  recommendations: MatchResult[];
}
