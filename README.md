# Work Log Summarizer

A personal web application for tracking daily work logs and generating AI-powered year-end review summaries.

## Features

- **Daily Work Logging** - Record your daily tasks, achievements, and activities
- **Calendar View** - Browse and edit past logs with a visual calendar
- **AI-Powered Review Generation** - Analyze work logs against evaluation criteria using LLMs
- **Multiple LLM Providers** - Support for OpenAI, Anthropic, and Ollama (local)
- **Review History** - Save and compare generated reviews over time
- **Data Export/Import** - Backup and restore your data as JSON

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **UI**: Tailwind CSS + shadcn/ui
- **Database**: Neon DB (PostgreSQL) via Prisma
- **LLM Integration**: Vercel AI SDK

## Getting Started

### Prerequisites

- Node.js 18+
- A Neon DB account (or any PostgreSQL database)
- API keys for your preferred LLM provider(s)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up your environment variables:

```bash
cp .env.example .env
```

3. Update `.env` with your configuration:

```env
# Database - Neon DB (PostgreSQL)
DATABASE_URL="postgresql://username:password@host.neon.tech/dbname?sslmode=require"
DIRECT_URL="postgresql://username:password@host.neon.tech/dbname?sslmode=require"

# LLM API Keys (add the ones you want to use)
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."

# Ollama (optional - for local models)
OLLAMA_BASE_URL="http://localhost:11434"
```

4. Generate Prisma client and push schema to database:

```bash
npx prisma generate
npx prisma db push
```

5. Start the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Daily Logging

1. Visit the home page to log today's work
2. Enter your tasks, achievements, and activities in the text area
3. Click "Save" to persist your entry

### Browsing History

1. Navigate to "History" in the navigation
2. Use the calendar to browse by month
3. Click on any date to view or edit that day's log
4. Use the search to filter logs by keyword

### Generating Reviews

1. Navigate to "Generate Review"
2. Select the date range (defaults to current year)
3. Add your evaluation criteria (e.g., "Technical leadership", "Project delivery")
4. Choose your LLM provider
5. Click "Generate Review" to analyze your logs
6. Save the review to history or export as Markdown

### Managing Reviews

1. Navigate to "Past Reviews" to see saved reviews
2. Click "View" to see full details
3. Use Copy/Download buttons to export
4. Compare reviews from different periods

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Run Prisma Studio (database GUI)
npx prisma studio
```

## License

MIT
