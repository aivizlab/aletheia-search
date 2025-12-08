# Research Portal

An AI-powered research assistant that combines web search capabilities with natural language processing to provide accurate, cited answers to your questions.

## Features

- Self-hosted SearxNG integration for web search
- AI-powered answer generation with source citations
- Beautiful, responsive UI with dark mode support
- Message history persistence
- Docker containerization for the backend API
- Two-factor authentication (2FA) support

## Prerequisites

- Node.js 18 or higher
- Docker
- npm or yarn
- SearxNG instance running

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
GROQ_API_KEY=your_groq_api_key
SEARXNG_URL=http://localhost:8080
SEARXNG_API_KEY=your_searxng_key
```

## Installation & Setup

1. Install frontend dependencies:
```bash
npm install
```

2. Build the Docker image for the API:
```bash
npm run docker:build
```

3. Start the API container:
```bash
npm run docker:start
```

4. Start the development server:
```bash
npm run dev
```

## Development

The application consists of two main parts:

- Frontend: React application with TypeScript and Tailwind CSS
- Backend: Python Flask API with GROQ integration

### API Endpoints

- `POST /api/chat`: Main endpoint for chat interactions
  - Accepts: `{ query: string, messages: Message[] }`
  - Returns: `{ answer: string }`

### Frontend Structure

- `/src/components`: React components
- `/src/hooks`: Custom React hooks
- `/src/services`: API integration
- `/src/types`: TypeScript type definitions

## Docker Commands

- Build API image: `npm run docker:build`
- Start API container: `npm run docker:start`
- Stop container: `docker stop searchengine`
- Remove container: `docker rm searchengine`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT