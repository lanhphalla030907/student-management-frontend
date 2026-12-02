# School Management Frontend

React, Vite, TypeScript, and Tailwind CSS v4 frontend for the private-school
management system.

## Development

1. Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the API
   base URL when API integration is ready.
2. Install dependencies with `npm install`.
3. Start the development server with `npm run dev`.

The shared API client is in `src/lib/api-client.ts`. Feature services should use
it for HTTP requests; UI components should not make API calls directly. No
feature API integration or authentication handling is implemented yet.

## Structure

- `src/app`: application composition and router
- `src/components/layout`: shared application shell
- `src/components/ui`: generic UI primitives as they are needed
- `src/features`: feature-owned pages, components, services, and types, added
  when implementing each feature
- `src/lib`: shared client and cross-feature utilities
- `src/types`: shared API types when they are needed
