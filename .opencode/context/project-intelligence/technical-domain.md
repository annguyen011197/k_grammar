<!-- Context: project-intelligence/technical | Priority: critical | Version: 2.1 | Updated: 2026-03-01 -->

# Technical Domain

**Purpose**: Tech stack, architecture, development patterns for this project.
**Last Updated**: 2026-03-01

## Quick Reference
**Update Triggers**: Tech stack changes | New patterns | Architecture decisions
**Audience**: Developers, AI agents

## Primary Stack
| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| Framework | React 19 + Go | Latest | Modern UI with custom Go backend |
| Language | TypeScript | 5.8.2 | Type safety across frontend/backend |
| Backend | Go + PocketBase | 0.36.5 | Embedded BaaS with custom handlers |
| Database | SQLite (PocketBase) | Built-in | Simple, embedded, managed by PocketBase |
| Styling | Tailwind CSS | 4.x | Utility-first, fast development |
| Auth | PocketBase Auth | Built-in | Secure token-based auth |

## Code Patterns
### API Endpoint (Go + PocketBase v0.36.5)
```go
func AnalyzeHandler(e *core.RequestEvent) error {
  // Check authentication
  if e.Auth == nil {
    return e.JSON(http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
  }

  // Parse request
  var req struct {
    Text string `json:"text"`
  }
  if err := e.BindBody(&req); err != nil {
    return e.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request"})
  }

  if req.Text == "" {
    return e.JSON(http.StatusBadRequest, map[string]string{"error": "Text is required"})
  }

  // Call Gemini API
  analysis, err := callGeminiAI(req.Text, apiKey, model)
  if err != nil {
    return e.JSON(http.StatusInternalServerError, map[string]string{
      "error":   "Failed to analyze text",
      "details": err.Error(),
    })
  }

  // Save to history
  collection, err := e.App.FindCollectionByNameOrId("history")
  if err != nil {
    return e.JSON(http.StatusInternalServerError, map[string]string{"error": "History collection not found"})
  }

  record := core.NewRecord(collection)
  record.Set("user", e.Auth.Id)
  record.Set("original_text", req.Text)
  record.Set("analysis_json", analysis)

  if err := e.App.Save(record); err != nil {
    return e.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to save history"})
  }

  return e.JSON(http.StatusOK, analysis)
}
```

### Component (React + PocketBase)
```typescript
import PocketBase from 'pocketbase';

const pb = new PocketBase('http://localhost:8090');

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await pb.collection('users').authWithPassword(email, password);
      login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    }
  };
}
```

## Naming Conventions
| Type | Convention | Example |
|------|-----------|---------|
| Files (Components) | PascalCase | Login.tsx, Editor.tsx |
| Files (Utilities) | camelCase | auth.tsx, api.ts |
| Components | PascalCase | Login, Editor, Layout |
| Functions | camelCase | handleSubmit, handleCheck |
| Database | snake_case | users, settings, history |
| Go Files | camelCase | analyze.go, middleware.go |

## Code Standards
- TypeScript strict mode enabled
- Explicit types for function parameters and return types
- Interfaces for object shapes, types for unions/primitives
- Avoid `any` - use `unknown` when type is truly unknown
- Functional components with hooks
- Named exports for components
- `clsx` for conditional Tailwind class composition
- Path alias `@/*` for absolute imports
- PocketBase SDK for database operations
- Go handlers for custom API endpoints
- `async/await` for route handlers

## Security Requirements
- PocketBase auth (built-in email/password)
- Auth tokens stored in localStorage
- PocketBase collection rules for data access control
- Input validation with PocketBase schema
- Proper HTTP status codes (200, 201, 400, 401, 403, 500)

## 📂 Codebase References
**Implementation**: `server/main.go` - Go server with PocketBase embedded
**Handlers**: `server/handlers/analyze.go` - Custom API handlers
**Collections**: `server/collections/` - PocketBase collection definitions
**Components**: `src/pages/` - Route components (Login, Editor, History, Settings)
**Utilities**: `src/lib/` - Auth, API utilities
**Config**: package.json, tsconfig.json, vite.config.ts

## Related Files
- Business Domain: business-domain.md
- Decisions Log: decisions-log.md
- AGENTS.md - Agent guidelines for this project
