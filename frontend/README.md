# OmniParse Phase 2 - Frontend

Complete React/Next.js 14 frontend for OmniParse document processing platform. Built following Crextio design specification with glassmorphism, smooth animations, and responsive UI.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Visit `http://localhost:3000/dashboard` after startup.

## 📁 Project Structure

```
frontend/
├── app/
│   ├── (app)/                         # Authenticated routes
│   │   ├── dashboard/
│   │   │   ├── page.tsx               # Main dashboard (home)
│   │   │   ├── upload/page.tsx        # Upload page
│   │   │   └── processing/page.tsx    # Pipeline visualizer
│   │   └── documents/
│   │       ├── page.tsx               # Document history
│   │       └── [docId]/page.tsx       # Results page
│   ├── globals.css                    # Design tokens, animations, utilities
│   └── layout.tsx                     # Root layout
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx               # Navigation sidebar
│   │   ├── TopBar.tsx                # Header with breadcrumbs
│   │   ├── DashboardLayout.tsx       # Layout wrapper
│   │   └── index.ts                  # Barrel export
│   ├── dashboard/
│   │   ├── ActivityChart.tsx         # Weekly activity bar chart
│   │   ├── UploadZone.tsx            # Drag-drop upload card
│   │   ├── RecentDocuments.tsx       # Recent docs dark card
│   │   ├── DocumentTypeBreakdown.tsx # Doc types progress bars
│   │   └── index.ts                  # Barrel export
├── hooks/
│   ├── useUpload.ts                  # File upload state management
│   ├── useJobStatus.ts               # Pipeline status polling
│   ├── useStreamingResult.ts         # SSE streaming LLM results
│   ├── useDocuments.ts               # Document history pagination
│   └── index.ts                      # Barrel export
├── types/
│   ├── document.ts                   # Full TypeScript definitions
│   └── index.ts                      # Barrel export
├── lib/
│   └── (utilities)
├── public/
│   └── (static assets)
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── postcss.config.js
├── .env.local                        # Environment variables
└── package.json
```

## 🎨 Design System

### Color Palette
- **Primary**: Violet `#7C3AED`
- **Secondary**: Cyan `#06B6D4`
- **Success**: Green `#22C55E`
- **Warning**: Amber `#F59E0B`
- **Error**: Red `#EF4444`
- **Dark**: `#1C1C2E`

### Typography
- **Primary Font**: Inter
- **Mono Font**: JetBrains Mono
- **Display (48px)**: Bold for stats
- **Titles (20px)**: Semibold for section headers
- **Body (14px)**: Regular for content

### Spacing
- Page padding: 32px
- Card padding: 24px
- Card gap: 16px
- Border radius: 20px
- Button padding: 10px vertical, 16px horizontal

### Glassmorphism
- Light: `rgba(255, 255, 255, 0.65)` + `blur(16px)` + `border 1px rgba(255, 255, 255, 0.80)`
- Dark: `#1C1C2E` + `rgba(255, 255, 255, 0.08)` border + `blur(24px)`
- Shadow: `0 4px 24px rgba(124, 58, 237, 0.07)` (light), `rgba(0, 0, 0, 0.20)` (dark)

### Animations
- **Duration**: 150ms fast, 300ms normal, 500ms slow, 1200ms count-up
- **Easing**: `cubic-bezier(0.22, 1, 0.36, 1)`
- **Stagger**: 120ms between child animations
- **Special**: Pulse ring, float, fade-in-up keyframes

## 📱 Screen Specifications

### Dashboard (`/dashboard`)
- Welcome greeting ("Good morning/afternoon/evening, [Name]")
- Status pills (Today/Week/Total)
- Animated stats row (Documents, Fields Extracted, Avg Confidence)
- Bento grid layout:
  - Card A (2/3): Upload zone with drag-drop
  - Card B (1/3): Weekly activity chart
  - Card C (1/3): Recent documents dark card
  - Card D (1/3): Document type breakdown
  - Card E (full): Latest extraction preview

### Upload (`/dashboard/upload`)
- Full-screen centered layout
- Large drop zone with drag-over state
- File preview after selection
- File type/size validation
- "Analyze Document →" gradient button
- Success → redirect to pipeline visualizer

### Pipeline Visualizer (`/dashboard/processing/[jobId]`)
- Left panel (55%): 6-stage vertical visualizer
  - Pending: gray, inactive
  - Active: violet pulse ring + rotating icon
  - Complete: gradient fill + checkmark
  - Connectors: animating fill on completion
- Right panel (45%): Stage details
  - Stage 1-2: Progress indicators
  - Stage 3: Dual OCR progress bars
  - Stage 4: Streaming JSON with cyan text + cursor blink
  - Stage 5: Confidence bars stagger animation
  - Stage 6: Checkmark + confetti + auto-redirect countdown
- Elapsed timer at bottom

### Results (`/documents/[docId]`)
- Header: Doc type badge, filename, metadata
- Left (60%): Expandable field groups (Identity/Academic/Marks/etc)
  - Each group has collapsible sections
  - Field rows: label | value (mono) | confidence pill
- Right (40%): Confidence gauge (SVG arc semicircle)
  - 95%+ green, 65-85% amber, <65% red
  - Per-field confidence list
  - Export JSON + Re-analyze buttons
- Bottom: Collapsible raw OCR text dark card

### Document History (`/documents`)
- Search bar (top)
- Filter pills by doc type (All/Aadhaar/Marksheet/etc)
- Sort dropdown (Newest/Oldest/Highest Conf/Lowest Conf)
- Document list cards:
  - File icon (doc type colored background)
  - Name + type + upload time
  - Confidence gauge (colored pill)
  - Status badge (Done/Failed)
  - Clickable → results page
- Infinite scroll pagination

## 🔗 Backend Integration

### API Endpoints

```typescript
// Upload document
POST /api/documents/upload
// Body: FormData with 'file' field
// Response: { job_id, document_id, status }

// Get pipeline status (polling)
GET /api/documents/{job_id}/status
// Response: { job_id, status, current_stage, total_stages, progress }

// Get extraction result
GET /api/documents/{doc_id}/result
// Response: { document, extraction, confidence_score, processing_time_ms }

// Stream LLM extraction (SSE)
GET /api/documents/{job_id}/stream
// Event stream with chunks: { type, data/error }

// Get document history
GET /api/documents?page=1&limit=20
// Response: { documents[], total, page, limit }
```

### Authentication
- Bearer token in `Authorization` header
- Token stored in `localStorage`
- Auto-refresh on 401 response

## 🪝 Custom Hooks

### `useUpload()`
```typescript
const { file, preview, isLoading, error, handleFileSelect, upload, clearFile } = useUpload();
// Manages file selection, validation, and upload to API
```

### `useJobStatus(jobId)`
```typescript
const { status, isLoading, error, refetch } = useJobStatus(jobId);
// Polls /api/documents/{jobId}/status every 500ms
```

### `useStreamingResult(jobId)`
```typescript
const { result, isStreaming, error, retry } = useStreamingResult(jobId);
// Connects to SSE endpoint, accumulates streaming JSON chunks
```

### `useDocuments(page, limit)`
```typescript
const { documents, total, isLoading, error, refetch } = useDocuments(page, limit);
// Fetches paginated document history from API
```

## 📦 Dependencies

```json
{
  "next": "14.0.4",
  "react": "18.2.0",
  "typescript": "5.3.3",
  "tailwindcss": "3.3.6",
  "framer-motion": "10.16.4",
  "recharts": "2.10.3",
  "react-hook-form": "7.48.0",
  "zod": "3.22.4",
  "lucide-react": "0.294.0",
  "axios": "1.6.2",
  "zustand": "4.4.2",
  "canvas-confetti": "1.9.0"
}
```

## 🎭 State Management

- **Client State** (Zustand): Auth context, user profile
- **Server State** (React Query/SWR alternative): Document lists, results
- **Component State** (React hooks): Form inputs, UI toggles, animations

## ✅ Responsive Design

- **Mobile** (<768px): 
  - Sidebar hidden by default (hamburger menu)
  - Single column layout
  - Full-width cards
  - Simplified navigation

- **Tablet** (768px-1024px):
  - Sidebar 240px fixed
  - 2-column grid layouts
  - Adjusted padding

- **Desktop** (>1024px):
  - Sidebar 240px fixed left
  - 3-column grid layouts
  - Full spacing/padding

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel --prod
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables
```
NEXT_PUBLIC_API_URL=https://api.omniparse.com
NEXT_PUBLIC_APP_NAME=OmniParse
```

## 📊 Performance

- Next.js App Router for optimized code splitting
- Framer Motion with `layoutId` for efficient DOM updates
- Image optimization with next/image
- CSS-in-JS via Tailwind for minimal payload
- Lazy component loading for heavy components

## 🧪 Testing

```bash
# Run tests
npm run test

# Run type checking
npm run type-check

# Build verification
npm run build
```

## 📝 Development Notes

- All components use `'use client'` directive for interactivity
- TypeScript strict mode enabled (no `any` types)
- Design tokens as CSS variables in globals.css
- Animations use Framer Motion for performance
- Responsive design mobile-first approach
- Accessibility: ARIA labels, semantic HTML, keyboard navigation

## 🎯 Key Features

✨ **Smooth Animations**
- Staggered entrance animations
- Pulse rings for active states
- Floating icon animations
- Confetti celebration on completion

🎨 **Modern Design**
- Glassmorphism with backdrop blur
- Gradient buttons and cards
- Color-coded confidence indicators
- Responsive grid layouts

⚡ **Real-time Updates**
- SSE streaming for LLM results
- Pipeline stage animations
- Countdown timers
- Live status polling

📱 **Mobile Responsive**
- Touch-friendly interface
- Adaptive layouts
- Optimized performance
- Hamburger navigation

## 📖 Additional Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)
- [React Hook Form](https://react-hook-form.com/)

---

**Built with ❤️ for OmniParse Phase 2**
