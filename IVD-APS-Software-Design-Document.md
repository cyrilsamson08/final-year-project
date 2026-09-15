# IVD-APS: Intelligent Vision Diagnostics and Automated Parametric Simulation System for AI-Assisted Manufacturing Inspection

**Enterprise Software Design Document (SDD)**

---

## 0. Document Purpose

This document describes the architecture, workflow, and technical design of **IVD-APS**, an AI-powered Research & Development (R&D) Component Analysis Platform. It is intended for technical reviewers, engineering teams, and manufacturing R&D stakeholders who need a complete understanding of how the platform is designed, how it operates, and why each design decision was made.

---

## 1. Executive Summary

**IVD-APS is not a Mechanical Inspection System, and it is not a Textile Inspection System.** IVD-APS is a **unified, AI-powered R&D Component Analysis Platform** built for manufacturing R&D departments, where a wide range of prototype components — mechanical parts, textile samples, PCBs, polymer materials, composite materials, and future component types — must be analyzed before they move forward in the production pipeline.

Rather than building a separate inspection tool for every engineering discipline, IVD-APS provides **one common AI workflow** that every uploaded component passes through: acquisition, AI-based component classification, defect detection, engineering analysis, AI-generated recommendations, and reporting. Only at the final stage does the platform route the component into a **domain-specific engineering process** appropriate to what was identified — for example, parametric CAD reconstruction and simulation for supported mechanical parts, or fabric quality analysis for textile samples.

For supported engineering components, the platform automatically performs **Parametric CAD Reconstruction** and **Engineering Simulation** as part of the domain-specific engineering workflow — these are not applied to every uploaded component, but are triggered specifically for components whose engineering domain requires geometry reconstruction and structural validation.

Key characteristics of the platform:

- **Unified AI Pipeline** — a single, reusable workflow shared by every R&D domain
- **Automatic Domain Routing** — the Engineering Workflow Orchestrator decides which specialized processing applies, without operator intervention
- **Conditional, Not Universal, CAD Generation** — parametric CAD reconstruction is performed only for supported engineering components where geometry reconstruction is required, not for every upload
- **Enterprise-Grade Reporting** — every inspection produces a structured PDF report, JSON export, and inspection certificate
- **Scalable, Modular Architecture** — new component domains can be added to the platform without redesigning existing layers

The current implementation focuses on establishing the full end-to-end pipeline — data acquisition, AI classification and defect detection, engineering interpretation via Gemini, and domain-specific processing modules — with the platform designed from the outset to scale toward industrial deployment.

---

## 2. Introduction

### 2.1 What Is R&D in a Manufacturing Context?

Research & Development (R&D) in manufacturing is the stage where new components, materials, and prototypes are designed, tested, and validated **before** they are approved for mass production. R&D teams work with a wide variety of physical samples — a machined mechanical bracket one day, a woven textile sample the next, a prototype PCB the day after — and each of these requires inspection to confirm quality, structural integrity, and manufacturing correctness.

### 2.2 Why Manufacturing Companies Maintain R&D Departments

R&D departments exist to reduce the risk of costly errors reaching full-scale production. By catching defects, dimensional deviations, and material inconsistencies early — at the prototype stage — companies avoid expensive rework, product recalls, and production line downtime. R&D is also where new materials and component designs are validated against engineering standards before they are trusted at scale.

### 2.3 Why AI Is Useful for R&D Inspection

Traditional R&D inspection is manual, slow, and dependent on the expertise of individual engineers, which introduces inconsistency between inspectors and limits throughput. AI changes this by:

- Providing **consistent, repeatable** defect detection regardless of who runs the inspection
- Processing **visual and geometric data simultaneously** (RGB + LiDAR) to catch defects a human eye might miss
- Generating **engineering-grade interpretations**, not just raw detections, through generative AI (Gemini)
- Enabling **faster turnaround** on inspection cycles, which shortens R&D iteration time
- Building a **historical dataset** of inspections that can be used for trend analysis and continuous quality improvement

### 2.4 Why a Centralized Platform Is Required

Without a centralized platform, each engineering domain (mechanical, textile, electronics, polymer, composite) would require its own standalone inspection tool, its own database, and its own reporting format. This fragmentation makes it difficult to compare data across domains, maintain consistent quality standards, or scale the organization's inspection capability. IVD-APS solves this by providing **one platform, one workflow, one database**, with domain-specific processing plugged in as modular components rather than separate systems.

### 2.5 Additional Engineering Processing for Supported Domains

Although the platform supports multiple R&D domains through one common AI workflow, certain engineering domains require additional engineering processing beyond classification and defect detection. In particular, mechanical and other geometry-based components may require **Parametric CAD Reconstruction** and **Engineering Simulation** to be fully validated from an engineering standpoint. These additional processes are triggered automatically by the **Engineering Workflow Orchestrator** (Section 9) only when the identified component's domain calls for them — they are never applied universally across all component types.

---

## 3. Core Workflow

Every uploaded R&D component — regardless of its type — follows the same top-level workflow. The common AI pipeline is identical for every component; only the domain-specific engineering module selected by the Engineering Workflow Orchestrator changes based on what was identified.

```
Upload R&D Component
        │
        ▼
Image / Data Acquisition
        │
        ▼
AI Component Classification
        │
        ▼
Defect Detection
        │
        ▼
Engineering Analysis
        │
        ▼
Engineering Workflow Orchestrator
        │
        ▼
Automatically Select Domain-Specific Engineering Module
        │
        ├──────────────┬──────────────┬──────────────┬──────────────┐
        ▼              ▼              ▼              ▼              ▼
   Mechanical       Textile       Electronics      Polymer       Composite
        │              │              │              │              │
   Automated      Fabric Quality   PCB           Material      Structural
   Parametric CAD    Analysis      Inspection     Analysis     Integrity
   Reconstruction*                                              Analysis
        │
   Engineering
   Simulation
        │              │              │              │              │
        └──────────────┴──────────────┴──────────────┴──────────────┘
                            │
                            ▼
                AI Recommendation Engine
                            │
                            ▼
                    Report Generation
                            │
                            ▼
                  Certificate Generation
```
*Automated Parametric CAD Reconstruction runs only when geometry reconstruction is required for the specific mechanical component — it is not a mandatory step.

This workflow is **common to every component type** up through the Engineering Analysis stage. The **Engineering Workflow Orchestrator** (Section 9) is the point at which behavior diverges — it automatically selects the domain-specific engineering module appropriate to the AI's component classification. Note that **Parametric CAD Reconstruction and Engineering Simulation appear only inside the Mechanical (geometry-based) engineering module** — they are not part of the common pipeline, are not mandatory even within that module, and are not executed for textile, electronics, polymer, or composite components. Report Generation and Certificate Generation are shown as two distinct final outputs, both produced from the same finalized Recommendation Engine result.

---

## 4. System Architecture

IVD-APS follows a layered architecture that integrates Artificial Intelligence, Computer Vision, Edge Computing, Engineering Analysis, and Domain-Specific Processing into a single, unified R&D platform. The architecture is intentionally layered so that the **common AI pipeline** (Layers 1–4) never needs to change when a new domain is added — only the Domain-Specific Engineering Layer grows.

The architecture consists of six layers:

1. Data Acquisition Layer
2. Platform Layer
3. AI Intelligence Layer
4. Engineering Intelligence Layer
5. Domain-Specific Engineering Layer
6. Reporting Layer

### 4.1 Complete System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    R&D Component Upload                      │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                DATA ACQUISITION LAYER                        │
│  RGB Camera │ LiDAR │ Edge AI Device (RDK/RDroid)             │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                    PLATFORM LAYER                             │
│  Website │ Project Manager │ Database │ API Services          │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                AI INTELLIGENCE LAYER                          │
│  Component Classification Engine │ Defect Detection            │
│  OpenCV Image Processing │ Gemini Engineering Interpretation   │
│  AI Recommendation Engine                                      │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│              ENGINEERING INTELLIGENCE LAYER                   │
│  Engineering Interpretation │ Damage Assessment                │
│  Engineering Workflow Orchestrator │ Domain Selection           │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│          DOMAIN-SPECIFIC ENGINEERING LAYER                    │
│  Mechanical (Parametric CAD Reconstruction, Engineering        │
│  Simulation) │ Textile │ Electronics │ Polymer │ Composite     │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│              REPORTING & DATA MANAGEMENT LAYER                │
│  PDF Reports │ JSON │ Certificates │ Analytics │ Dashboard     │
└──────────────────────────────────────────────────────────────┘
```

### 4.2 Layer 1 — Data Acquisition Layer

Responsible for capturing raw information from the physical R&D component.

**Inputs:** RGB images, LiDAR depth information, project metadata, component information

**Hardware:** RGB Camera, LiDAR Sensor, RDK/RDroid Edge AI Device

**Responsibilities:**
- Capture component images
- Capture depth and geometry information
- Perform initial preprocessing
- Transfer data securely to the platform layer

### 4.3 Layer 2 — Platform Layer

The central management system through which every R&D component enters the platform. It provides:

- User Authentication
- Project Management
- Component Upload
- Data Storage
- API Communication
- Dashboard Management

### 4.4 Layer 3 — AI Intelligence Layer

The analytical core of IVD-APS. See **Section 5 (AI Component Classification)**, **Section 6 (OpenCV)**, **Section 7 (Gemini)**, and **Section 8 (Recommendation Engine)** for full detail. In summary, this layer performs:

- Component classification
- Defect detection
- Computer vision processing (OpenCV)
- Generative engineering interpretation (Gemini)
- Recommendation synthesis

### 4.5 Layer 4 — Engineering Intelligence Layer

Converts AI output into engineering decisions:

- Damage assessment and severity analysis
- Engineering validation
- Recommendation generation
- **Engineering Workflow Orchestrator** — automatically selects which domain-specific engineering module (Layer 5) applies to the identified component (see Section 9)

### 4.6 Layer 5 — Domain-Specific Engineering Layer

The point at which the common AI pipeline ends and specialized engineering processing begins, as selected by the Engineering Workflow Orchestrator. See **Section 10** for the full breakdown of each domain module, **Section 11** for Parametric CAD Reconstruction, and **Section 12** for Engineering Simulation.

### 4.7 Layer 6 — Reporting Layer

Generates the final professional outputs of an inspection. See **Section 20 (Report Generation)** and **Section 21 (JSON Output)** for full detail.

### 4.8 Why This Architecture?

- A single platform serves multiple R&D domains
- The AI pipeline (Layers 1–4) is fully reusable across every component type
- Engineering processing (Layer 5) is modular and can be extended without redesigning the core platform
- Centralized data management and reporting across all domains
- Architecture is designed to scale toward industrial deployment

---

## 5. AI Component Classification

Before any domain-specific processing can occur, the platform must first determine **what kind of R&D component has been uploaded**. This is the responsibility of the **Component Classification Engine**, the first stage of the AI Intelligence Layer.

The classification engine analyzes the RGB image (and LiDAR geometry, where relevant) and assigns the component to one of the platform's supported engineering domains:

- Mechanical Component
- Textile Sample
- PCB / Electronic Component
- Polymer Material
- Composite Material
- Other future supported component types

This classification result is the single most important decision in the pipeline, because it determines:

1. Which defect-detection models are applied
2. How Gemini frames its engineering interpretation
3. Which domain-specific engineering module (Section 10) the Engineering Workflow Orchestrator routes the component to

**Two distinct decisions happen in sequence:** AI Component Classification determines *what* the component is, while the separate **Engineering Workflow Orchestrator** (Section 9) determines *which engineering pipeline* should process it. Keeping these as two separate stages means the classification model never needs to know anything about engineering workflows, and the Orchestrator never needs to perform its own image analysis — each stage has a single, well-defined responsibility.

Because classification happens **before** any specialized processing, the platform can support new component domains in the future simply by training a new classification category and adding a corresponding domain module — without altering the upstream pipeline.

---

## 6. OpenCV — Computer Vision Processing

OpenCV provides the low-level image processing that both the defect-detection models and Gemini rely on for accurate analysis. Its responsibilities include:

- **Image Enhancement** — improving contrast, brightness, and sharpness so downstream AI models receive clean input
- **Noise Reduction** — filtering out sensor noise and artifacts that could be misread as defects
- **Segmentation** — isolating the component from its background so analysis focuses only on relevant pixels
- **Edge Detection** — identifying boundaries, seams, and structural transitions in the component
- **Contour Detection** — extracting the outline and shape of the component and its features
- **Feature Extraction** — deriving measurable visual characteristics (texture, gradients, shape descriptors) used by the AI models
- **Measurement** — calculating dimensional properties (length, area, proportions) directly from image data

**Why OpenCV is required:** raw camera and LiDAR input is rarely clean enough for direct AI consumption. Lighting variation, sensor noise, and background clutter can all degrade model accuracy. OpenCV acts as the preprocessing and feature-extraction backbone that ensures the AI Intelligence Layer receives consistent, high-quality, and measurable image data — which directly improves the reliability of defect detection and the accuracy of Gemini's engineering interpretation downstream.

---

## 7. Gemini — Engineering Interpretation Engine

Gemini is a **generative AI interpretation layer**, not a defect detector. Defect detection is performed by the platform's dedicated computer vision and machine learning models (Section 6 and the AI Intelligence Layer); Gemini's role begins **after** those models have already produced their raw findings.

Gemini receives:

- AI classification and defect-detection results
- Extracted image features and measurements (from OpenCV)
- Project and component metadata

Gemini generates:

- **Engineering Interpretation** — translating raw detection output into an engineering-meaningful explanation
- **Technical Explanation** — describing what the detected defect or characteristic means in engineering terms
- **Natural Language Summary** — a clear, human-readable description of the component and its condition
- **Recommendation Generation** — proposing next steps or corrective actions based on the findings

By keeping defect detection and interpretation as separate concerns, the platform ensures that Gemini's output is always grounded in verified AI/CV findings rather than being asked to detect defects directly from raw imagery — improving both accuracy and explainability.

---

## 8. Recommendation Engine

The Recommendation Engine is the final synthesis stage of the platform's AI analysis. It combines output from the AI classification/defect-detection models, OpenCV feature data, Gemini's engineering interpretation, and — where applicable — the results of domain-specific engineering processing (Section 10), to produce a complete engineering decision package. This package includes:

- **Confidence Score** — the model's certainty in its classification and defect findings
- **Severity Level** — how serious the detected defect or deviation is (e.g., minor, moderate, critical)
- **Risk Category** — the potential engineering or production risk posed by the finding (e.g., low, medium, high)
- **Engineering Recommendation** — the platform's structured, domain-aware recommendation for how to proceed
- **Corrective Action** — a concrete next step (e.g., re-inspection, rework, escalate to engineering review, approve for next stage)
- **Final Decision** — the consolidated outcome of the inspection, used to drive the report and certificate

This structured output ensures that every inspection produces not just a description of what was found, but a clear, actionable engineering verdict. As shown in the Core Workflow (Section 3), the Recommendation Engine produces its final output **after** the Engineering Workflow Orchestrator's selected domain module has completed, so that domain-specific findings (including CAD reconstruction and simulation results, where applicable) are reflected in the final recommendation before Report Generation and Certificate Generation (Section 20).

---

## 9. Engineering Workflow Orchestrator

The Engineering Workflow Orchestrator is the module responsible for **automatically selecting the correct engineering workflow after AI analysis completes**. It sits within the Engineering Intelligence Layer (Section 4.5) and acts as the routing mechanism between the common AI pipeline and the Domain-Specific Engineering Layer.

Once component classification, defect detection, and engineering analysis have produced their results, the Orchestrator reads the classified domain and automatically dispatches the component to the corresponding engineering module:

- **Mechanical Components** → Automated Parametric CAD Reconstruction (only when geometry reconstruction is required) → Engineering Simulation
- **Textile** → Fabric Quality Analysis
- **Electronics** → PCB Inspection
- **Polymer** → Material Analysis
- **Composite** → Structural Integrity Analysis

### 9.1 Why This Architecture Makes the Platform Scalable

- The Orchestrator decouples the common AI pipeline from domain-specific logic — neither needs to know about the other's internals
- **Adding a new engineering domain requires only registering a new domain module with the Orchestrator — it does not require redesigning the whole platform.** The Data Acquisition, Platform, and AI Intelligence Layers remain untouched
- Each domain module can evolve independently (e.g., upgrading the simulation engine for Mechanical) without impacting other domains
- The Orchestrator provides a single, auditable decision point for how components are routed, simplifying both testing and future domain expansion

---

## 10. Domain-Specific Engineering Processing

After the common AI workflow (Sections 5–8) completes, the **Engineering Workflow Orchestrator** (Section 9) automatically routes the component to the engineering workflow appropriate to its classified domain. Each module is described below.

### 10.1 Mechanical Components

- Mechanical defect analysis
- **Automated Parametric CAD Reconstruction** (only when required — see Section 11)
- Engineering Simulation (see Section 12)
- Structural validation

### 10.2 Textile

- Fabric quality analysis
- Surface defect analysis
- Pattern verification
- Quality assessment

### 10.3 Electronics

- PCB inspection
- Component verification
- Solder quality analysis
- Missing component detection

### 10.4 Polymer

- Material behaviour analysis
- Surface behaviour analysis
- Manufacturing defect analysis

### 10.5 Composite Material

- Structural integrity analysis
- Surface crack detection
- Layer quality assessment

**Important clarification:** not every uploaded component triggers every process listed above. The Engineering Workflow Orchestrator selects only the processes relevant to the identified component and the severity of its findings.

---

## 11. Automated Parametric CAD Reconstruction

### 11.1 What Is Parametric CAD Reconstruction?

Parametric CAD Reconstruction is the process of converting captured visual and geometric data (RGB imagery + LiDAR point cloud) into a computer-aided design representation in which a component's geometry is defined by editable parameters — dimensions, features, and constraints — rather than a static mesh. This allows the reconstructed model to be modified, re-simulated, or compared against design tolerances.

### 11.2 Why It Is Needed

For mechanical R&D components, a flat image or raw point cloud is not sufficient for engineering validation. Parametric CAD reconstruction converts captured geometry into a structured, editable model that engineers can use for simulation, tolerance checking, and design comparison — bridging the gap between a physical prototype and a usable engineering digital asset.

### 11.3 When It Is Executed

CAD reconstruction is triggered automatically by the Engineering Workflow Orchestrator (Section 9), **immediately after a component has been routed to the Mechanical engineering module** and only when the Engineering Analysis stage indicates that geometric reconstruction is required for the specific component. It does not run as part of the common AI pipeline and does not run for components routed to any other domain module.

### 11.4 Which Component Types Support It

**CAD reconstruction is executed only for supported geometry-based engineering components when engineering reconstruction is required** — primarily mechanical components with well-defined geometric features. It is **not** applied universally to every uploaded component; textile, PCB, polymer, and composite samples do not go through CAD reconstruction unless their engineering workflow specifically calls for it.

### 11.5 AI-Assisted CAD Reconstruction Process

1. LiDAR-captured point cloud and RGB imagery are fused to build a 3D representation of the component
2. Geometric feature recognition identifies edges, surfaces, and structural features
3. Recognized features are converted into parametric constructs (dimensions, constraints, feature trees)
4. The reconstructed model is validated against the original captured geometry for accuracy

### 11.6 Parametric Modelling

Rather than producing a fixed, static 3D mesh, the reconstruction process generates a **parametric model** — one where individual dimensions and features remain editable constraints rather than fixed geometry. This parametric structure is what allows the reconstructed component to be directly used in downstream Engineering Simulation (Section 12) and compared against original design intent without manual re-modeling.

### 11.7 CAD Output Formats

Reconstructed models are exported in standard CAD-compatible formats suitable for downstream engineering tools (e.g., STEP or similar neutral exchange formats), enabling integration with existing CAD/CAE software used by the R&D team.

### 11.8 Engineering Benefits

- Enables direct comparison against design intent
- Supports downstream simulation without manual re-modeling
- Provides a reusable digital asset for future design iterations
- Reduces manual reverse-engineering effort

---

## 12. Engineering Simulation

Engineering simulation is executed **only when engineering validation is required** — typically for mechanical components that have undergone Automated Parametric CAD Reconstruction (Section 11) and whose findings warrant deeper structural analysis. Simulation is not a universal step in the workflow; it is invoked by the Mechanical engineering module specifically, and its results are domain-dependent.

For mechanical components, simulation is performed using **Finite Element Analysis (FEA)** techniques and may include:

- **Stress Analysis** — evaluating internal stress distribution under expected load conditions
- **Load Analysis** — assessing how the component behaves under specified force or weight conditions
- **Deformation Analysis** — predicting how the component's geometry changes under applied conditions
- **Structural Validation** — confirming the component meets required structural tolerances before it can be recommended for the next production stage

### 12.1 Validation in Other Engineering Domains

Other engineering domains perform their own engineering validation instead of FEA-based simulation, using techniques suited to their own materials and defect types:

- **Textile** validates through pattern consistency and fabric quality analysis (Section 10.2)
- **Electronics** validates through PCB inspection and solder quality analysis (Section 10.3)
- **Polymer** validates through material behaviour analysis (Section 10.4)
- **Composite** validates through structural integrity and layer quality assessment (Section 10.5)

Simulation results feed back into the Engineering Intelligence Layer, contributing to the final severity/risk assessment and recommendation described in Section 8.

---

## 13. AI Models

The table below maps each pipeline task to a suggested model class. These are reference selections — implementation teams may substitute equivalent models as long as the task's input/output contract to the rest of the pipeline is preserved.

| Task | Suggested Model |
|---|---|
| Component Classification | CNN / Vision Transformer |
| Object Detection | YOLO |
| Segmentation | SAM / U-Net |
| Image Processing | OpenCV |
| Engineering Interpretation | Gemini |
| Recommendation Generation | Rule Engine + Gemini |

**Note:** these model choices are not fixed requirements. Any model can be swapped for an equivalent alternative during implementation (e.g., a different object-detection architecture, or a different segmentation model), provided it fulfills the same role within the AI Intelligence Layer (Section 4.4) and produces output compatible with the downstream Recommendation Engine (Section 8) and Gemini interpretation stage (Section 7).

---

## 14. Website Functional Modules

This chapter describes each page of the IVD-APS website in detail — its purpose, its responsibilities within the platform, and the features it exposes to the user.

### 14.1 Dashboard

**Purpose:** the landing page after login; gives the user a high-level overview of platform activity at a glance.

**Responsibilities:** aggregate recent inspection activity across the user's projects; surface key status indicators.

**Features:** recent inspections list, project status summary, quick links to Upload and Reports, high-level analytics widgets.

### 14.2 Project Management

**Purpose:** organize R&D inspection work into logical projects.

**Responsibilities:** create, rename, archive, and track projects; group related component uploads under a single project for easier comparison.

**Features:** project creation form, project list/search, per-project component count and status, project-level metadata editing.

### 14.3 Upload Module

**Purpose:** the entry point for submitting a new R&D component for inspection.

**Responsibilities:** accept RGB image and LiDAR data, capture project/component metadata, initiate the AI pipeline (Section 3).

**Features:** drag-and-drop upload, metadata entry form, upload progress and validation feedback, association with an existing or new project.

### 14.4 AI Workspace

**Purpose:** the visual, interactive workspace where the AI pipeline's results are displayed for review.

**Responsibilities:** visualize classification, defect detection, engineering interpretation, and — where applicable — CAD reconstruction and simulation results.

**Features:** see **Section 15 (AI Workspace)** for the full dedicated breakdown of this module's internal workflow and views.

### 14.5 Project History

**Purpose:** provide a chronological record of past inspections within a project.

**Responsibilities:** store and surface historical analysis results for longitudinal comparison.

**Features:** timeline view of past inspections, side-by-side comparison of results across inspection runs, filtering by date or component.

### 14.6 Reports

**Purpose:** central access point for all generated inspection deliverables.

**Responsibilities:** store and serve PDF reports, JSON exports, and inspection certificates tied to completed analyses.

**Features:** searchable report list, download/export actions, report preview, certificate verification view.

### 14.7 Analytics

**Purpose:** surface aggregated trends across inspections rather than single-inspection detail.

**Responsibilities:** compute and display statistics across a project or across the whole platform.

**Features:** defect frequency charts, severity distribution, domain breakdown (mechanical vs. textile vs. electronics, etc.), trend-over-time views.

### 14.8 Settings

**Purpose:** platform-level and account-level configuration.

**Responsibilities:** manage notification preferences and general account settings.

**Features:** notification toggles, profile details, display preferences.

### 14.9 User Management

**Purpose:** administration of who can access the platform and what they can do.

**Responsibilities:** manage user accounts, roles, and permissions.

**Features:** user list, role assignment, account activation/deactivation, permission scoping per project or globally.

---

## 15. AI Workspace

The AI Workspace is the page where a user watches and reviews a component's journey through the AI pipeline in real time. It presents the platform's internal workflow (Section 3) as a guided, visual sequence:

```
Upload Component
        │
        ▼
AI Analysis
        │
        ▼
Defect Visualization
        │
        ▼
Engineering Interpretation
        │
        ▼
Domain Selection
        │
        ▼
CAD Reconstruction (if applicable)
        │
        ▼
Simulation (if applicable)
        │
        ▼
Recommendation
        │
        ▼
Report
```

- **Upload Component** — the user submits a component (from the Upload Module, Section 14.3) and enters the AI Workspace to track its analysis
- **AI Analysis** — component classification and defect detection run and their raw results are displayed
- **Defect Visualization** — detected defects are overlaid on the component's image/geometry so the user can see exactly what was found and where
- **Engineering Interpretation** — Gemini's technical explanation and summary (Section 7) are shown alongside the raw findings
- **Domain Selection** — the Engineering Workflow Orchestrator's routing decision (Section 9) is displayed, showing which domain module the component was sent to
- **CAD Reconstruction (if applicable)** — for mechanical components requiring it, the reconstructed parametric model (Section 11) is rendered using Three.js for the user to inspect
- **Simulation (if applicable)** — where Engineering Simulation (Section 12) was executed, its results (stress, load, deformation, structural validation) are displayed
- **Recommendation** — the Recommendation Engine's final decision package (Section 8) is presented
- **Report** — a direct link to the generated Report and Certificate (Section 20) for this inspection

Because CAD Reconstruction and Simulation are explicitly marked "if applicable," the AI Workspace naturally reflects the platform's conditional processing model — a textile or electronics component simply skips those two stages and proceeds directly from Domain Selection to Recommendation.

---

## 16. Database Design

The Data Management Layer is backed by **PostgreSQL**, chosen for its reliability, relational integrity, and support for structured, queryable inspection data.

### 16.1 Core Entities

- **Users** — account credentials, roles, and permissions
- **Projects** — logical grouping of related component inspections, owned by a user
- **Components** — individual uploaded R&D components, linked to a project, storing metadata and classification results
- **Analysis Results** — AI/CV/Gemini output for a given component: classification results, defect findings, confidence/severity/risk scores, and recommendations, plus (where applicable) CAD and simulation status
- **Reports** — generated PDF/JSON/certificate outputs linked to a completed analysis
- **History** — audit trail of inspection activity over time, supporting trend analysis
- **JSON (Structured Export)** — machine-readable representation of analysis results for integration with external engineering tools (see Section 21)

### 16.2 Relationships

- A **User** owns many **Projects**
- A **Project** contains many **Components**
- Each **Component** has one associated **Analysis Results** record (per inspection run)
- Each **Analysis Results** record produces one or more **Reports**
- **History** references past **Analysis Results** and **Component** records for longitudinal comparison

This relational structure ensures that every inspection is traceable back to its originating project, user, and raw analysis data — supporting both reporting and future analytics needs.

---

## 17. API Design

IVD-APS uses a REST API architecture to coordinate communication between the platform's components:

```
Frontend (React + TypeScript)
        │  REST API calls
        ▼
Backend (FastAPI)
        │  Internal service calls
        ▼
AI Engine (Component Classification, Defect Detection, OpenCV, Gemini, Recommendation Engine)
        │  Structured results
        ▼
Database (PostgreSQL)
        │  Persisted analysis data
        ▼
Reporting Service (PDF / JSON / Certificate generation)
```

- The **frontend** communicates with the backend exclusively through REST endpoints (e.g., project creation, component upload, retrieving analysis results, fetching reports)
- The **backend (FastAPI)** handles authentication, request validation, and orchestrates calls to the AI engine
- The **AI Engine** exposes internal service interfaces consumed by the backend rather than being called directly by the frontend, keeping AI orchestration centralized and secure
- Results are persisted to **PostgreSQL** and made available to the **Reporting Service**, which generates the final PDF/JSON/certificate outputs surfaced back to the frontend

This layered API design keeps each component loosely coupled, allowing the AI engine or reporting service to be updated independently of the frontend or database schema.

---

## 18. Hardware Architecture

The hardware layer is the physical interface between the real-world R&D environment and the IVD-APS platform. It is responsible for capturing accurate visual and dimensional information from R&D components and providing high-quality input for AI analysis.

**Important:** the hardware is domain-agnostic. The same RGB camera, LiDAR sensor, and edge AI device serve every supported component type — the hardware layer is never described as being tied to a single engineering discipline such as mechanical inspection.

### 18.1 Hardware Architecture Diagram

```
                     R&D Component
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
   RGB Camera          LiDAR Sensor       Project Metadata
        │                   │                   │
        └──────────────┬────┴───────────────────┘
                        ▼
             RDK / RDroid Edge AI Device
                        │
          Image Preprocessing
          Sensor Synchronization
          AI Inference (Optional)
          Data Packaging
                        │
                        ▼
                IVD-APS Web Platform
```

### 18.2 RGB Camera

**Purpose:** captures high-resolution images of the uploaded R&D component, providing the visual information required for AI-based inspection.

**Captures:** surface appearance, color information, texture, shape, visible defects, manufacturing imperfections.

**Why it's required:** many engineering defects — scratches, surface cracks, color inconsistency, corrosion, missing regions, surface contamination — are visible only in standard imagery, and are the primary input to the defect-detection models.

### 18.3 LiDAR Sensor

**Purpose:** captures three-dimensional information about the component. Unlike a standard camera, LiDAR measures the component's physical geometry.

**Captures:** depth, height, width, surface profile, distance, object dimensions, shape variations.

**Why it's required:** some defects — deformation, warpage, dimensional deviations, uneven surfaces, structural displacement — cannot be identified from RGB imagery alone. Combining RGB with LiDAR gives a comprehensive understanding of the component and is also what enables Automated Parametric CAD Reconstruction (Section 11).

### 18.4 RDK / RDroid Edge AI Device

**Purpose:** acts as the local intelligence unit, connecting the sensors to the IVD-APS platform and performing preprocessing before data reaches the server.

**Responsibilities:**
- Receive camera input
- Receive LiDAR data
- Synchronize sensor information
- Perform preprocessing
- Execute lightweight AI inference (if required)
- Package inspection data
- Send data securely to the backend

**Why Edge AI is used:** lower latency, reduced network traffic, faster inspection turnaround, real-time preprocessing, and improved reliability in industrial environments where network conditions may vary.

### 18.5 Hardware Communication Sequence

1. The operator places an R&D component in the inspection area
2. The RGB camera captures visual information
3. The LiDAR sensor captures depth information
4. The edge device synchronizes the collected data
5. Preprocessing is performed
6. The processed data is transmitted to the IVD-APS platform
7. The platform creates a new inspection project
8. AI analysis begins

### 18.6 Hardware Summary

| Hardware | Purpose |
|---|---|
| RGB Camera | Captures visual information — color, texture, and visible defects |
| LiDAR Sensor | Captures 3D geometry, depth, and dimensional information |
| RDK / RDroid | Performs edge preprocessing, data synchronization, and communication with the platform |

---

## 19. Technology Stack

| Category | Technology | Why Selected | Responsibility |
|---|---|---|---|
| Frontend | React + TypeScript | Component-based UI development with strong type safety, reducing runtime errors across a large, multi-page platform | Renders all Presentation Layer pages (Section 14) and handles user interaction |
| Styling | Tailwind CSS + Ant Design | Combines utility-first rapid styling (Tailwind) with pre-built enterprise UI components (Ant Design), speeding up development of dashboards and data-heavy tables | Provides consistent, professional visual design across the platform |
| Backend | FastAPI (Python) | High-performance async Python framework with native support for data validation and automatic API documentation, well-suited to an AI-heavy backend | Handles authentication, business logic, and orchestration between frontend, AI engine, and database |
| Database | PostgreSQL | Mature relational database with strong data integrity guarantees, well-suited to the structured entity relationships described in Section 16 | Persists users, projects, components, analysis results, and report metadata |
| Computer Vision | OpenCV | Industry-standard, well-optimized library for image preprocessing and feature extraction (Section 6) | Prepares and extracts measurable features from raw image data |
| AI Framework | YOLO / TensorFlow / PyTorch | Provides flexible, production-proven model architectures for object detection (YOLO) and general deep learning (TensorFlow/PyTorch) | Powers component classification and defect-detection models (see also Section 13, AI Models) |
| Generative AI | Gemini | Strong multimodal reasoning and natural-language generation capability, suited to translating structured AI/CV findings into engineering-grade explanations | Generates engineering interpretation, technical explanation, and recommendations (Section 7) |
| 3D Visualization | Three.js | Widely used WebGL-based library for rendering 3D content directly in the browser | Visualizes LiDAR point clouds and reconstructed CAD geometry in the AI Workspace (Section 15) |
| Version Control | Git & GitHub | Industry-standard distributed version control with strong collaboration tooling | Manages source code history and team collaboration |

---

## 20. Report Generation

Every completed inspection produces a structured report package containing:

- **Project Information** — project name, owner, and associated metadata
- **Component Information** — classification result, project metadata, upload details
- **AI Findings** — defect-detection results and extracted image features
- **Engineering Interpretation** — Gemini's technical explanation and natural-language summary
- **Severity** — the severity level assigned by the Recommendation Engine (Section 8)
- **Recommendation** — confidence score, risk category, engineering recommendation, corrective action, and final decision (Section 8)
- **Workflow Executed** — which domain-specific engineering module (Section 10) processed the component
- **CAD Status** — whether Automated Parametric CAD Reconstruction (Section 11) was executed for this component
- **Simulation Status** — whether Engineering Simulation (Section 12) was executed, and a summary of its results if so
- **JSON** — machine-readable export of the full analysis (Section 21)
- **PDF** — formatted, human-readable document suitable for engineering review and archiving
- **Certificate** — a formal record confirming the component was analyzed by the platform, useful for audit and compliance purposes

---

## 21. JSON Output

Every analysis produces a structured JSON export alongside the PDF report and certificate, enabling integration with external engineering tools and downstream systems. A representative example:

```json
{
  "project_id": "PRJ-2026-0143",
  "component_id": "CMP-0091",
  "component_type": "Mechanical",
  "detected_defects": [
    {
      "type": "Surface Crack",
      "location": "Edge Region A",
      "confidence": 0.92
    }
  ],
  "severity": "Moderate",
  "confidence": 0.92,
  "risk_category": "Medium",
  "recommendation": "Recommend rework before proceeding to next production stage",
  "workflow_executed": "Mechanical Engineering Module",
  "cad_generated": true,
  "simulation_completed": true,
  "simulation_summary": {
    "stress_analysis": "Within tolerance",
    "deformation_analysis": "Minor deviation detected"
  }
}
```

For a non-mechanical component, `cad_generated` and `simulation_completed` are simply `false`, and `simulation_summary` is omitted — reflecting that these fields are conditional, not universal, outputs of the pipeline.

---

## 22. AI Model Development

Building and maintaining the AI models that power Component Classification and Defect Detection follows a structured lifecycle:

### 22.1 Dataset Collection
Gathering RGB images and LiDAR captures across the supported component domains (mechanical, textile, electronics, polymer, composite), including both defect-free and defective samples.

### 22.2 Data Annotation
Labeling collected data with ground-truth classifications and defect regions, forming the supervised training foundation for the classification and detection models.

### 22.3 Preprocessing
Applying the OpenCV-based enhancement, noise reduction, and segmentation techniques (Section 6) consistently across the training dataset to match production-time data conditions.

### 22.4 Model Training
Training the component classification and defect-detection models (built on the architectures listed in Section 13) on the annotated, preprocessed dataset.

### 22.5 Validation
Evaluating trained models against held-out validation data to measure classification accuracy, defect-detection precision/recall, and overall reliability before deployment.

### 22.6 Deployment
Integrating validated models into the AI Intelligence Layer, where they serve live classification and defect-detection requests as part of the core workflow (Section 3).

### 22.7 Continuous Learning
Periodically retraining models as new inspection data accumulates in the platform's database (Section 16), allowing accuracy to improve over time and enabling support for new component domains as they are introduced.

---

## 23. Why This Overall Design Works

- **Single platform, multiple domains** — no need for separate systems per engineering discipline
- **Reusable AI Pipeline** — the common workflow (Sections 3–8) is shared across every component type
- **Automatic domain routing** — the Engineering Workflow Orchestrator (Section 9) determines which specialized module (Section 10) applies, without manual selection
- **Conditional specialization** — CAD reconstruction and simulation are applied only where engineering validation requires them, not universally
- **Easy to extend** — new domains can be added by extending classification and registering a new module with the Orchestrator, without redesigning the core platform
- **Centralized data & reporting** — one database, one dashboard, full inspection history and cross-project comparison
- **Scalable Architecture** — designed from the outset to support an Enterprise R&D Platform deployment, not just a single-lab prototype

---

*This document consolidates the system architecture, hardware architecture, software architecture, AI pipeline, Engineering Workflow Orchestrator, Automated Parametric CAD Reconstruction, Engineering Simulation, AI model selection, website functional modules, AI Workspace, database and API design, and report/JSON generation into a single enterprise-grade reference for the IVD-APS platform.*
