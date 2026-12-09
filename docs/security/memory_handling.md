# Memory handling

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

Ghost Ledger keeps pending request blocks in process memory. The default SDK TTL is 15 minutes (`900_000` ms); callers can configure a different TTL. The queue is not restored after an app restart.

## Native queue behavior

- The C++ queue stores serialized request bytes and a SHA-256 chain.
- Queue cleanup calls `crypto::secure_zero` for the native block buffers.
- The native implementation attempts to lock payload pages with `mlock` or `VirtualLock`. The current queue does not act on a lock failure, so this is best-effort rather than a guarantee.
- The TypeScript client and adapters may create additional request copies. Clearing the native queue does not prove those copies or memory owned by the runtime and operating system have been erased.

## Operational limits

- A process exit loses pending requests. If a response was lost, check the backend outcome before retrying.
- TTL limits how long the SDK retains a queued request; it does not make the request durable or guarantee end-to-end delivery.
- These controls do not prevent access by a compromised operating system and do not establish regulatory compliance.
- Telemetry and service databases have separate storage behavior. This page applies to the Ghost Ledger request queue only.

When changing these paths, review `packages/ghost-ledger/cpp/VolatileQueue.hpp`, `packages/ghost-ledger/cpp/CryptoUtils.h`, and the SDK queue tests.
