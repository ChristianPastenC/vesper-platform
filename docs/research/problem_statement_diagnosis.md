# Contextual Diagnosis, Causal Evaluation & Structural Problem Definition

## 1. Organizational and Operational Context

The Vesper Core Platform operates within the architectural perimeter of mobile payment acquiring and financial technology (PayTech/Fintech). The technical infrastructure powers mobile Point-of-Sale (mPOS) terminals via native SDK libraries (`@vesper-core/ghost-ledger`) running on commercial Android and iOS devices.

Operational deployments face intermittent radio-frequency (RF) degradation across four representative commercial verticals:
1. **Last-Mile Logistics & Distribution:** Field collections in urban peripheries, highway tunnels, and reinforced concrete basements with cellular carrier fading.
2. **Mass Events & Sports Stadiums:** Severe RF spectrum saturation and transport-layer packet loss during peak attendance.
3. **Line-Busting Mobile Retail:** Micro-outages occurring during active network handovers between enterprise Wi-Fi access points and cellular (4G/5G) towers.
4. **Interurban & Public Transit:** Travel through coverage dead zones without terrestrial cell towers or repeater infrastructure.

Under strict regulatory oversight from banking and data-protection authorities (CNBV Circular Única de Bancos, Ley Fintech, LFPDPPP, and PCI-DSS v4.0), transaction processing involves Primary Account Numbers (PAN) and Sensitive Authentication Data (SAD: PIN blocks, EMV cryptograms), whose retention on secondary storage media is strictly prohibited.

---

## 2. Qualitative Operational & Architectural Diagnosis

Because proprietary acquiring telemetry and controlled field-survey datasets are outside the scope of this repository, this diagnosis grounds architectural decisions in verifiable technical constraints, hardware/compiler physics, and regulatory mandates rather than unverified volume or percentage estimates:

### 2.1. Consolidated Operational & Architectural Risk Matrix

| ID | Risk / Constraint Dimension | Category | Diagnostic Finding | Architectural Impact on Vesper |
| :--- | :--- | :--- | :--- | :--- |
| **R1** | Transactional interruption during network drops | Continuity | Synchronous fail-closed clients abort in-flight payments when cellular/Wi-Fi sockets collapse under degraded RF conditions. | Justifies an offline-first deferred ingestion engine in volatile memory. |
| **R2** | Bounded window for transient cellular dropouts | Telecom | Most urban micro-outages and Wi-Fi/cellular handovers are temporary rather than permanent outages, requiring a strictly time-bounded containment window. | Establishes the 900 s (`15 min`) volatile containment window (`MTPD`). |
| **R3** | Duplicate charges upon uncoordinated reconnection | Integrity | Blind client retries after ambiguous timeouts can cause duplicate settlement attempts unless deduplicated server-side. | Requires server-side atomic Redis idempotency locks (`SET NX EX 900`). |
| **R4** | Regulatory compliance regarding local Flash storage | Compliance | **Absolute prohibition** of post-authorization SAD retention and unencrypted PAN storage (PCI-DSS v4.0 Req. 3.2/3.4, CNBV CUB). | Dictates a strict Zero-Disk memory retention policy. |
| **R5** | Checkout friction and session eviction | Operations | Abrupt errors and forced re-authentication degrade point-of-sale flow and drive merchant and customer churn. | Requires sub-100 ms transparent local trapping (`RTO` target). |
| **R6** | Managed runtime memory limitations (React Native) | Architecture | Immutable JavaScript strings and non-deterministic garbage collection prevent deterministic in-place memory wiping. | Requires a native C++20 JSI bridge outside the JS GC heap. |
| **R7** | Forensic objection to physical NAND Flash storage | Forensics & Audit | NAND Flash Translation Layer (FTL) wear-leveling algorithms preserve stale physical blocks after SQLite deletion or `unlink`. | Mandates volatile DRAM with `mlock` / `VirtualLock` page locking. |
| **R8** | Requirement for duplicate-free deferred settlement | Backend Go | Reconnections across untrusted networks require cryptographic sender binding and atomic deduplication. | Establishes asymmetric DPoP proofs (RFC 9449) and atomic Redis locks. |

---

## 3. Ishikawa Causal Analysis

```mermaid
graph LR
    subgraph Telecom [1. Network & Telecom]
        T1["RF Shadows in Basements & Tunnels"]
        T2["Wi-Fi / Cellular Handover Disconnects"]
        T3["Rigid Sync Timeouts"]
    end

    subgraph Mobile [2. Mobile Architecture]
        M1["JS String Immutability in Heap"]
        M2["Non-Deterministic Garbage Collection"]
        M3["Software-Only Cryptographic Keys"]
    end

    subgraph Regulatory [3. Regulatory Boundaries]
        R1["PCI-DSS v4.0 Req. 3.2 (Zero SAD in Flash)"]
        R2["NAND Wear Leveling Remanence"]
        R3["CNBV / Ley Fintech / LFPDPPP Sanctions"]
    end

    subgraph Operations [4. Field Operations]
        O1["Blind Retries Risking Double Charges"]
        O2["Checkout Friction on Socket Drop"]
        O3["Customer Abandonment at POS"]
    end

    Problem["TRANSACTIONAL PARALYSIS<br>& INVIABILITY OF DISK STORAGE"]

    Telecom --> Problem
    Mobile --> Problem
    Regulatory --> Problem
    Operations --> Problem

    style Problem fill:#7f1d1d,stroke:#ef4444,stroke-width:2px;
    style Telecom fill:#1e1b4b,stroke:#6366f1,stroke-width:1px;
    style Mobile fill:#1e1b4b,stroke:#6366f1,stroke-width:1px;
    style Regulatory fill:#1e1b4b,stroke:#6366f1,stroke-width:1px;
    style Operations fill:#1e1b4b,stroke:#6366f1,stroke-width:1px;
```

---

## 4. Qualitative Business & Regulatory Risk Assessment

Without empirical production telemetry from a specific acquirer, financial and operational exposure is evaluated qualitatively across three risk vectors:

* **Direct Transactional Abandonment (TAR):** Aborting in-flight payments during temporary RF fades results in uncollected gross transaction volume, lost Merchant Discount Rate (MDR) fees, and merchant attrition (*churn*) in field verticals.
* **Dispute and Chargeback Overhead:** Uncoordinated client reattempts after ambiguous network timeouts generate duplicate-charge disputes before consumer protection bodies (e.g., CONDUSEF), increasing manual reconciliation and arbitration overhead.
* **Regulatory & Sanction Exposure:** Persisting cardholder data on Flash storage exposes payment facilitators to PCI-DSS decertification, CNBV supervisory sanctions under Ley Fintech / Circular Única de Bancos, and personal-data penalties under Mexican data-protection law (LFPDPPP).

---

## 5. Formal Problem Statement

> **Core Problem Statement:**  
> Operational paralysis and transactional abandonment in mobile Point-of-Sale (mPOS) field environments caused by wireless network instability, compounded by regulatory prohibitions against secondary non-volatile persistence (Flash NAND/SQLite) under PCI-DSS v4.0 Req. 3.2, and by the inability of managed JavaScript runtimes to enforce deterministic cryptographic zeroization in RAM and atomic idempotency upon reconnection.

---

## 6. Vesper Solution Mapping Matrix

| Diagnostic Cause | Operational Manifestation | Vesper Engineered Countermeasure |
| :--- | :--- | :--- |
| **Radio Intermittency** | TLS socket disconnects during commercial field routes. | **Volatile Ring Buffer:** $\text{TTL} = 900\text{ s}$ ($\text{MTPD}$), $\text{RPO} = 0\text{ s}$, $\text{RTO} < 100\text{ ms}$ (design targets). |
| **Heap Memory Scraping** | Plaintext card data retained in managed JavaScript heap. | **Native C++20 Core (`ghost-ledger`):** `memset_s` active zeroization with compiler barriers & `mlock` page locking. |
| **PCI-DSS Flash Prohibition** | Wear leveling leaves plaintext blocks upon SQLite file deletion. | **Hardware Enclave (StrongBox / Secure Enclave):** Ephemeral AES-256-GCM without secondary storage I/O. |
| **Field Reattempt Collisions** | Uncoordinated manual or client retries causing duplicate charges. | **Go Ingestion (`vesper-ingestion` / `demo-backend`):** Asymmetric DPoP (RFC 9449) and atomic Redis `SET NX EX 900` locks. |
