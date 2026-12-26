# Retention emails — "tu racha está en peligro"

Daily email to users whose streak (≥3 days) is at risk because they have not
opened the app for 48 hours. One email per user per day, capped at 500 per
run, ES copy, sent through Amazon SES in `eu-north-1`.

## How it fits together

```
GitHub Actions (cron 09:00 Madrid)
  → POST https://mantienglish.amplify.app/api/retention  (header x-retention-secret)
    → reads progress (service_role, light filter: streak > 2, updated_at < 48h)
    → skips owners with today's `retention_sent` event
    → maps owner_id → email via the auth admin API (Data API hides auth."user")
    → SES SendEmail (one per user) + logs `retention_sent` event
```

Everything below the first line is **already deployed but inert**: the
endpoint answers `503 not-configured` until `RETENTION_SECRET` exists.

## Activation status (2026-12-26)

| Step | State |
|---|---|
| Code + endpoint deployed | ✅ live (`/api/retention` answers 200 with the secret) |
| Narrow IAM role + `FULL` mode on production | ✅ `mantienglish-production-amplify` (baseline + Connect + SES), validated end-to-end |
| `RETENTION_SECRET` in Amplify + GitHub Actions | ✅ set and tested (`workflow_dispatch` → 200) |
| SES email identity (`jorgemantinanmontero@gmail.com`) | ⏳ **PENDING — click the verification link AWS emailed you** |
| SES production access | ⏳ requested via API 2026-12-26 — AWS reviews in ~24–48h (watch your inbox) |
| Daily schedule | ✅ `retention.yml`, cron 09:00 Madrid (skips until configured; now configured) |

First real send happens automatically when someone has streak ≥ 3 and no app
open for 48h (today: 0 candidates). Sandbox blocks sends to unverified
recipients until production access is approved.

## Activation checklist (historical order)

1. **Tell me the sender address** you want (your own email is fine — no
   domain needed). I create the SES email identity; **you click the
   verification link** AWS emails you.
2. **Request SES production access** (SES console → Account dashboard →
   Request production access): the sandbox can only send *to verified*
   addresses, so real users need production access. Filled with your use
   case; AWS approves it usually within24–48h. **Your action.**
3. **Your "OK"** to activate (creates IAM/grants — I will not do it without
   it): I grant `ses:SendEmail` on the environment's role (least-privilege
   role-first pattern, see the Amplify skill's `integration-custom.md`),
   set `RETENTION_SECRET` as an Amplify secret, set the same value as the
   GitHub Actions secret, and enable the schedule.
4. **Test**: run the `retention` workflow manually (`workflow_dispatch`) and
   confirm the summary JSON (`queued/delivered/failed`).

## Costs (real numbers)

| Item | Price |
|---|---|
| Amazon SES | $0.10 per 1,000 emails → 50/day≈ **$0.15/month**; today's scale ≈ **$0.01** |
| GitHub Actions cron | **$0** (free for public repos) |
| Database queries | **$0** (included in the backend) |
| **Total** | **cents per month**, inside the free credits |

## Guardrails

- Only streaks ≥ 3; fresh accounts are never emailed.
- Max 1 email per user per day (`retention_sent` event) and 500 per run.
- Stops after 5 consecutive SES failures (misconfiguration doesn't burn).
- Every email carries an unsubscribe line (reply to opt out); an automated
  opt-out is a follow-up when real users ask for it.
- The endpoint is rate-limited (5/hour/IP) and secret-protected.

## Local dry-run (reads real data, sends nothing)

```powershell
$env:AWS_PROFILE="manti"; $env:AWS_REGION="eu-north-1"
$env:AMPLIFY_BACKEND_URL="https://mantienglish.backend.amplify.app"
node ops/retention-dryrun.js
```
