---
title: "Design a tee-time waitlist"
created: 2026-12-08
updated: 2026-12-08
---

> [!TIP]
> **Key idea:** One queue per tee time; on a cancellation, offer the slot to the next person with a short hold.

## Requirements

- Players join a waitlist for a full tee time.
- When someone cancels, the next player gets the slot.
- The offer is held for a short time (e.g. 10 minutes), then moves on.

## Design

```mermaid
flowchart LR
  A[Cancellation] --> B[Waitlist service]
  B --> C[(Queue per tee time)]
  B --> D[Hold slot 10 min]
  D --> E[Notify player]
  E -->|accepts| F[Booking service]
  E -->|timeout| B
```

## Key decisions

- **One queue per tee time** keeps ordering simple and fair.
- **Short hold with a timeout** stops a slot from being blocked forever.
- **Idempotent accept**: tapping "Accept" twice must not book twice.

## Open questions

- Should premium members jump the queue?
- What if two cancellations happen at the same second?
