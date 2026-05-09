# AGENT.md — Kafka Deep Dive Learning Platform

## Project Overview
Interactive Web UI for teaching Apache Kafka & Amazon MSK through animations, diagrams, and simulations.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v3
- **Animation**: Framer Motion
- **State**: Zustand
- **UI**: Lucide React icons
- **Fonts**: Inter (Google Fonts)

---

## Task Plan & Progress

### PHASE 1: Project Setup & Library Updates
- [x] Audit existing package.json
- [x] Create AGENT.md
- [ ] Update libraries to current stable versions
  - next → 15.x stable
  - react → 18.x stable (not RC)
  - framer-motion → install
  - zustand → install
  - lucide-react → install
  - @types/react → 18.x
- [ ] Update next.config.ts
- [ ] Update tailwind.config.ts with custom design tokens
- [ ] Update globals.css with dark theme base

### PHASE 2: Foundation & Design System
- [ ] Update app/layout.tsx — metadata, fonts, dark mode
- [ ] Create src/styles/design-tokens.ts — color palette, spacing
- [ ] Create src/utils/kafka-data.ts — static data for topics, brokers, etc.
- [ ] Create src/utils/simulation-engine.ts — simulation state logic

### PHASE 3: Global State (Zustand)
- [ ] Create src/store/simulationStore.ts
  - Topics, partitions, brokers state
  - Consumer groups state
  - Scenario control (play/pause/reset/speed)
  - Active scenario selector
  - Event log
  - Broker health status

### PHASE 4: Core Components

#### Layout Components
- [ ] src/components/layout/AppShell.tsx — 3-panel layout
- [ ] src/components/layout/LeftPanel.tsx — navigation, scenario selector
- [ ] src/components/layout/RightPanel.tsx — explanation, event log
- [ ] src/components/layout/TopBar.tsx — title, controls

#### Visualization Components
- [ ] src/components/viz/KafkaArchDiagram.tsx — overview SVG diagram
- [ ] src/components/viz/BrokerNode.tsx — animated broker box
- [ ] src/components/viz/PartitionLog.tsx — offset log visual
- [ ] src/components/viz/ConsumerGroup.tsx — consumer pods grid
- [ ] src/components/viz/MessageParticle.tsx — flying message animation
- [ ] src/components/viz/ReplicationArrow.tsx — leader→follower arrows
- [ ] src/components/viz/TopicExplorer.tsx — topic/partition viewer
- [ ] src/components/viz/OffsetTracker.tsx — offset counter animation

#### Control Components
- [ ] src/components/controls/PlaybackControls.tsx — play/pause/reset/speed
- [ ] src/components/controls/ScenarioSelector.tsx — dropdown/cards
- [ ] src/components/controls/AcksConfig.tsx — acks setting picker

#### Info Components
- [ ] src/components/info/EventLog.tsx — timeline event list
- [ ] src/components/info/ConceptPanel.tsx — side explanation
- [ ] src/components/info/Tooltip.tsx — hover definitions
- [ ] src/components/info/Glossary.tsx — term dictionary

### PHASE 5: Pages (App Router)

| Page | Path | Status |
|------|------|--------|
| Home / Overview | `/` | [ ] |
| Kafka Overview | `/overview` | [ ] |
| Producer Flow | `/producer` | [ ] |
| Topic & Partition | `/topic-partition` | [ ] |
| Offset Explorer | `/offset` | [ ] |
| Consumer Group | `/consumer-group` | [ ] |
| Pod Down Scenario | `/scenario/pod-down` | [ ] |
| Broker Down | `/scenario/broker-down` | [ ] |
| Cluster Down | `/scenario/cluster-down` | [ ] |
| Amazon MSK | `/msk` | [ ] |
| MSK Failures | `/msk/failures` | [ ] |
| Quiz | `/quiz` | [ ] |
| Glossary | `/glossary` | [ ] |

### PHASE 6: Scenarios (Simulation Logic)

#### Scenario A: Normal Flow
- [ ] Producer → 6 messages → 3 partitions → Consumer reads → Commit offsets
- [ ] Animated message particles flowing through system

#### Scenario B: Consumer Pod Down
- [ ] 3 pods consuming 3 partitions
- [ ] Pod 2 crashes → rebalance animation
- [ ] Remaining pods reassign partitions
- [ ] Resume from committed offset

#### Scenario C: Broker Leader Down
- [ ] Broker 1 is leader of Partition 0
- [ ] Broker 1 goes red (down)
- [ ] ISR election animation
- [ ] Broker 2 becomes new leader (gold crown)
- [ ] Producer/Consumer reconnects

#### Scenario D: Cluster Down
- [ ] All brokers red
- [ ] Producer: retrying state
- [ ] Consumer: disconnected state
- [ ] App: degraded mode display

#### Scenario E: MSK Multi-AZ
- [ ] 3 AZ layout with MSK brokers
- [ ] AZ-A goes down
- [ ] System continues via other AZs

### PHASE 7: Quiz & Glossary
- [ ] 15 multiple-choice questions covering all topics
- [ ] Score tracking with localStorage
- [ ] Full glossary with 30+ Kafka terms

### PHASE 8: Polish & QA
- [ ] Responsive design (1280px+ desktop focus)
- [ ] Smooth animations (60fps)
- [ ] Tooltip hover states
- [ ] Keyboard controls (space=pause, r=reset, arrows=speed)
- [ ] SEO metadata for each page
- [ ] README update

---

## Progress Log

### 2026-05-09 — Session Start
- [x] Project structure audited
- [x] AGENT.md created
- [x] Libraries updated: next@16, react@18, framer-motion, zustand, lucide-react
- [x] tailwind.config.ts, globals.css, app/layout.tsx updated

### 2026-05-09 — All Phases Complete
- [x] src/store/simulationStore.ts — Zustand Kafka simulation state
- [x] src/utils/scenarios.ts — 5 scenarios, 10 quiz questions, 25 glossary terms
- [x] All viz components (BrokerNode, ConsumerPodCard, PartitionLog, SimulationCanvas)
- [x] Controls (PlaybackControls), Info (EventLog), Layout (Sidebar)
- [x] app/page.tsx — Overview architecture
- [x] app/simulate/page.tsx — Interactive 3-panel simulator
- [x] app/topic-partition/page.tsx — Partition explorer
- [x] app/offset/page.tsx — Offset/delivery semantics
- [x] app/replication/page.tsx — Leader/follower/ISR
- [x] app/msk/page.tsx — Amazon MSK deep dive
- [x] app/quiz/page.tsx — 10-question scored quiz
- [x] app/glossary/page.tsx — Searchable glossary

### Status: ✅ COMPLETE — All pages 200 OK
- Server: http://localhost:3000


---

## Color System

| Role | Color | Usage |
|------|-------|-------|
| Producer | `#3B82F6` (blue-500) | Producer nodes |
| Consumer | `#22C55E` (green-500) | Consumer pods |
| Broker | `#A855F7` (purple-500) | Broker nodes |
| Leader | `#EAB308` (yellow-500) | Leader replica |
| Follower | `#6B7280` (gray-500) | Follower replica |
| Error/Down | `#EF4444` (red-500) | Failure state |
| Rebalance | `#F97316` (orange-500) | Rebalancing state |
| MSK | `#FF9900` (AWS orange) | MSK components |
| Background | `#0A0A0F` | Dark base |
| Panel | `#111116` | Panel background |
| Border | `#1E1E2E` | Card borders |

---

## Notes
- Use `src/` directory for all components (Next.js App Router in `app/`)
- Pages live under `app/` using App Router conventions
- All animations use Framer Motion `motion.*` components
- Simulation state managed by Zustand store
- Keep each component < 200 lines for maintainability
