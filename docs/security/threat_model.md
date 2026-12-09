# Security overview

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

This document records the main security boundaries of the Vesper sample platform. It is an engineering aid, not a penetration-test report or compliance assessment.

## Components and trust boundaries

- **Mobile app:** React Native code runs in a managed JavaScript runtime.
- **Ghost Ledger SDK:** Native C++ code maintains an in-memory queue for pending requests. The SDK also provides request-signing and integrity features.
- **Network:** Requests pass over networks outside the application's control.
- **Backend services:** `demo-backend` verifies sample application requests. `vesper-ingestion` receives telemetry and stores service data.

## Threats and controls

| Threat | Relevant controls | Limitations |
| --- | --- | --- |
| A request is changed or replayed in transit. | The SDK supports DPoP request proofs; the Bruno sample requests and backend include payload-HMAC handling. | Deployment configuration and key management must be reviewed. The demo backend's DPoP checks are not a complete OAuth authorization server, and these controls do not establish that a payment was authorized by a real acquirer. |
| A retry is processed more than once. | The demo backend has idempotency middleware. | Its current store is process-local memory; there is no configured shared-store implementation. Idempotency does not guarantee exactly-once processing across every failure. |
| A pending request is exposed or modified in the client. | The native queue computes a SHA-256 chain and clears native queue buffers when removed. | This does not erase every copy in JavaScript, networking layers, crash reports, or the operating system. |
| The app process exits while a request is pending. | The queue is volatile and does not restore pending entries after restart. | The request outcome may be unknown. Reconcile with the backend before retrying. |
| The device or operating system is compromised. | The demo app includes device-integrity checks and the CI workflow exercises selected instrumentation cases. | A compromised kernel, rooted device, physical access, or new instrumentation technique can bypass client-side checks. These are not a substitute for server-side validation. |
| Telemetry is observed or forged. | The client emits compact telemetry and the ingestion service validates its request format and API key. | XOR masking is obfuscation, not encryption or authentication. Do not treat client telemetry as trusted evidence. |

## Out of scope

The project does not provide payment processing, acquirer authorization, production key provisioning, a managed incident-response service, or a certification against PCI DSS, DORA, or other regulatory standards.
