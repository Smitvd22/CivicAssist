# DotSlash 9 Project To-Do

## Components

Only for reference follow the below repos:
- https://github.com/9582anupam/scheme-seva
- https://github.com/OpenNyAI/schemes_chatbot_deprecated

### 1. Landing Page
- [ ] Ask a series of questions across different sections (e.g., age, income, etc.).
- [ ] Based on the questionnaire, compute and display the query results.
- [ ] Show other relevant details below the questionnaire/results.

### 2. Query Results (with Advanced Filters)
- [ ] Display advanced filters on the left sidebar.
- [ ] Ensure queries highlight context-aware responses detailing:
  - Eligibility criteria
  - Scheme benefits
  - Missing details

### 3. Scheme Page
- [ ] **Summary**: Provide a multi-lingual summary (allow the user to choose their preferred language).
- [ ] **Eligibility Criteria**: Clearly define the parameters required to qualify.
- [ ] **Missing Requirements**: Highlight the gaps the user needs to fulfill to be eligible.
- [ ] **Primary Scheme Benefits**: Summarize the core advantages of the scheme.
- [ ] **Required Documents**: Implement an interactive checklist (checkboxes) to track necessary paperwork.
- [ ] **Similar Schemes**: Display comparable schemes and distinctly list their differences.
- [ ] **Application Process Guide**: Provide a step-by-step walk-through outlining how to apply.

### 4. Supabase Storage Integration
- [ ] Model the Supabase `schemes` table to manage dynamic JSON data. 
- [ ] Example JSON structure for reference:
  ```json
  {
    "id": "scheme-001",
    "name": "Youth Skill Boost",
    "description": "Training vouchers for job seekers aged 18-25.",
    "eligibilityRules": [
      { "field": "age", "operator": "<=", "value": 25 },
      { "field": "education", "operator": ">=", "value": "highschool" }
    ],
    "benefits": "Stipend plus certification vouchers.",
    "requiredDocuments": ["ID Proof", "Education Certificate"],
    "applicationComplexity": "low"
  }
  ```

### 5. Authentication (Dont make a differnt page, just a pop-up)
- [ ] **SignIn / LogIn Pop-up**: Implement standard secure authentication modal ("Same old same old").


## Follow the front-end design according to `DESIGN.md`
