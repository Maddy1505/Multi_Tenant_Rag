# NeuralBase — RAG-as-a-Service Frontend

A modern, production-ready SaaS frontend for a Multi-Tenant RAG-as-a-Service platform.

## Tech Stack
- **React 18** + **Vite** — fast dev server and builds
- **React Router v6** — routing + protected routes
- **Axios** — API service with interceptors
- **Tailwind CSS** — utility-first dark-mode design system
- **Recharts** — analytics charts
- **React Dropzone** — drag-and-drop document uploads
- **React Hot Toast** — toast notifications
- **Lucide React** — icons

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── context/
│   └── AuthContext.jsx        # Global auth state, JWT storage, login/logout
├── services/
│   └── api.js                 # Axios instance + all API endpoints + mock data
├── components/
│   ├── DashboardLayout.jsx    # Shell: sidebar + navbar + <Outlet>
│   ├── Sidebar.jsx            # Collapsible nav with active states
│   ├── Navbar.jsx             # Top bar with notifications + user dropdown
│   ├── ChatBox.jsx            # Full GPT-style chat UI
│   └── UploadCard.jsx         # Drag-and-drop upload with progress
├── pages/
│   ├── Login.jsx              # Auth form with validation
│   ├── Register.jsx           # Registration with password strength meter
│   ├── Dashboard.jsx          # Summary cards + activity feed + quick actions
│   ├── Documents.jsx          # Document list + search/filter + delete
│   ├── Chat.jsx               # Chat page with document selector + settings panel
│   └── Analytics.jsx          # Charts: queries, tokens, pie, top docs, plan limits
└── App.jsx                    # Router setup with protected/public route guards
```

## API Integration

Set your API base URL in `.env`:
```
VITE_API_URL=https://your-api.example.com/v1
```

All endpoints are in `src/services/api.js`:
| Method | Path | Service |
|--------|------|---------|
| POST | /login | authAPI.login() |
| POST | /register | authAPI.register() |
| GET | /documents | documentsAPI.getAll() |
| POST | /upload | documentsAPI.upload() |
| DELETE | /documents/:id | documentsAPI.delete() |
| POST | /ask | chatAPI.ask() |
| GET | /usage | analyticsAPI.getUsage() |
| GET | /dashboard/summary | dashboardAPI.getSummary() |
| GET | /dashboard/activity | dashboardAPI.getActivity() |

## Connecting Real API

Replace `await MOCK_DELAY(...)` calls in each page with real API calls. Example for Dashboard:
```js
// Replace this:
await MOCK_DELAY(600)
setData(mockData)

// With this:
const [summary, activity] = await Promise.all([
  dashboardAPI.getSummary(),
  dashboardAPI.getActivity(),
])
setData({ summary: summary.data, activity: activity.data })
```

## Auth Flow
1. User submits login form → calls `POST /login`
2. JWT token stored in `localStorage` as `nb_token`
3. User info stored as `nb_user`
4. Axios interceptor auto-adds `Authorization: Bearer <token>` to all requests
5. On 401 response → auto-logout and redirect to `/login`
6. Protected routes check `isAuthenticated` from `AuthContext`
