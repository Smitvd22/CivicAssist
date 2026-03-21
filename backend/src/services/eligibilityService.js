/**
 * Real eligibility engine that matches user profile against scheme criteria.
 * Returns scored results with matched/missing criteria.
 */
function evaluateProfile(profile, schemes) {
  return schemes.map(scheme => {
    const matched = [];
    const missing = [];
    let score = 0;
    const maxScore = 7; // total criteria categories

    // 1. Age check
    const ageCriteria = scheme.age_criteria?.general;
    if (ageCriteria && profile.age) {
      const age = Number(profile.age);
      if (age >= (ageCriteria.gte || 0) && age <= (ageCriteria.lte || 200)) {
        matched.push(`Age ${age} is within ${ageCriteria.gte}-${ageCriteria.lte}`);
        score++;
      } else {
        missing.push(`Requires age ${ageCriteria.gte}-${ageCriteria.lte}, you are ${age}`);
      }
    } else {
      score += 0.5; // no age restriction = partial match
    }

    // 2. Gender check
    const genderList = scheme.gender || ['All'];
    if (genderList.includes('All') || !profile.gender) {
      score++;
      if (genderList.includes('All')) matched.push('Open to all genders');
    } else if (genderList.map(g => g.toLowerCase()).includes(profile.gender.toLowerCase())) {
      matched.push(`Gender: ${profile.gender} accepted`);
      score++;
    } else {
      missing.push(`Restricted to ${genderList.join(', ')}`);
    }

    // 3. Caste / Category check
    const casteList = scheme.caste || ['All'];
    if (casteList.includes('All') || !profile.category) {
      score++;
      if (casteList.includes('All')) matched.push('Open to all categories');
    } else {
      const match = casteList.some(c =>
        c.toLowerCase().includes((profile.category || '').toLowerCase()) ||
        (profile.category || '').toLowerCase().includes(c.toLowerCase())
      );
      if (match) {
        matched.push(`Category: ${profile.category} accepted`);
        score++;
      } else {
        missing.push(`Restricted to ${casteList.join(', ')}`);
      }
    }

    // 4. Disability check
    if (scheme.disability) {
      if (profile.disability) {
        matched.push('Disability requirement met');
        score++;
      } else {
        missing.push('Requires disability certification');
      }
    } else {
      score++;
    }

    // 5. Occupation check
    const occList = scheme.occupation || [];
    if (occList.length === 0 || occList.includes('All') || !profile.occupation) {
      score++;
      matched.push('Open to all occupations');
    } else {
      const match = occList.some(o =>
        o.toLowerCase().includes((profile.occupation || '').toLowerCase()) ||
        (profile.occupation || '').toLowerCase().includes(o.toLowerCase())
      );
      if (match) {
        matched.push(`Occupation: ${profile.occupation} accepted`);
        score++;
      } else {
        missing.push(`Requires occupation: ${occList.join(', ')}`);
      }
    }

    // 6. Student status
    if (scheme.is_student) {
      if (profile.isStudent || profile.is_student) {
        matched.push('Student status verified');
        score++;
      } else {
        missing.push('Requires student status');
      }
    } else {
      score++;
    }

    // 7. BPL status
    if (scheme.is_bpl) {
      if (profile.isBpl || profile.is_bpl) {
        matched.push('BPL status verified');
        score++;
      } else {
        missing.push('Requires BPL status');
      }
    } else {
      score++;
    }

    const percentage = Math.round((score / maxScore) * 100);
    const eligible = percentage >= 70;

    return {
      scheme,
      eligible,
      score: percentage,
      matchedCriteria: matched,
      missingCriteria: missing,
      notes: eligible
        ? `${matched.length} criteria matched`
        : `${missing.length} criteria not met`
    };
  });
}

module.exports = { evaluateProfile };
