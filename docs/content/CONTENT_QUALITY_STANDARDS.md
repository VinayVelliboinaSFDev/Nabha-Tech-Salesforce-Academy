# Content Quality Standards

## Allowed Content Statuses
`NOT_STARTED` → `DRAFT` → `IN_PROGRESS` → `REVIEW_REQUIRED` → `TECHNICAL_REVIEW` → `APPROVED` → `PUBLISHED`

## Non-Negotiable Technical Rules
- **Apex:** Bulkify all production examples; zero SOQL/DML inside loops; explain partial-success DML (`Database.insert(..., false)`), savepoints, and transaction boundaries.
- **Security:** Always distinguish **CRUD**, **FLS**, and **Record-Level Sharing**. Never claim `with sharing` alone enforces CRUD or FLS.
- **Async Apex:** Clearly separate transaction scopes and governor-limit resets for `@future`, Queueable, Batch `execute()` chunks, Scheduled Apex, Platform Events, and CDC.
- **LWC:** Use modern reactivity, accurate lifecycle hook order, error handling, Shadow DOM/SLDS hooks, and accessibility semantics.
- **Simulations:** All telemetry values must be explicitly labeled as **simulated educational examples**, never live Salesforce org telemetry.
