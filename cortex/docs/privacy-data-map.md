# Privacy and data map

**Rule for Phase 1: synthetic data only.** Health data is sensitive personal data under the Saudi PDPL, and none of the services in this plan store data inside the Kingdom by default. No patient, employee, national-ID or medical data enters this build.

## Where each piece of data lives

| Data | Where | Leaves the device? | Notes |
|---|---|---|---|
| Projects and tasks (synthetic) | Browser localStorage | No | Cleared by "مسح كل البيانات المحلية". |
| Command text | Memory; localStorage only as a cache key for AI answers | Only when the user approves an AI call | Sent to the Worker, then to Anthropic. |
| AI answers | localStorage cache (max 100) | No | Cleared with local data. |
| Activity log | localStorage (max 200 entries) | No | Holds status, route and kind. Never the command or the answer. |
| Server URL setting | localStorage | No | Must be `https://` (or `http://localhost` for development). |
| Worker logs | Cloudflare | Yes (Cloudflare) | JSON lines with tier, model, token counts, block reason. No prompt or answer text. |
| Prompt sent to Claude | Anthropic API | Yes (outside KSA) | Synthetic content only. Check Anthropic's data-retention terms for your account before production. |

## Built-in blocks

The router and the Worker both refuse text matching: Saudi national/iqama IDs (10 digits starting 1 or 2), Saudi mobile numbers, email addresses, Saudi IBANs, and medical-record phrases (`MRN`, «رقم الملف الطبي», «سجل المريض»). These are pattern checks: they catch common cases, not every way personal data can be written. They also block some harmless inputs, such as a 10-digit number starting with 1 inside a calculation. That trade-off is deliberate.

## Before any real health data

1. A separate backend hosted in Saudi Arabia.
2. A data transfer risk assessment for anything that leaves the Kingdom (SDAIA guidance), and a DPIA where it applies.
3. Data processing agreements with every processor.
4. Review by a licensed lawyer and, for medical-device or clinical use, the relevant regulator (SFDA). This document is engineering guidance, not legal advice.
