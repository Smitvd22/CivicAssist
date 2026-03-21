# 🚀 Project Title

**CivicAssist: Offline-First Government Scheme Intelligence & Application Assistant**

---

# 🧠 Core Idea (High-Level)

CivicAssist is a **privacy-first, offline-capable platform** that helps citizens:

* Understand government schemes in **simple language**
* Check **eligibility instantly**
* Get **ranked recommendations of best schemes**
* Know **why they qualify or not**
* Prepare **application-ready drafts**
* Continue usage even in **low or no internet conditions**

It consists of:

1. **Main Web Application (Primary System)**
2. **Browser Extension (Policy Simplifier Layer)**

---

# 🎯 Problem Statement

Citizens face major challenges:

* Government schemes are written in **complex legal language**
* People don’t know **which schemes they qualify for**
* Application processes are **confusing and repetitive**
* Many users have **limited internet access**
* Lack of transparency leads to **low trust and low adoption**

---

# 💡 Solution Overview

CivicAssist solves this using:

* Rule-based eligibility matching
* Transparent ranking system
* Simplified policy explanation
* Assisted application preparation
* Offline-first architecture

---

# ⚙️ System Components

## 1. 🌐 Web Application (Core System)

### Purpose:

Central platform for eligibility checking, recommendations, and application assistance.

---

## 2. 🧩 Browser Extension

### Purpose:

Simplifies government scheme pages anywhere on the web.

---

# 👤 USER FLOW (END-TO-END)

## Step 1: User Onboarding (Profile Creation)

User enters:

* Age
* Gender
* Income range
* Occupation
* Location (state/district)
* Category (optional: SC/ST/OBC/General)
* Disability status (optional)
* Education level
* Family size

🔒 Privacy Design:

* Data stored **locally (IndexedDB/localStorage)**
* No mandatory account creation
* Explicit consent for SMS

---

## Step 2: Scheme Data Access

System uses:

* Preloaded dataset (JSON or DB)
* Contains:

  * Scheme name
  * Eligibility rules
  * Benefits
  * Required documents
  * Application steps
  * Category tags

📡 Offline Support:

* Cached locally after first load
* Version tagged (to show outdated data warning)

---

## Step 3: Eligibility Matching Engine

### Type: Rule-Based System (NOT AI black box)

Each scheme has rules like:

* Age >= 18
* Income < ₹2 lakh
* State = Assam
* Category = SC/ST (optional)

### Output:

For each scheme:

* ✅ Eligible
* ⚠️ Partially Eligible
* ❌ Not Eligible

### Explanation (VERY IMPORTANT):

* “You qualify because your income is below ₹2 lakh”
* “You are missing requirement: Age must be ≥ 60”

---

## Step 4: Readiness Score (Replaces “Success Predictor”)

Instead of predicting approval, system calculates:

### 📊 Readiness Score (0–100)

Based on:

* Eligibility match %
* Documents available
* Missing criteria
* Application complexity

### Example:

* Eligibility: 80%
* Documents: 60%
* Final Score: 72%

---

## Step 5: Scheme Ranking System

Schemes are ranked using:

### Ranking Factors:

1. Eligibility score
2. Benefit value
3. Application complexity (lower is better)
4. Document readiness
5. User preferences (optional)

### Output:

Top 3–5 recommended schemes with:

* Rank
* Reason:

  * “High benefit + fully eligible”
  * “Moderate benefit but easy application”

---

## Step 6: Scheme Explanation UI

Each scheme page shows:

* Simplified description (plain English/Hindi)
* Key eligibility points
* Required documents checklist
* Deadlines (if available)
* Application steps

---

## Step 7: Assisted Form Autofill (SAFE DESIGN)

⚠️ Not auto-submit

### Features:

* Pre-fill known fields
* Highlight uncertain fields
* Editable before final use
* Export as:

  * PDF
  * JSON draft

---

## Step 8: Offline-First Behavior

### Works Offline:

* Saved user profile
* Cached schemes
* Draft applications
* Eligibility results

### Sync When Online:

* Refresh scheme database
* Send SMS updates
* Save backups

---

## Step 9: SMS Integration (Minimal & Controlled)

### Use Cases:

* “Reminder: You are missing income certificate”
* “Your draft is saved”
* “Check status (manual trigger)”

### Rules:

* Only after consent
* No spam
* No sensitive data in SMS

---

## 🧩 Browser Extension Workflow

## Trigger:

User visits:

* Government scheme pages
* Policy documents

## Functionality:

### 1. Content Extraction

* Extract main text

### 2. Simplification Engine

* Convert to:

  * Bullet points
  * Simple sentences
  * Highlight:

    * Eligibility
    * Benefits
    * Documents

### 3. UI Overlay

Shows:

* “Simplified View”
* “Check Eligibility” button

### 4. Deep Link

Sends scheme → Web App

---

# 🧠 TECHNICAL ARCHITECTURE

## Frontend:

* Next.js / React
* Tailwind CSS

## Backend:

* Node.js / Express OR Python FastAPI

## Database:

* PostgreSQL / Supabase
* Local cache: IndexedDB

## Extension:

* Manifest v3
* Content scripts + popup UI

## APIs:

* SMS API (Fast2SMS / Twilio)
* Optional NLP simplification (lightweight)

---

# 🔐 PRIVACY & ETHICAL DESIGN

## Key Principles:

### 1. Data Minimization

* Only collect required fields

### 2. Local Storage First

* Sensitive data stays on device

### 3. Transparency

* Show:

  * Why user qualifies
  * How ranking is calculated

### 4. No False Claims

* No “guaranteed approval”
* Only “readiness score”

### 5. Consent-Based Actions

* SMS only with permission
* No hidden tracking

---

# ⚠️ RISKS & MITIGATIONS

| Risk                 | Solution                             |
| -------------------- | ------------------------------------ |
| Wrong eligibility    | Show explanation + disclaimer        |
| Outdated scheme data | Version + warning                    |
| Privacy leak         | Local storage + no server dependency |
| Autofill errors      | Manual review required               |
| Over-complex scope   | MVP-first approach                   |

---

# ⏱️ 24-HOUR MVP PLAN

## MUST BUILD:

1. User profile form
2. Scheme dataset (10–20 schemes)
3. Rule-based matcher
4. Ranking system
5. Scheme explanation page
6. Draft autofill preview
7. Local caching
8. Basic extension (text simplifier)

---

## NICE TO HAVE:

* SMS
* Advanced UI polish
* Multi-language
* Voice support

---

# 🧾 FINAL PROJECT DESCRIPTION (For Submission)

CivicAssist is an offline-first government scheme intelligence platform designed to improve accessibility, transparency, and usability of public welfare systems. It enables users to input their profile once and instantly discover which schemes they are eligible for using a rule-based matching engine. The system ranks schemes based on eligibility, benefits, and application complexity while clearly explaining why each recommendation is made. It replaces unreliable predictions with a transparent readiness score that reflects how prepared a user is to apply. A browser extension simplifies complex policy pages into easy-to-understand summaries and connects users directly to eligibility checks. The platform supports low-connectivity environments by caching data locally and allows users to prepare application-ready drafts with assisted autofill. Built with privacy-first principles, CivicAssist minimizes data collection, keeps sensitive information on-device, and ensures all actions are user-consented. This solution bridges the gap between citizens and government services by making schemes understandable, accessible, and actionable.

---