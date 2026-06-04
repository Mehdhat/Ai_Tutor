# AI Dost 🌟
An adaptive, immersive, Socratic learning application and interactive chalkboard companion. Designed to transform passive study material into fluid, active dialogs and dynamic concept diagrams.

AI Dost pairs robust full-stack architecture with an intuitive **Lavender Dream** aesthetic, providing students of all academic levels with an eye-safe, personalized, and interactive study harbor.

---

## 🎨 Major Concept & Features

### 1. Socratic Dialogue Engine
AI Dost acts as an active, inquiry-guided guide instead of a simple question-and-answer chatbot:
- **Guided Discovery**: Rather than spitting out immediate code blocks or math answers, AI Dost asks deep, conceptual questions, encouraging independent breakthroughs.
- **Custom Adaptive Profiles**: Sessions automatically adapt to the student's age, skill level (e.g., High School, University Freshman, self-directed researcher), and specific goal parameters.

### 2. Interactive Mind Map & Whiteboard (NapkinAI Canvas Instance)
Alongside the chat dialogue is a rich, dynamic multi-tab whiteboard:
- **Dynamic Conceptual Diagrams**: Supports structural sketches, math formulas, textbook notes, and layer hierarchy definitions.
- **Visual Subject Grounds**: Renders tailored system blueprints depending on the course subject. Adapts layout elements for **Computer Science**, **Database Architecture**, **Physical Optics/Mechanics**, **Symmetry Systems**, and **Higher-level Calculus/Linear Algebra**.
- **Self-Constructive Nodes**: Enables users to add, link, drag, and modify custom concept bubbles directly on the canvas to chart out their understanding.

### 3. Account Synchronicity & Multi-Device Notebooks
- **Secure Passwordless Sign-In**: Uses clean, secure Google Authentication to establish single-session accounts.
- **Persistent Progress Hub**: Automatically retains all course timelines, active mind maps, customize study preferences, and chat dialog buffers.

---

## 🏛️ Technical Architecture

AI Dost utilizes a robust, secure, and production-tested full-stack web structure:

```
┌────────────────────────────────────────────────────────┐
│                      Client Frame                      │
│      React 18  •  Vite  •  Tailwind CSS  •  Lucide     │
└──────────┬──────────────────────────────────▲──────────┘
           │ API Requests                     │ Server-Sent Asset
           │ (Bearer JWT Tokens)              │ & Vite Dev Stream
┌──────────▼──────────────────────────────────┴──────────┐
│                     Express Server                     │
│    Port 3000  •  Middlewares  •  esbuild/tsx Engines   │
└──────────┬──────────────────────────────────▲──────────┘
           │ Firebase Admin Auth              │ Firestore Real-time
           │ & Security Verification          │ JSON Profiles
┌──────────▼──────────────────────────────────┴──────────┐
│                      Backend Cloud                     │
│    Google Cloud Platform  •  Firestore  •  Google Auth │
└────────────────────────────────────────────────────────┘
```

- **Server-Side Security**: Crucial third-party APIs and credentials are kept entirely behind a secure server-side layer (`server.ts`). Client-side code queries the server via authenticated HTTP headers, passing secure Google Authentication bearer tokens.
- **Single-Bundled Build Pipeline**: The application server is bundled via `esbuild` into a unified Node-compliant CommonJS file (`dist/server.cjs`) before runtime container setup, reducing cold-start times and enhancing container-port performance.

---

## ⚙️ Installation & Development

### 1. Prerequisite Setup
Ensure that you have [Node.js](https://nodejs.org/) (v18 or higher) and `npm` installed.

### 2. Configure Environment Properties
Create a `.env` file based on `.env.example`:
```bash
# Set server port container configuration
PORT=3000

# Set required Service Secret Key definitions 
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Install Dependencies
Run the package installation script:
```bash
npm install
```

### 4. Running the Development Server
Launch the full-stack development environment:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 🏗️ Production Build & Deploy

Pre-compile both the React interactive client and the backend server for a fast, containerized deployment:

```bash
# Build React assets & bundle the server CJS files
npm run build

# Start the optimized production service
npm start
```

---

## 📐 Design System & Theme Styling

AI Dost is built around **Lavender Dream**, a highly custom, distinctive visual theme crafted for long-focus study sessions without blue-light fatigue:

- **Typography**: Uses the sleek, professional sans-serif typeface **Inter** for fluid, readable controls paired with **JetBrains Mono** for layout diagnostics, database formulas, and system indicators.
- **Color Palette**:
  - Light Lavender canvas elements (`#FAF5FF` to `#E9D5FF`)
  - Deep Royal purple headings and text highlights (`#3B0764` to `#581C87`)
  - Beautiful Indigo and violet interactive highlights (`#8B5CF6`)
- **Transitions and Layouts**: Leverages subtle background grids, soft rounded corner shapes (`rounded-3xl`), and custom slide transitions via CSS animations, ensuring every click feels responsive and polished.
