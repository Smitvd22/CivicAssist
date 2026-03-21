const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const schemes = require('../data/schemes.json');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log(`Seeding ${schemes.length} schemes into Supabase...`);

  // Upsert each scheme
  for (const scheme of schemes) {
    const row = {
      id: scheme.id,
      name: scheme.name,
      description: scheme.description,
      summary: scheme.summary || '',
      tags: scheme.tags || [],
      scheme_category: scheme.schemeCategory || [],
      eligibility_rules: scheme.eligibilityRules || [],
      benefits: scheme.benefits || '',
      required_documents: scheme.requiredDocuments || [],
      application_complexity: scheme.applicationComplexity || 'medium',
      eligibility_criteria: scheme.eligibility_criteria || '',
      application_process: scheme.application_process || '',
      gender: scheme.gender || ['All'],
      age_criteria: scheme.age || {},
      caste: scheme.caste || ['All'],
      disability: scheme.disability === 'Yes',
      occupation: scheme.occupation || [],
      is_student: scheme.isStudent === 'Yes',
      is_bpl: scheme.isBpl === 'Yes',
      beneficiary_state: scheme.beneficiaryState || ['All'],
      residence: scheme.residence || ['Urban', 'Rural']
    };

    const { error } = await supabase
      .from('schemes')
      .upsert(row, { onConflict: 'id' });

    if (error) {
      console.error(`Error seeding ${scheme.id}: ${error.message}`);
    } else {
      console.log(`  ✓ ${scheme.id}: ${scheme.name}`);
    }
  }

  console.log('\nSeeding complete!');
}

seed().catch(console.error);
