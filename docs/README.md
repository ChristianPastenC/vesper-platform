# Project documentation

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

This directory contains documentation that supports development and maintenance of the repository. It does not contain compliance certifications, production runbooks, or research reports.

## Architecture decisions

- [ADR-001: Keep queued requests in memory](./adr/ADR-001-zero-disk-architecture.md)
- [ADR-002: Clear native queue buffers before release](./adr/ADR-002-active-zeroization-compiler-barriers.md)
- [ADR-003: Treat process loss as an unknown request outcome](./adr/ADR-003-fail-safe-state-model.md)

## Security

- [Security overview](./security/threat_model.md)
- [Cryptographic mechanisms](./security/cryptographic_spec.md)
- [Memory handling](./security/memory_handling.md)

For setup and component-specific commands, use the README in each application or package.
