# Operational Resilience: Incident Communication Strategy & Escalation Protocols

## Standard Operating Procedure (U6 A2)
**Author:** ChristianPastenC  
**Status:** Active  
**Classification:** DevSecOps / Operational Resilience  
**Cross-References:** [BCP & DRP Runbook (docs/operational_resilience/bcp_drp_runbook.md)](./bcp_drp_runbook.md) | [Business Impact Analysis (docs/business_context_bia.md)](../business_context_bia.md) | [DORA Compliance (docs/compliance/dora_operational_resilience.md)](../compliance/dora_operational_resilience.md)

---

## 1. Executive Summary & Regulatory Mandates

### 1.1. Purpose and Scope
This communication strategy defines the mandatory notification, escalation, and resolution protocols for operational incidents affecting the Vesper Edge Platform. It ensures that communication during critical network partitions, cryptographic tampering events, and service degradations remains structured, auditable, and aligned with international financial resilience mandates.

### 1.2. Regulatory Alignment (DORA Art. 19 & ISO 22301)
As an ICT third-party service provider (CTPP) serving the financial sector, Vesper strictly adheres to the notification timelines mandated by the **Digital Operational Resilience Act (DORA)** and **ISO 22301:2019 (Cl. 8.4)**:
- **T+0 (Immediate Detection):** Automated telemetry identifies the breach or partition via `ghost-ledger` heuristics.
- **T+4 Hours (Initial Notification):** Mandatory disclosure to primary Acquiring Partners and impacted Merchants regarding major ICT-related incidents.
- **T+24 Hours (Intermediate Update):** Status report on remediation efforts, BCP activation, and estimated time to restoration (ETR).
- **T+72 Hours (Final Post-Mortem):** Submission of the technical RCA (Root Cause Analysis) and cryptographic reconciliation audit.

---

## 2. Institutional RACI Matrix for Incident Communication

The following RACI (Responsible, Accountable, Consulted, Informed) matrix designates the chain of command during an operational or security incident:

| Role / Entity | Network Partition (Offline Mode) | Hardware Tampering (Frida/Root) | Acquirer Sync Failure | Ledger Hash Mismatch ($H_n$) |
| :--- | :---: | :---: | :---: | :---: |
| **L1 Support (NOC)** | Responsible | Informed | Responsible | Informed |
| **L3 SecOps Core** | Informed | Responsible | Consulted | Responsible |
| **Platform Architect** | Consulted | Accountable | Accountable | Accountable |
| **Acquiring Bank** | Informed | Informed | Informed | Consulted |
| **Impacted Merchant** | Informed | Informed | Informed | Informed |
| **Regulator (e.g., CNBV/FCA)** | - | - | - | Informed (if material threshold exceeded) |

**Definitions:**
- **Responsible:** Executes the communication and runs the operational runbook.
- **Accountable:** Owns the final decision (e.g., triggering a global kill-switch or revoking DPoP keys).
- **Consulted:** Provides technical or legal guidance prior to public statements.
- **Informed:** Receives standard template notifications and ETA updates.

---

## 3. Acquirer & Payment Gateway Notification Protocol

When Vesper Edge nodes fail to synchronize their cryptographic ledger (`ghost-ledger`) with the cloud backend within the strict RPO threshold defined in the [BIA](../business_context_bia.md), the Acquirer communication protocol is activated.

### 3.1. Escalation Timeline

```mermaid
sequenceDiagram
    autonumber
    participant VesperNOC as Vesper NOC
    participant VesperAPI as Vesper Ingestion API
    participant Acquirer as Acquiring Gateway
    participant CISO as Vesper CISO

    Note over VesperNOC,VesperAPI: Incident: Subset of Edge Terminals fail to sync (T-0)
    VesperAPI-->>VesperNOC: Alert: Telemetry Silence > 30m
    VesperNOC->>Acquirer: Initial Notification (T+4h): Delay in Batch Settlement
    Acquirer-->>VesperNOC: Ack: Awaiting Technical Assessment
    VesperNOC->>CISO: Escalate: Suspected Cellular Blackout vs DDoS
    CISO->>Acquirer: Status Update (T+12h): BCP Activated, Offline Mode Active
    Note over VesperAPI,Acquirer: Connectivity Restored (T+24h)
    VesperAPI->>Acquirer: Batch Transmission of Hash-Chained Payload
    CISO->>Acquirer: Final Resolution (T+36h): Zero Data Loss Verified
```

### 3.2. Secure Communication Channels
All communication with acquiring banks containing sensitive diagnostic data MUST occur over mutually authenticated, encrypted channels:
- **Primary:** Dedicated B2B Slack Connect / Microsoft Teams shared channels (End-to-End Encrypted).
- **Secondary:** PGP-encrypted email to designated Acquirer Incident Response aliases.
- **Urgent / Out-of-Band:** Direct mobile contact to Acquirer L3 Duty Managers via encrypted VoIP (Signal / WhatsApp Business).

---

## 4. Merchant Communication Templates

To ensure consistent, rapid, and legally compliant messaging during outages, L1 NOC must use the following templates for Merchant-facing communications (via StatusPage, Email, and in-app push notifications).

### Template A: Network Partition / Cloud Outage (Offline-First Activated)
**Subject:** [ALERT] Vesper Platform Alert: Cloud Connectivity Degradation - Offline Mode Active
**Body:**  
> "Dear [Merchant Name],  
> We are currently experiencing a connectivity degradation affecting our primary cloud ingestion endpoints.  
> **Impact:** Your terminal has automatically switched to **Offline-First Mode**. You can continue processing transactions securely without interruption.  
> **Action Required:** None. Do not restart your device. Your transactions are securely buffered in the hardware enclave.  
> **Next Update:** We are actively investigating and will provide an update within [XX] minutes."

### Template B: Terminal Compromise / Tampering Detected
**Subject:** [CRITICAL] Hardware Tampering Detected on Terminal [Device ID]
**Body:**  
> "Dear [Merchant Name],  
> Our real-time RASP (Runtime Application Self-Protection) telemetry has detected unauthorized access attempts on Terminal ID: **[Device ID]**.  
> **Impact:** To protect cardholder data, the cryptographic keys on this device have been instantly revoked (Zero-Trust isolation). The terminal is currently locked.  
> **Action Required:** Please remove this device from the sales floor immediately. Contact Vesper Support at [Number] to initiate a hardware replacement protocol and forensic review."

---

## 5. Post-Mortem & Cryptographic Reconciliation

Following the resolution of a Sev-1 or Sev-2 incident, Vesper mandates the distribution of a **Technical Post-Mortem** within 72 hours. 

### 5.1. Report Distribution Matrix
- **Acquiring Banks:** Full Technical RCA (Root Cause Analysis) including cryptographic verification logs and $H_n$ hash-chain continuity proofs.
- **Regulators:** Summary RCA focusing on DORA compliance, tenant data governance preservation, and consumer impact metrics.
- **Merchants:** High-level summary focusing on service uptime, financial reconciliation assurances, and preventative measures deployed.

### 5.2. Link to Recovery Runbooks
For the technical execution of system recovery, DPoP key rotation, and SQLite ledger synchronization after a major outage, refer directly to the [BCP & DRP Runbook](./bcp_drp_runbook.md).
