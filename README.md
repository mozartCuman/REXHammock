<div align="center">

<img src="assets/logo.svg" alt="REXHammock — crown and hammock" width="720" />

# R E X H A M M O C K

### NETWORK OBSERVABILITY & INFRASTRUCTURE INTELLIGENCE

*The king rests. The network never sleeps.*

![REX Systems](https://img.shields.io/badge/REX-SYSTEMS-C7A66A?style=for-the-badge&labelColor=0B1628)
![Status](https://img.shields.io/badge/STATUS-0.2.0--DEMO-0B1628?style=for-the-badge)
![Architecture](https://img.shields.io/badge/ARCHITECTURE-MODULAR-0B1628?style=for-the-badge)
![Rights](https://img.shields.io/badge/RIGHTS-RESERVED-C7A66A?style=for-the-badge&labelColor=0B1628)

**Observe the infrastructure. Understand its behavior. Anticipate failure.**

[Vision](#01--vision) · [Capabilities](#02--capabilities) · [Architecture](#03--reference-architecture) · [Roadmap](#06--development-roadmap) · [Rights](#08--intellectual-property)

</div>

---

## 01 / Vision

**REXHammock** is a modular platform concept for observing the health, availability and behavior of systems and network infrastructure.

Its identity comes from a simple metaphor: a king resting in a hammock while remaining aware of everything happening across his kingdom. The crown represents oversight; the hammock represents the confidence that comes from a system that makes its condition visible.

The engineering objective is to transform fragmented infrastructure signals into actionable situational awareness, without coupling the monitoring platform to the applications it observes.

REXHammock is intended to operate as an independent system, with explicit integration boundaries and a focus on reliability, extensibility and operational clarity.

> A quiet dashboard should mean a healthy system, not an absence of information.

## 02 / Capabilities

The following capabilities define the long-term target scope. The public standalone demo implements synthetic health states, latency, regional visualization, rolling metrics and a state-transition timeline. Remote probes, persistent telemetry and integration adapters remain future work.

| Domain | Intended capability |
| :--- | :--- |
| **Availability** | Health checks, endpoint reachability and service status |
| **Latency** | Round-trip measurements, response-time trends and degradation indicators |
| **Geographic intelligence** | Regional and global infrastructure views, with measurements attributed to their observation points |
| **Network relationships** | Logical links, observed route information and dependency visualization |
| **Telemetry** | Collection, normalization and aggregation of timestamped observations |
| **Incident awareness** | State transitions, alert deduplication and incident timelines |
| **Integration** | Modular adapters and versioned interfaces for external systems |
| **Operational history** | Historical metrics, availability windows and reproducible diagnostic evidence |

## 03 / Reference architecture

The following diagram describes the proposed independent architecture, not a verified deployment topology.

```mermaid
flowchart TB
    A["Authorized observation targets"] --> B["Regional probes / adapters"]
    B --> C["Telemetry ingestion"]
    C --> D["Normalization and validation"]
    D --> E[("Metrics and event storage")]
    E --> F["Health and correlation engine"]
    F --> G["Observability dashboard"]
    F --> H["Incident and alert management"]
    E --> I["Integration API"]
    I --> J["External applications"]

    classDef core fill:#0B1628,stroke:#C7A66A,color:#F2F4F7;
    classDef data fill:#16263C,stroke:#8295B0,color:#F2F4F7;
    class C,D,F,G core;
    class B,E,H,I data;
```

### Architectural boundaries

- **Collection:** authorized, configurable observations with timeouts and rate limits.
- **Processing:** explicit measurement semantics, timestamps, validation and deduplication.
- **Storage:** separation of infrastructure metadata, observations and incident records.
- **Presentation:** dashboards and geographic views decoupled from collection.
- **Integration:** adapters and contracts rather than direct dependencies on external application internals.

No application should need to become part of REXHammock merely to be observed by it.

## 04 / Measurement model

| Signal | Interpretation |
| :--- | :--- |
| Availability | Successful checks relative to the applicable observation window |
| Latency | Elapsed time measured from a defined observation point |
| Packet loss | Missing responses relative to sent probes, where applicable |
| Jitter | Variation in measured delay using a defined method |
| Service health | Application-level response and configured health criteria |
| Route observations | Visible hops and transitions reported by an authorized probe |

A failed probe is not automatically proof of a failed service. REXHammock's design should distinguish an unavailable target, an unavailable observer, an inconclusive measurement and missing telemetry.

Route information is an observation from a particular vantage point, not a guaranteed reconstruction of the physical Internet. Regional isolation and multiple observation points are research goals.

## 05 / Engineering principles

- **Modularity:** each subsystem must have a clear responsibility and replaceable boundaries.
- **Resilience:** collection failures must not silently become healthy results.
- **Evidence:** every health assertion should be traceable to a measurement and its timestamp.
- **Security:** observe only authorized targets; apply least privilege and protect credentials.
- **Privacy:** avoid exposing real infrastructure topology, addresses, customer data or internal configurations.
- **Portability:** keep the standalone edition independent of any specific monitored application.

## 06 / Development roadmap

| Phase | Objective | Public status |
| :--- | :--- | :--- |
| I · Foundation | Define standalone architecture, scope and telemetry contracts | Documented |
| II · Laboratory | Build reproducible synthetic observations and fault scenarios | Synthetic demo available; optional same-origin HTTP check |
| III · Observatory | Implement metric history and health-state visualization | In-memory rolling metrics and dashboard available |
| IV · Geography | Add regional observers and geographic correlation | Schematic synthetic view available; real observers pending |
| V · Intelligence | Develop incident correlation, alerting and degradation analysis | State-transition timeline available; advanced correlation pending |
| VI · Integration | Document adapter interfaces and operational deployment | Planned for public edition |

## 07 / Standalone demonstration

**Version: 0.2.0-demo.** A new, independently authored demonstration of the REXHammock concept, not a copy of the original private laboratory.

The demo is local-first and dependency-free at runtime apart from a modern browser and a local static HTTP server. It does not probe real network targets, collect production telemetry, or incorporate external application source code.

### Run locally

Clone the public repository:

```bash
git clone https://github.com/mozartCuman/REXHammock.git
cd REXHammock
```

With Python 3, start a loopback-only static server. On Windows:

```cmd
py -m http.server 8765 --bind 127.0.0.1
```

On Linux or macOS:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [http://127.0.0.1:8765](http://127.0.0.1:8765) in a modern browser. Stop the server with Ctrl+C. If port 8765 is occupied, select another available port and use the corresponding URL.

### Explore the observatory

- Six fictional observation points labeled with real geographic regions.
- Normal operation, outage, latency degradation and missing-observer scenarios.
- Rolling availability and coverage metrics, with unknown samples excluded from availability rather than treated as healthy.
- Mean latency of responding samples and current observer status.
- Incident state-transition history, including recovery.
- Pause, single-step and reset controls.

Regional measurements and links are synthetic, generated deterministically from the simulation tick. The geographic diagram is schematic, not a real route map. History is in memory and is reset on reload. The 60-tick window is not a production SLA measurement.

### Measurement boundaries

- The optional experimental check sends a real HEAD request for the local logo every five seconds after completion, with a three-second timeout. Browser elapsed time includes server processing. Stop checks separately from Pause.
- Regional loss models batches of 100 attempts per known tick, with 0, 8 or 100 failures for healthy, degraded or down states. Jitter is the mean absolute latency change between adjacent responding ticks. Missing responses break pairs.
- Compare regional, hub and mesh diagrams. Switching links changes visualization only. Acknowledge active incidents until automatic recovery. Export only synthetic observations and transitions as JSON.
- The dashboard imports the simulation core and metrics module. The latter exposes an injectable HTTP request function. No configuration or package installation is required.

### Repository layout

```text
REXHammock/
├── assets/logo.svg          # Vector adaptation of the crown-and-hammock identity
├── src/dashboard.mjs        # Interface and timers
├── src/metrics.mjs          # Quality, incidents, topology and HTTP
├── tests/metrics.test.mjs   # Integration and metric tests
├── src/core.mjs             # Deterministic simulation and health calculations
├── tests/core.test.mjs      # Core unit tests
├── index.html               # Standalone observatory UI
├── RIGHTS.md                # Rights-reservation notice
└── README.md
```

### Test the core

With Node.js 20 or later:

```bash
node --test
```

Tests cover the simulation, transitions, rolling windows, quality, incident recovery, topology and request failures.

### Scope and disclosure

The public edition contains only a new synthetic implementation and public-facing documentation. It is not the original private laboratory and should not be considered a production-ready monitoring platform. Remote collection, persistence, public integration contracts and independent deployment validation remain pending.

## 08 / Intellectual property

**Copyright © 2026 Mozart Cuman, to the extent of rights owned by the author. All rights reserved.**

This project is publicly presented for portfolio and research visibility. It is **not offered under an open-source license**.

- No permission for third-party commercial use, sale, commercial redistribution or incorporation into commercial products is granted.
- No patent license or grant of patent rights is provided by this notice.
- No general permission to reproduce, modify or redistribute the work is granted.
- Public visibility does not transfer ownership or waive intellectual property rights.
- Rights arising under applicable law and the GitHub Terms of Service remain unaffected.
- Third-party materials, if any, remain subject to their respective rights and licenses.

Any additional permission must be obtained separately in writing from the relevant rights holder.

See [RIGHTS.md](RIGHTS.md) for the repository rights notice. This is not a finalized custom licensing agreement.

## 09 / Author

**Mozart Cuman**  
Software Engineering · Systems Architecture · Applied Research

[![GitHub](https://img.shields.io/badge/GitHub-mozartCuman-0B1628?style=flat-square&logo=github&logoColor=C7A66A)](https://github.com/mozartCuman)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0B1628?style=flat-square&logo=linkedin&logoColor=C7A66A)](https://www.linkedin.com/in/mozart-cuman-albuquerque/)

---

<div align="center">

**REXHAMMOCK**

*Imperium per observantiam.*

**The crown represents oversight. The hammock represents confidence.**

</div>
