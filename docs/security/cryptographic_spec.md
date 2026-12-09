# Cryptographic mechanisms

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

This page summarizes cryptographic mechanisms used by the SDK and example backend. It describes the sample implementation, not a production payment protocol or compliance certification.

## Request proofs

The SDK can create **DPoP** proofs using an ECDSA key pair. The proof binds a request to its method and target URI. The example backend contains DPoP verification middleware. Review key generation, storage, nonce handling, and backend configuration before using the sample with real services.

## Payload integrity

The Bruno demo requests and backend include HMAC-SHA-256 payload-integrity handling; the Ghost Ledger package itself does not provide this HMAC mechanism. The backend must use the same secret and validate the raw request body before processing it. HMAC protects integrity when the key is kept secret; it does not encrypt the payload.

## In-memory request chain

The native queue computes a SHA-256 digest for each block using the request bytes, previous digest, and timestamp. This can detect changes to the queued chain when it is checked. It is not a digital signature, does not prove who created a request, and is not independently verified by an acquiring bank.

## Key and randomness handling

The SDK accepts a crypto provider for cryptographic operations and randomness. Applications integrating the package must supply a secure provider and protect any secrets they configure. Do not place production secrets in source code or client bundles.

## Related implementation

- SDK request signing: `packages/ghost-ledger/src/dpop/`
- SDK request flow: `packages/ghost-ledger/src/core/client.ts`
- Demo backend verification: `examples/demo-backend/internal/handler/middleware/`

For buffer handling and known limits, see [Memory handling](./memory_handling.md).
