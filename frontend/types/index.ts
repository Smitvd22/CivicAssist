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
};

export type Scheme = {
  id: string;
  name: string;
  description: string;
  eligibilityRules: {
    field: string;
    operator: '>' | '<' | '=' | '>=' | '<=';
    value: unknown;
  }[];
  benefits: string;
  requiredDocuments: string[];
  applicationComplexity: 'low' | 'medium' | 'high';
};
