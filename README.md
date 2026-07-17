# AI Resume Matcher

AI Resume Matcher is a production-ready, modern AI-powered Resume Screening & Ranking Web Application. It enables recruiters to upload hundreds of resumes (PDF or DOCX) in batches and instantly retrieve the best-matching candidates based on a job description or custom hiring requirements.

The application computes semantic vector representations of both candidate resumes and job profiles using Sentence-Transformers (`all-MiniLM-L6-v2`), ranks profiles based on a multi-factor weighted matching algorithm, parses contact details & skills using `spaCy` NLP pipelines, and offers an administrative audit suite.

## Core Features
1. **Recruiter JWT Authentication**: Custom sign-ups and secure JWT logins with bcrypt password hashing.
2. **Batch Document Uploads**: Drag-and-drop file uploader supporting up to 50 PDF or DOCX files concurrently with real-time progress indicators.
3. **Advanced spaCy NLP Parsing**: Automatically extracts candidate Name, Email, Phone, Location, Skills, Education degrees, Experience timelines, and Social Links.
4. **Weighted Matching Score Engine**: Computes similarity scores using optimized weights:
   - **Skills Match**: 40%
   - **Professional Experience Match**: 25%
   - **Education Alignment Match**: 15%
   - **Contextual Keywords Match**: 10%
   - **Academic Projects Match**: 10%
5. **Smart Vetting Filters & Search**: Sort by compatibility, experience duration, or candidate names; filter based on degrees, locations, and experience scales.
6. **Side-by-Side Candidate Comparison**: Select up to 3 candidates and evaluate their credentials, strengths, weaknesses, and scores in a floating dashboard.
7. **Telemetry Analytics Dashboards**: Interactive Chart.js charts showing skills frequency cloud, experience curves, degree breakdowns, and hiring funnel suitability.
8. **Admin Control Vault**: Privileged user controls, folder file size tracking, database document counts, and paginated security event audit logs.
9. **Resumes Download & CSV Export**: Download original documents directly, or export shortlisted matches to Excel-compatible CSV formats.

---

## Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS (Glassmorphism design), Framer Motion, Lucide Icons.
- **Backend API**: Node.js, Express.js.
- **AI Microservice**: Python, FastAPI, Uvicorn.
- **NLP & Vectors**: spaCy (`en_core_web_sm`), Sentence-Transformers (`all-MiniLM-L6-v2`), NumPy, Scikit-Learn.
- **Database**: MongoDB.
- **Document Parsers**: `pdf-parse`, `mammoth`.

---

## Prerequisites
- **Node.js**: v18.0.0 or higher (v24.15.0 used)
- **Python**: v3.9 or higher (v3.12.10 used)
- **MongoDB**: Active service running on `localhost:27017`

---

## Installation & Running

### 1. Start the Python AI Microservice
Navigate to the AI service folder and install dependencies:
```bash
cd backend/ai_service
pip install -r requirements.txt
python main.py
```
*Note: On the first boot, this will download the spaCy model (~12MB) and the HuggingFace sentence-transformers model (~120MB) automatically.*

### 2. Start the Express Backend API
Navigate to the backend root, install packages, and boot the server:
```bash
cd backend
npm install
node server.js
```
The server will connect to your local MongoDB service and run on port `5000`.

### 3. Launch the React Client
Open a new terminal window, navigate to the client folder, and start the Vite dev server:
```bash
cd client
npm install --legacy-peer-deps
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## Recruiter Vetting Workflow
1. **Register**: Go to the login screen and click **Register Workspace** to create a recruiter account. *(The first account registered automatically receives the `admin` role)*.
2. **Upload Resumes**: Click **Upload Resumes** in the dashboard header, drag-and-drop or select candidate resumes, and click **Start Upload & NLP Parsing**.
3. **Configure Job Requirements**: Click **New Job Role** on the dashboard. Specify title, desired qualifications, and copy-paste the raw job posting text. Click **Save & Match**.
4. **Vetting & Rankings**: Click the newly created Job Card. The AI calculates similarity scores across all resumes. The ranking list displays candidates ordered from highest to lowest suitability percentage.
5. **Compare & Shortlist**: Select up to 3 candidates by clicking their checkboxes, then click **Compare Now** in the floating action bar to review profiles side-by-side.
6. **Export Talent**: Click **Export CSV** in the ranking dashboard header to save candidate listings, contact data, and custom hiring recommendations.
