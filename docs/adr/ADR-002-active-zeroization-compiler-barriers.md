# ADR-002: Clear native queue buffers before release

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

## Status
Accepted

## Context
Optimizing compilers can remove ordinary memory clearing when they consider the write unnecessary. The native queue therefore uses a dedicated clearing helper before releasing its buffers.

## Decision
Use `crypto::secure_zero` in the native queue cleanup paths. Keep tests for the helper and queue cleanup when changing this implementation. The helper is defined in `packages/ghost-ledger/cpp/CryptoUtils.h`.

## Consequences
- This clears the buffers handled by the native queue; it does not prove that all copies in JavaScript, adapters, networking code, or the operating system have been erased.
- The implementation and tests do not establish protection against a compromised operating system or physical memory attacks.
- Review the helper and its platform-specific behavior when changing compiler or platform support.
