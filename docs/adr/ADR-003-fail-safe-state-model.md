# ADR-003: Treat process loss as an unknown request outcome

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

## Status
Accepted

## Context
The SDK keeps queued requests in process memory, so a process exit discards its local queue. A connection can fail after a backend has received and processed a request but before the client receives the response.

## Decision
Do not infer success or failure from a missing local queue entry or a lost response. Reconcile the request with the backend before retrying. Where supported, use a stable idempotency key so repeated requests can be recognized.

## Consequences
- The in-memory queue cannot recover requests after process termination or device restart.
- The backend, not the client queue, is the source of truth for whether an operation completed.
- Idempotency behavior depends on the backend and its configured store; this ADR does not promise exactly-once processing.
