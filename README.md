# Sustain & Save — Dual AI Chatbot Platform

An enterprise full-stack AI chatbot and CRM analytics platform built for **Sustain & Save** by **NMD Pvt Ltd**, powered by **React**, **TypeScript**, **Tailwind CSS**, **Express**, **Firebase (Auth & Firestore)**, and the **Google Gemini API**.

---

## Key Features

### 1. Website AI Chatbot (Bot 1 — Public Frontend)
- Floating website assistant widget with conversation history, typing indicator, message timestamps, and thumbs up/down feedback.
- Answers any visitor question using Google Gemini combined with an isolated **Website Knowledge Base** (company overview, products, services, policies, FAQs, and uploaded PDF/DOCX/TXT documents).
- Direct **Call**, **WhatsApp**, and **Email** support handoff plus a **Request a Consultation** form configured for NMD Pvt Ltd (`+91 8830498811`, `nmdpvtltd@gmail.com`).

### 2. CRM AI Chatbot (Bot 2 — Internal Backend)
- Protected behind Firebase Authentication (Username/Email & Password or Google Sign-In) and server-enforced Role-Based Access Control (`SUPER_ADMIN`, `CRM_ADMIN`, `CRM_EMPLOYEE`).
- **Strict Read-Only Access**: Answers natural-language queries about leads, customers, follow-ups, support tickets, and CRM SOPs while blocking any write/update/delete requests.
- Generates deterministic Recharts **Pie**, **Bar**, and **Line** reports directly from CRM query results (includes a clearly labeled **DEMO** dataset of 50 leads, 30 customers, 20 follow-ups, and 15 support tickets).
- Pre-seeded with **100 CRM training Q&A pairs** covering lead analytics, customer workflows, SLAs, and governance.

### 3. Super Admin Dashboard
- **Overview & Analytics**: Real-time KPIs, daily conversation trends, token usage share, and top asked questions.
- **Isolated Knowledge Bases & Document Training**: Upload PDF, DOCX, TXT/MD, or custom text separately for Website Bot and CRM Bot with server-side chunking and `gemini-embedding-2` indexing.
- **Q&A Training Manager**: Add, edit, toggle, search, delete, and bulk-import approved Q&As.
- **Chat History & Escalations**: Separate conversation logs for Website Bot and CRM Bot plus an Escalation Management queue.
- **RBAC User Management, Bot Settings & Support Settings**: Manage user roles, independent Gemini settings per bot, and organization contact details.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts
- **Backend**: Node.js, Express, TypeScript (`tsx`)
- **AI**: Google Gemini API (`@google/genai` — `gemini-4-hydrogen` / `gemini-3.1-flash-lite` + `gemini-embedding-2`)
- **Database & Auth**: Firebase Authentication (Email/Password + Google Sign-In) & Cloud Firestore with hardened security rules (`firestore.rules`)

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your server secrets:
   ```env
   GEMINI_API_KEY="your_google_gemini_api_key"
   APP_URL="http://localhost:3000"
   SUPPORT_PHONE="+91 8830498811"
   SUPPORT_WHATSAPP="918830498811"
   SUPPORT_EMAIL="nmdpvtltd@gmail.com"
   ```
   Ensure `firebase-applet-config.json` contains your Firebase web configuration and deploy `firestore.rules` to your Firebase project.

3. **Run development server**
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

4. **Build for production**
   ```bash
   npm run build
   ```

---

## Security Highlights

- Gemini API calls and document text extraction execute strictly on the backend (`GEMINI_API_KEY` is never exposed to the browser).
- Protected CRM and Admin endpoints verify Firebase ID tokens cryptographically and enforce role permissions server-side.
- Website Bot and CRM Bot use completely separated knowledge indexes and conversation histories.
- Production `firestore.rules` enforces strict schema validation, PII isolation, and prevents self-assignment of privileged roles.
