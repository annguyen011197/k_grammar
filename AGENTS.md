# Agent Guidelines for kgrammarchecker

## Project Overview

This is a React + Go + PocketBase application for AI-powered grammar checking. The frontend uses Vite with React 19, and the backend is a Go server with PocketBase embedded for auth and database.

## Build/Lint/Test Commands

### Development
```bash
npm run dev          # Start Vite dev server (frontend only)
npm run dev:server   # Start Go server with PocketBase (backend)
```

**Note**: Run both commands in separate terminals for full-stack development.

### Build
```bash
npm run build       # Build frontend with Vite
npm run preview     # Preview the built app
npm run clean       # Remove dist folder
```

### Linting
```bash
npm run lint    # Run TypeScript type checking (tsc --noEmit)
```

### Running a Single Test
No test framework is currently configured. Do not add tests unless explicitly requested.

## Code Style Guidelines

### General Principles
- Keep code simple and readable
- Avoid premature abstraction
- Use TypeScript for all new code
- No comments unless explaining complex business logic
- Prefer explicit over implicit

### TypeScript
- Use explicit types for function parameters and return types
- Use interfaces for object shapes, types for unions/primitives
- Avoid `any` - use `unknown` when type is truly unknown
- Use strict null checks (TypeScript config enforces this)
- Example:
```typescript
interface Correction {
  type: 'spelling' | 'grammar' | 'style' | 'wordiness';
  original: string;
  suggestion: string;
  explanation: string;
  position: { start: number; end: number };
}
```

### React Patterns
- Use functional components with hooks
- Use named exports for components (`export function Login()`)
- Colocate component styles with component using Tailwind classes
- Use `useState` with type inference for simple state
- Define interfaces for component props
- Use `clsx` for conditional Tailwind class composition
- Example:
```typescript
import { clsx } from 'clsx';
<span className={clsx('text-xs font-bold px-2 py-1 rounded uppercase', correction.type === 'grammar' && 'bg-yellow-500/10 text-yellow-500')}>
```

### File Naming
- PascalCase for components: `Login.tsx`, `Editor.tsx`, `Layout.tsx`
- camelCase for utilities/hooks: `auth.tsx`, `api.ts`
- Pages in `src/pages/`, components in `src/components/`, lib utilities in `src/lib/`

### Imports
- Use path alias `@/*` for absolute imports (e.g., `import { useAuth } from '@/lib/auth'`)
- Order imports: React/frameworks → external libraries → internal modules → types
- Group imports with blank lines between groups

### Tailwind CSS
- Use Tailwind 4.x with `@tailwindcss/vite` plugin
- Use semantic color classes (e.g., `text-slate-400`, `bg-blue-600`)
- Use `clsx` + `tailwind-merge` for dynamic classes: `clsx('base', condition && 'added')`
- Prefer utility classes over custom CSS

### Go/Backend
- Use PocketBase SDK for auth and database operations
- Use `async/await` for route handlers
- Use proper HTTP status codes (200, 201, 400, 401, 403, 500)
- Extend Request type for auth: PocketBase provides auth context automatically

### Database (PocketBase)
- Use PocketBase's built-in SQLite database
- Use PocketBase SDK methods for CRUD operations
- Database file: `server/pb_data/data.db` (auto-created)
- Collections defined in `server/collections/*.json`

### API Patterns
- RESTful routes under `/api/*` (custom Go handlers)
- PocketBase built-in routes under `/api/collections/*`
- PocketBase auth tokens stored in localStorage (not httpOnly cookies)
- Auth middleware protects routes via PocketBase rules
- Example middleware:
```typescript
const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.cookies.token;
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};
```

### Error Handling
- Try/catch blocks for async operations
- Return appropriate error responses with status codes
- Log errors server-side with `console.error`
- Display user-friendly error messages on frontend

### Animations
- Use `framer-motion` for complex animations
- Keep animations subtle and performant

## Project Structure

```
src/
  pages/          # Route components (Login, Editor, History, Settings)
  components/     # Reusable UI components (Layout)
  lib/            # Utilities (auth, api)
  App.tsx         # Main app with routing
  main.tsx        # Entry point
  index.css       # Global styles
server/
  main.go         # Go server with PocketBase embedded
  handlers/       # Custom API handlers (analyze.go)
  collections/     # PocketBase collection definitions
  go.mod          # Go module definition
vite.config.ts    # Vite configuration with path aliases
tsconfig.json     # TypeScript configuration
```

## Environment Variables

Create `.env.local` with:
```
GEMINI_API_KEY=your_api_key_here
POCKETBASE_URL=http://localhost:8090
```

## Common Issues

- HMR is controlled by `DISABLE_HMR` env var - don't modify this
- The Go server runs on port 8090
- Uses WAL mode for SQLite database
- Check server console for runtime errors
- PocketBase Admin UI available at http://localhost:8090/_/

## Dependencies

### Key Libraries
- **React 19** - UI framework
- **Go** - Backend server
- **PocketBase** - Auth and database (embedded)
- **framer-motion** - Animations
- **lucide-react** - Icons
- **tailwind-merge** - Class merging
- **clsx** - Conditional classes
- **pocketbase** - PocketBase JavaScript SDK
