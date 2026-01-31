---
name: Work Log App Design
overview: Design and document user flows, requirements, and architecture for a personal work log application with LLM-powered year-end review summarization.
todos:
  - id: setup-nextjs
    content: Initialize Next.js project with TypeScript, Tailwind, shadcn/ui
    status: completed
  - id: setup-db
    content: Set up Neon DB (PostgreSQL) with Prisma and define schema
    status: completed
  - id: build-log-crud
    content: Build work log CRUD API routes and UI (dashboard + history)
    status: completed
  - id: build-settings
    content: Build settings page with LLM provider configuration
    status: completed
  - id: build-review
    content: Build review generation page with LLM integration via Vercel AI SDK
    status: completed
  - id: build-review-history
    content: Build review history page with comparison feature
    status: completed
  - id: export-import
    content: Add data export/import functionality
    status: completed
isProject: false
---

# Work Log Summarizer - Requirements & User Flows

## Overview

A personal web application where users log daily work activities throughout the year. At review time, users can input evaluation criteria/goals, and an LLM analyzes the work logs to generate relevant summaries and evidence for each goal.

---

## Core User Flows

### Flow 1: Daily Work Logging

```mermaid
flowchart TD
    A[Open App] --> B[View Today's Log]
    B --> C{Log Exists?}
    C -->|No| D[Create New Entry]
    C -->|Yes| E[Edit Existing Entry]
    D --> F[Enter Work Items]
    E --> F
    F --> G[Save Entry]
    G --> H[Confirmation Toast]
```

**Steps:**

1. User opens the app, lands on dashboard showing today's date
2. If no log exists for today, show empty form; otherwise show existing entry
3. User enters work items in a simple textarea (free-form text)
4. Save - entry is persisted with timestamp

### Flow 2: Browse & Edit Past Logs

```mermaid
flowchart TD
    A[Dashboard] --> B[Open Calendar View]
    B --> C[Select Date/Date Range]
    C --> D[View Log Entries]
    D --> E{Action?}
    E -->|Edit| F[Modify Entry]
    E -->|Delete| G[Confirm Delete]
    E -->|Search| H[Search by Keyword]
    F --> I[Save Changes]
    G --> J[Remove Entry]
    H --> K[Display Filtered Results]
```

**Steps:**

1. Navigate to calendar/history view
2. Browse by month or search by keyword
3. Click any date to view/edit that day's log
4. Support bulk operations (export date range)

### Flow 3: Year-End Review Generation

```mermaid
flowchart TD
    A[Open Review Generator] --> B[Select Date Range]
    B --> C[Enter Evaluation Criteria]
    C --> D[Add Goals/Competencies]
    D --> E[Select LLM Provider]
    E --> F[Generate Summary]
    F --> G[LLM Processes Logs]
    G --> H[Display Results by Goal]
    H --> I{Satisfied?}
    I -->|No| J[Refine Criteria]
    J --> F
    I -->|Yes| K[Export/Copy Results]
```

**Steps:**

1. User navigates to "Generate Review" section
2. Select date range (default: current year)
3. Enter evaluation criteria/goals as a list:

   - "Technical leadership and mentorship"
   - "Project delivery and impact"
   - "Cross-team collaboration"

4. Choose LLM provider from configured options
5. Click "Generate" - LLM analyzes logs against each goal
6. View structured output with relevant work items mapped to each goal
7. Regenerate with refined criteria if needed
8. Export as markdown/PDF or copy to clipboard

### Flow 4: Review History

```mermaid
flowchart TD
    A[Open Review History] --> B[View Past Reviews]
    B --> C[Select a Review]
    C --> D[View Full Details]
    D --> E{Action?}
    E -->|Compare| F[Select Another Review]
    F --> G[Side-by-Side View]
    E -->|Export| H[Export as Markdown]
    E -->|Delete| I[Confirm Delete]
```

**Steps:**

1. Navigate to review history section
2. See list of all previously generated reviews with date ranges
3. Click to view full details of any past review
4. Compare two reviews side-by-side to track progress
5. Export or delete old reviews

### Flow 5: Settings & Configuration

```mermaid
flowchart TD
    A[Open Settings] --> B{Section?}
    B -->|LLM Config| C[Add/Edit API Keys]
    B -->|Data| D[Export/Import Data]
    B -->|Appearance| E[Theme Settings]
    C --> F[Test Connection]
    D --> G[Backup to JSON]
```

---

## Functional Requirements

### FR-1: Work Log Management

- FR-1.1: Create daily work log entries with date and content (simple textarea)
- FR-1.2: Edit existing entries for any past date
- FR-1.3: Delete entries with confirmation
- FR-1.4: Search logs by keyword or date range
- FR-1.5: View logs in calendar format

### FR-2: Review Generation

- FR-2.1: Define multiple evaluation criteria/goals (entered fresh each time)
- FR-2.2: Select date range for analysis
- FR-2.3: Generate LLM summary mapping work to goals
- FR-2.4: Display evidence/examples for each goal
- FR-2.5: Allow regeneration with modified criteria
- FR-2.6: Export results as markdown or copy to clipboard
- FR-2.7: Save generated reviews to history for future comparison

### FR-3: LLM Integration

- FR-3.1: Support OpenAI (GPT-4, GPT-4o)
- FR-3.2: Support Anthropic (Claude)
- FR-3.3: Support local models via Ollama
- FR-3.4: Store API keys securely in environment variables
- FR-3.5: Allow switching providers per request

### FR-4: Data Management

- FR-4.1: Persist data in Neon DB (PostgreSQL)
- FR-4.2: Export all data as JSON backup
- FR-4.3: Import data from backup

---

## Data Model

```mermaid
erDiagram
    WorkLog {
        string id PK
        date date UK
        text content
        datetime createdAt
        datetime updatedAt
    }
    
    GeneratedReview {
        string id PK
        string title
        date startDate
        date endDate
        json criteria
        json results
        string provider
        datetime generatedAt
    }
    
    Settings {
        string key PK
        string value
    }
```

**Simplified schema (2 main tables):**

- `WorkLog` - Daily work entries (one per date)
- `GeneratedReview` - Saved review history with criteria and LLM results

---

## UI Pages/Components

- `/` (Dashboard) - Today's log entry + quick stats
- `/history` - Calendar view + search/filter logs
- `/review` - Review generation wizard
- `/reviews` - Review history list and comparison
- `/settings` - LLM config + data export/import

---

## Technical Architecture

```mermaid
flowchart TB
    subgraph frontend [Frontend - Next.js App Router]
        Pages[Pages/Routes]
        Components[UI Components]
        Hooks[Custom Hooks]
    end
    
    subgraph backend [Backend - Next.js API Routes]
        LogsAPI["/api/logs"]
        ReviewAPI["/api/reviews"]
        SettingsAPI["/api/settings"]
    end
    
    subgraph llm [LLM Providers]
        OpenAI[OpenAI API]
        Anthropic[Anthropic API]
        Ollama[Ollama Local]
    end
    
    subgraph storage [Storage]
        NeonDB[(Neon PostgreSQL)]
    end
    
    Pages --> LogsAPI
    Pages --> ReviewAPI
    Pages --> SettingsAPI
    LogsAPI --> NeonDB
    ReviewAPI --> NeonDB
    ReviewAPI --> OpenAI
    ReviewAPI --> Anthropic
    ReviewAPI --> Ollama
    SettingsAPI --> NeonDB
```

### Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **UI:** Tailwind CSS + shadcn/ui components
- **Database:** Neon DB (PostgreSQL) via Prisma ORM
- **LLM SDK:** Vercel AI SDK (supports multiple providers)
- **State:** React hooks (no additional state library needed)

---

## LLM Prompt Strategy

For review generation, the system will:

1. **Gather context:** Fetch all work logs in date range
2. **Structure prompt:** 

   - System: "You are a helpful assistant analyzing work logs for performance review"
   - User: Include all logs + evaluation criteria

3. **Request format:** Ask LLM to return structured JSON with:

   - Goal name
   - Relevance score (optional)
   - Supporting evidence (quoted from logs)
   - Summary statement

---

## Non-Functional Requirements

- **Privacy:** API keys stored in environment variables, user data in Neon DB
- **Performance:** Instant log saves, review generation < 30s
- **Responsive:** Works on desktop and mobile
- **Simplicity:** Simple textarea input, no complex formatting

---

## Design Decisions (Confirmed)

- Simple textarea for work log entries (no rich text editor)
- No tags/categories functionality
- Evaluation criteria entered fresh each review (no saved templates)
- Review history saved for year-over-year comparison
- Neon DB (PostgreSQL) for cloud-hosted database