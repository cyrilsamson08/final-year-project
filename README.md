# AI Powered Research & Development Platform

Enterprise-grade AI-driven R&D platform for **Engineering** and **Textile** domains.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Ant Design |
| State | Zustand, TanStack React Query |
| 3D/Charts | Three.js, React Three Fiber, Chart.js |
| UI/UX | Framer Motion, Lottie, Hero Icons |
| Backend | Node.js, Express, JWT, Multer |
| Database | Google Sheets (via Google Apps Script) |
| AI | Google Gemini API, OpenCV |

## Getting Started

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Copy environment variables
cp .env.example .env

# Start frontend dev server
npm run dev

# Start backend server (separate terminal)
cd backend && npm run dev
```

## Project Structure

```
src/               → React frontend source
backend/           → Express API server
```

## Workflow

Login → Dashboard → Create Project → Select Domain → Upload Image → AI Analysis → Fault Detection → Recommendations → CAD Model → Simulation → Certificate → Report
