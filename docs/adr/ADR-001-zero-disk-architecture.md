# ADR-001: Keep queued requests in memory

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

## Status
Accepted

## Context
The mobile SDK queues requests when a network operation cannot complete. Persisting a pending request would make it survive an app restart, but it would also create a durable copy that needs separate storage and deletion controls.

## Decision
Keep pending request data in the Ghost Ledger in-memory queue. Do not persist that queue across app restarts. See [Memory handling](../security/memory_handling.md) for implementation details and limitations.

## Consequences
- Pending requests are lost if the app process exits.
- A request may have reached the backend before the connection failed. The client must not treat a lost in-memory entry as proof that the operation was not processed; reconcile status before retrying.
- This decision describes the SDK queue. It does not claim that every application or telemetry component avoids persistent storage or that the architecture meets a regulatory standard.
