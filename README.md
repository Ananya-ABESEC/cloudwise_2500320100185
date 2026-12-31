# CloudWise — ABES Cloud Service & Cost Advisor

**Student:** Ananya  
**University roll number:** 2500320100185  
**Section:** CSE 1  
**Course:** Fundamental Cloud Computing (25VA302)  
**Problem chosen:** 2 — CloudWise

> Summary (15 words or fewer): Compare cloud service models, estimate fictional costs, and simulate elastic scaling across 24 hours.

## 1. System parameters

All values below are in `config/system.js`, as required by the problem statement.

| Parameter | Value |
|---|---:|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour |
| Month | 30 days / 720 hours |
| IaaS Small | ₹4/hour, 100 req/s, 2 vCPU, 4 GB RAM |
| IaaS Medium | ₹8/hour, 200 req/s, 4 vCPU, 8 GB RAM |
| IaaS Large | ₹16/hour, 400 req/s, 8 vCPU, 16 GB RAM |
| Reserved IaaS | 40% off, charged for all 720 hours |
| PaaS | ₹6/hour, 150 req/s per instance |
| SaaS | ₹150/user/month, unlimited capacity |
| On-premise | ₹2,40,000 / 36 months + ₹3,000/month |
| Storage | ₹2/GB-month |
| Data transfer out | ₹5/GB |

Instance requirement: `max(1, ceil(requestsPerSecond / (instanceCapacity * 0.70)))`.

## 2. Technical architecture

- **Frontend:** Next.js React UI deployed on Vercel Hobby (PaaS).
- **Backend:** Next.js route handlers deployed as Vercel serverless functions (PaaS).
- **Database:** Neon Postgres free tier, connected through `@neondatabase/serverless` (managed DB/PaaS).
- **Object storage:** Not needed for Problem 2.
- **Code:** Public GitHub repository.
- **REST API:** `/api/estimate`, `/api/scenarios`, `/api/scenarios/{id}`, `/api/compare`, `/api/health`.

Architecture diagram: `docs/architecture.svg`.

## 3. Recommendation rules

1. OS-level control requested → IaaS.
2. Otherwise, 500+ users or peak traffic at least 250 req/s → PaaS.
3. Otherwise → SaaS.
4. Campus data required → Private for up to 500 users; Hybrid above 500.
5. Otherwise → Public.
6. These are deterministic student-defined rules, displayed transparently in the “How we decide” section.

## 4. Monthly cost calculations

- On-demand IaaS: select the smallest VM tier that can serve peak traffic at 70% target utilisation, multiply instances × hourly price × 720.
- Reserved IaaS: on-demand compute × 60%; all 720 hours are charged.
- PaaS: sum hourly instance count across the 24-hour curve × 30 × ₹6.
- SaaS: users × ₹150.
- On-premise: ₹2,40,000 / 36 + ₹3,000.
- Add storage and transfer to IaaS/PaaS/on-premise: storage GB × ₹2; data-out GB × ₹5. SaaS subscription is treated as inclusive in this model.

## 5. Elasticity simulation

PaaS instance capacity is 150 req/s and target utilisation is 70%. The simulator calculates required instances for each hour, compares with fixed peak provisioning, calculates over-provisioning waste and compute savings, and lists breach hours caused by the one-hour scale-up delay. New instances become available in the following hour.

## 6. Zero-cost deployment

Use only free plans. Do not enter a credit/debit card or upgrade to paid/pay-as-you-go.

1. Create a Neon free Postgres project using the college email, without entering payment details. Copy the pooled connection string.
2. Create a GitHub public repository under your own account and push this project. Make your own commits and understand every file.
3. Import the repository into Vercel and select the Next.js framework.
4. Add `DATABASE_URL` in Vercel project environment variables. Optionally set `GIT_COMMIT` to the deployed commit SHA.
5. Deploy. Test the frontend and `https://YOUR-APP.vercel.app/api/health`.
6. Save a scenario to confirm Neon persistence. Open its `/scenario/{id}` share URL and use Saved scenarios in the dashboard to load the saved record.
7. Keep the free deployment available through the evaluation period. Monitor usage and do not upgrade if a free limit is reached.

If a platform asks for a card, stop and choose another approved free option.

## 7. Local setup

Requirements: Node.js 18.17+.

```bash
npm install
cp .env.example .env.local
# Add your Neon pooled connection string as DATABASE_URL
npm run dev
```

Open `http://localhost:3000`.

## 8. API reference

### `GET /api/health`
Returns status, student identity, problem number, current commit marker, database configuration status and system parameters.

### `POST /api/estimate`
Request JSON:
```json
{
  "users": 250,
  "template": "College ERP",
  "storageGB": 100,
  "dataOutGB": 250,
  "needsOSControl": false,
  "campusData": false
}
```
Alternatively provide `traffic` as an array of exactly 24 non-negative numbers. Returns recommendation, reasons, five monthly cost breakdowns and elasticity simulation.

### `GET /api/scenarios`
Lists up to 100 saved scenarios. Requires `DATABASE_URL`.

### `POST /api/scenarios`
Request JSON: `{"name":"ERP peak test","owner":"Ananya","payload":{...estimate response...}}`. Returns scenario ID and share URL. Requires `DATABASE_URL`.

### `GET /api/scenarios/{id}`
Returns one saved scenario.

### `POST /api/compare`
Request JSON: `{"ids":["scenario-id-1","scenario-id-2"]}`. Returns two saved scenario records for side-by-side comparison integration. Requires `DATABASE_URL`.

## 9. Tests

```bash
npm test
```

Tests cover minimum instances, 70% target utilisation, scale-up delay breach detection, cost breakdown and input validation.

## 10. Proof of zero cost

Deployment is intended for Vercel Hobby and Neon Free only. **Student must verify the actual account plan and usage.** No paid plan or card is required by this project; do not enter a card. No real cloud cost is charged by the estimator.

## 11. Scaling to 800 users

The frontend is served through Vercel's edge/CDN and API handlers are stateless serverless functions. Neon is the shared persistent database. If all 800 students use the app concurrently, database connection/compute limits and query throughput are likely bottlenecks before static asset delivery. Use pooled connections, short queries, indexes, rate limiting and caching of non-personal estimate calculations. Serverless functions can scale horizontally, but database capacity remains the key constraint. This project is a teaching prototype, not a load-tested production system.

## 12. Demo and submission checklist

- [ ] Create public GitHub repo from your own account; commit your own changes.
- [ ] Deploy frontend and API to Vercel free plan.
- [ ] Configure Neon free Postgres and `DATABASE_URL`.
- [ ] Verify `/api/health`, `/api/estimate` and scenario save/load.
- [ ] Add actual live frontend and health URLs to the college Google Form.
- [ ] Record an original 2–3 minute demo and add its link.
- [ ] Upload `docs/architecture.svg` (or export it to PNG/PDF).
- [ ] Enter the actual GitHub URL, cloud services and evaluator test details.
- [ ] Declare AI tools used honestly and confirm you understand the submitted code.

**AI-use declaration:** This starter project was generated with assistance from ChatGPT. Student must review, modify, test, understand, and disclose AI assistance accurately.  
**Original-work declaration:** Submit only after making your own implementation changes and being able to explain every part. Do not claim work you have not personally verified.
