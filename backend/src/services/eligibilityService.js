/**
 * Real eligibility rule engine.
 * Evaluates a user profile against each scheme's column-based eligibility criteria
 * from Supabase (gender, age_criteria, caste, disability, occupation, is_student,
 * is_bpl, beneficiary_state, residence).
 */

/**
 * Checks if a user value matches a scheme's array-based criterion.
 * If the scheme allows "All", everyone matches. Otherwise, user value must be in the list.
 */
function matchesArrayCriterion(userValue, schemeArray) {
  if (!schemeArray || !Array.isArray(schemeArray) || schemeArray.length === 0) return true;
  if (schemeArray.includes('All')) return true;
  if (!userValue) return false;
  // Case-insensitive match
  return schemeArray.some(v => String(v).toLowerCase() === String(userValue).toLowerCase());
}

/**
 * Checks if a user's age matches the scheme's age_criteria.
 * Format: { "general": { "gte": 17, "lte": 23 }, "sc": { "gte": 17, "lte": 26 } }
 * We try the user's category first, then fall back to "general".
 */
function matchesAgeCriteria(userAge, userCategory, ageCriteria) {
  if (!ageCriteria || typeof ageCriteria !== 'object') return true;

  // Try user's specific category first, then "general"
  const categoryKey = userCategory ? String(userCategory).toLowerCase() : 'general';
  const criteria = ageCriteria[categoryKey] || ageCriteria['general'];

  if (!criteria) return true;

  const age = Number(userAge);
  if (isNaN(age)) return false;

  if (criteria.gte !== undefined && age < criteria.gte) return false;
  if (criteria.lte !== undefined && age > criteria.lte) return false;
  if (criteria.gt !== undefined && age <= criteria.gt) return false;
  if (criteria.lt !== undefined && age >= criteria.lt) return false;

  return true;
}

/**
 * Evaluates a single user profile against an array of schemes.
 * Supports both:
 *   - NEW format: Supabase column-based (gender, age_criteria, caste, etc.)
 *   - OLD format: eligibilityRules array with { field, operator, value }
 * Returns an array of { scheme, eligible, score, matchedRules, totalRules }.
 */
function evaluateProfile(profile, schemes) {
  return schemes.map((scheme) => {
    // Detect format: if scheme has 'gender' column (array/jsonb), it's the new Supabase format
    const isNewFormat = Array.isArray(scheme.gender) || scheme.age_criteria || Array.isArray(scheme.caste);

    if (isNewFormat) {
      return evaluateNewFormat(profile, scheme);
    } else {
      return evaluateOldFormat(profile, scheme);
    }
  });
}

/**
 * Evaluates using the NEW Supabase column-based scheme format.
 */
function evaluateNewFormat(profile, scheme) {
  const checks = [];

  // Gender check
  checks.push({
    name: 'gender',
    passed: matchesArrayCriterion(profile.gender, scheme.gender)
  });

  // Age check
  checks.push({
    name: 'age',
    passed: matchesAgeCriteria(profile.age, profile.category, scheme.age_criteria)
  });

  // Caste/Category check
  checks.push({
    name: 'caste',
    passed: matchesArrayCriterion(profile.category, scheme.caste)
  });

  // Disability check — scheme requires disability=true, user must have it
  if (scheme.disability === true) {
    checks.push({
      name: 'disability',
      passed: profile.disability === true
    });
  }

  // Occupation check
  checks.push({
    name: 'occupation',
    passed: matchesArrayCriterion(profile.occupation, scheme.occupation)
  });

  // Student check — if scheme requires is_student=true
  if (scheme.is_student === true) {
    checks.push({
      name: 'is_student',
      passed: String(profile.occupation).toLowerCase() === 'student'
    });
  }

  // BPL check — if scheme requires is_bpl=true
  if (scheme.is_bpl === true) {
    checks.push({
      name: 'is_bpl',
      passed: profile.is_bpl === true || (profile.income && profile.income < 200000)
    });
  }

  // Beneficiary state check
  checks.push({
    name: 'beneficiary_state',
    passed: matchesArrayCriterion(profile.state, scheme.beneficiary_state)
  });

  // Residence check (Urban/Rural)
  // If scheme allows both Urban and Rural, it's effectively no restriction
  if (scheme.residence && Array.isArray(scheme.residence)) {
    const bothAllowed = scheme.residence.includes('Urban') && scheme.residence.includes('Rural');
    checks.push({
      name: 'residence',
      passed: bothAllowed || matchesArrayCriterion(profile.residence, scheme.residence)
    });
  }

  const totalRules = checks.length;
  const matchedRules = checks.filter(c => c.passed).length;
  const score = Math.round((matchedRules / totalRules) * 100);
  const eligible = checks.every(c => c.passed);

  return { scheme, eligible, score, matchedRules, totalRules };
}

/**
 * Evaluates using the OLD eligibilityRules array format (from local JSON fallback).
 */
function evaluateOldFormat(profile, scheme) {
  const rules = scheme.eligibilityRules || scheme.eligibility_rules || [];

  if (rules.length === 0) {
    return { scheme, eligible: true, score: 100, matchedRules: 0, totalRules: 0 };
  }

  let matchedCount = 0;
  for (const rule of rules) {
    const profileValue = profile[rule.field] ?? profile[toSnakeCase(rule.field)];
    if (compareValues(profileValue, rule.operator, rule.value)) {
      matchedCount++;
    }
  }

  const score = Math.round((matchedCount / rules.length) * 100);
  const eligible = matchedCount === rules.length;

  return { scheme, eligible, score, matchedRules: matchedCount, totalRules: rules.length };
}

function toSnakeCase(str) {
  return str.replace(/([A-Z])/g, '_$1').toLowerCase();
}

function compareValues(profileValue, operator, ruleValue) {
  if (profileValue === undefined || profileValue === null) return false;

  if (typeof ruleValue === 'boolean') return profileValue === ruleValue;

  if (typeof ruleValue === 'number') {
    const num = Number(profileValue);
    if (isNaN(num)) return false;
    switch (operator) {
      case '>': return num > ruleValue;
      case '<': return num < ruleValue;
      case '>=': return num >= ruleValue;
      case '<=': return num <= ruleValue;
      case '=': return num === ruleValue;
      default: return false;
    }
  }

  if (operator === '=') {
    return String(profileValue).toLowerCase() === String(ruleValue).toLowerCase();
  }

  return false;
}

module.exports = { evaluateProfile };
