import type {
  CareerTrackId,
  CareerTrackResult,
  FaqItem,
  InterviewTrack,
  JobListing,
  QuizQuestion,
  ResumeTemplate,
  StudentProject,
  SurvivalCalcId,
} from '../types';

export const SURVIVAL_PREVIEWS: Record<
  SurvivalCalcId,
  {
    id: SurvivalCalcId;
    shortLabel: string;
    title: string;
    metric: string;
    note: string;
  }
> = {
  cgpa: {
    id: 'cgpa',
    shortLabel: 'CGPA / SGPA',
    title: 'CGPA / SGPA Forecaster',
    metric: '8.64 CGPA',
    note: 'Need 8.80 SGPA in Sem 7 to cross the 8.50 tier-1 cutoff.',
  },
  attendance: {
    id: 'attendance',
    shortLabel: 'Attendance',
    title: '75% Attendance Buffer',
    metric: '4 Classes Safe',
    note: 'Currently at 81.2% across 48 lectures. You can safely skip 4 classes.',
  },
  eligibility: {
    id: 'eligibility',
    shortLabel: 'Eligibility',
    title: 'Placement Eligibility Check',
    metric: '92% Eligible',
    note: 'Your 8.5 CGPA and 0 active backlogs clear 11 of 12 active drives.',
  },
  salary: {
    id: 'salary',
    shortLabel: 'Salary in Hand',
    title: 'In-Hand Salary Estimator',
    metric: '₹64,200 / mo',
    note: 'Estimated monthly take-home on a 9.0 LPA CTC after PF and new tax regime.',
  },
  marks: {
    id: 'marks',
    shortLabel: 'Marks & Percentage',
    title: 'Marks & Percentage Converter',
    metric: '85.4%',
    note: 'Converts university 10-point GPA scales to standard application percentage formats.',
  },
  credits: {
    id: 'credits',
    shortLabel: 'Credit Planner',
    title: 'Credit & Minor Planner',
    metric: '18 / 22 Credits',
    note: 'Track honours degree or minor specialization credit requirements.',
  },
};

export const INITIAL_PROJECTS: StudentProject[] = [
  {
    id: 'arogya-plus',
    title: 'Arogya Plus: AI-Powered Rural Healthcare Assistant',
    tagline:
      'An AI-powered healthcare assistant designed to help rural and low-literacy users understand common health symptoms and access basic health guidance through voice-based interaction and multilingual support.',
    domain: 'Web Development',
    category: 'HealthTech',
    difficulty: 'Intermediate',
    buildTime: '2-3 weeks',
    stack: ['React', 'Python'],
    author: 'Nikhila Kasani',
    authorInitials: 'NI',
    campus: 'Student Builder · HealthTech',
    accentTone: 'mint',
    artworkVariant: 'pulsecheck',
    summary:
      'An AI-powered healthcare assistant designed to help rural and low-literacy users understand common health symptoms and access basic health guidance through voice-based interaction and multilingual support.',
    problemStatement:
      'Rural and low-literacy communities often face barriers in understanding common symptoms and accessing timely primary health guidance in regional languages.',
    architectureHighlights: [
      'Voice-based symptom intake designed for low-literacy accessibility',
      'Multilingual response pipeline powered by Python backend services',
      'Clean React interface guiding users toward basic care and clinic triage',
    ],
    metrics: [
      { label: 'Build Time', value: '2-3 wks' },
      { label: 'Interaction', value: 'Voice + Text' },
      { label: 'Languages', value: 'Multilingual' },
    ],
    milestones: [
      'Week 1: Build multilingual voice-to-text input flow and symptom taxonomy',
      'Week 2: Connect Python guidance API with accessible symptom check cards',
      'Week 3: Test voice navigation and clear regional-language care summaries',
    ],
    upvotes: 24,
    repoSlug: 'nikhilakasani/arogya-plus',
    featured: true,
  },
  {
    id: 'room-expenses-app',
    title: 'room expenses app',
    tagline: 'Shared roommate expense splitter and monthly tracker built with MERN stack.',
    domain: 'Full Stack Development',
    category: 'Full Stack',
    difficulty: 'Intermediate',
    buildTime: '2-3 weeks',
    stack: ['MongoDB', 'React', 'JavaScript', 'Express', 'Node.js', 'Tailwind CSS'],
    author: 'Oruganti Shashi kumar',
    authorInitials: 'OR',
    campus: 'Student Builder · Full Stack',
    accentTone: 'lavender',
    artworkVariant: 'splitflow',
    summary:
      'A full-stack roommate expense tracker allowing shared rooms and hostels to log rent, groceries, and utility splits cleanly in MongoDB.',
    problemStatement:
      'Shared rooms and student flats often track groceries, electricity, and mess bills across messy chat threads without clear settlement totals.',
    architectureHighlights: [
      'REST API built with Express and MongoDB for real-time expense logging',
      'React frontend tracking per-member balances and monthly categories',
      'Clean balance breakdown calculating who owes whom after each entry',
    ],
    metrics: [
      { label: 'Build Time', value: '2-3 wks' },
      { label: 'Core Stack', value: 'MERN' },
      { label: 'Upvotes', value: '1' },
    ],
    milestones: [
      'Week 1: Design MongoDB roommate & expense schemas in Express',
      'Week 2: Build React dashboard for adding shared bills and calculating splits',
      'Week 3: Add settlement history and clean category summaries',
    ],
    upvotes: 1,
    repoSlug: 'shashikumar/room-expenses-app',
    featured: true,
  },
  {
    id: 'elearni-platform',
    title: 'Elearni Learning platform',
    tagline: 'E learning platform, where studends can learn course',
    domain: 'Web Development',
    category: 'EdTech',
    difficulty: 'Beginner',
    buildTime: '2-3 weeks',
    stack: ['Html', 'css', 'js'],
    author: 'Sanvika',
    authorInitials: 'SA',
    campus: 'Student Builder · Web Development',
    accentTone: 'sky',
    artworkVariant: 'studyorbit',
    summary:
      'E learning platform, where studends can learn course with structured lessons, progress tracking, and clean responsive web navigation.',
    problemStatement:
      'Students looking for structured beginner-friendly lessons often deal with cluttered portals instead of straightforward course views.',
    architectureHighlights: [
      'Semantic HTML course structure with responsive CSS layout',
      'Interactive JavaScript lesson navigation and module completion state',
      'Lightweight zero-dependency architecture loading fast on low bandwidth',
    ],
    metrics: [
      { label: 'Build Time', value: '2-3 wks' },
      { label: 'Core Stack', value: 'HTML/CSS/JS' },
      { label: 'Focus', value: 'Courses' },
    ],
    milestones: [
      'Week 1: Structure course catalog and lesson viewer layout in HTML & CSS',
      'Week 2: Add interactive lesson switching and progress tracking in JavaScript',
    ],
    upvotes: 12,
    repoSlug: 'sanvika/elearni-platform',
    featured: true,
  },
  {
    id: 'library-management-mern',
    title: 'LIBRARY MANAGEMENT SYSTEM',
    tagline: 'Library Management Project developed using Mern stack.',
    domain: 'Web Development',
    category: 'Web Development',
    difficulty: 'Intermediate',
    buildTime: '3-4 weeks',
    stack: ['React', 'Node.js', 'MongoDB', 'Express'],
    author: 'P.PRANAY KUMAR REDDY',
    authorInitials: 'P.',
    campus: 'Student Builder · MERN Stack',
    accentTone: 'lavender',
    artworkVariant: 'querylens',
    summary: 'Library Management Project developed using Mern stack.',
    problemStatement:
      'College libraries need fast book search, issue/return logs, and member overdue tracking in one searchable dashboard.',
    architectureHighlights: [
      'REST API built with Express and Node.js backed by MongoDB collections',
      'React frontend for book catalog search, issue logs, and student lending history',
      'Clean overdue validation and book availability tracking',
    ],
    metrics: [
      { label: 'Build Time', value: '3-4 wks' },
      { label: 'Core Stack', value: 'MERN' },
      { label: 'Upvotes', value: '2' },
    ],
    milestones: [
      'Week 1: Design MongoDB book inventory & member schemas',
      'Week 2: Build Node/Express routes for issue, return, and fine checks',
      'Week 3–4: Polish React dashboard & inventory filtering',
    ],
    upvotes: 2,
    repoSlug: 'pranaykumar/library-management-mern',
  },
  {
    id: 'ai-news-generator',
    title: 'AI-NEWS GENERATOR',
    tagline:
      'An AI-powered web application that generates ethical, platform-specific articles and social media content from text prompts and event poster images using Google Gemini API.',
    domain: 'Web Development',
    category: 'AI & ML',
    difficulty: 'Intermediate',
    buildTime: '4+ weeks',
    stack: ['HTML', 'CSS', 'JS', 'Python', 'GEMINI API'],
    author: 'P.PRANAY KUMAR REDDY',
    authorInitials: 'P.',
    campus: 'Student Builder · Applied AI',
    accentTone: 'mint',
    artworkVariant: 'vectorvault',
    summary:
      'An AI-powered web application that generates ethical, platform-specific articles and social media content from text prompts and event poster images using Google Gemini API.',
    problemStatement:
      'Student clubs and campus news teams spend hours rewriting press summaries and social captions across platforms from raw event posters.',
    architectureHighlights: [
      'Multimodal Gemini API workflow extracting event details from uploaded posters',
      'Python service generating ethical, tone-calibrated articles and social posts',
      'Lightweight HTML, CSS, and JavaScript web interface for instant editing',
    ],
    metrics: [
      { label: 'Build Time', value: '4+ wks' },
      { label: 'Input Mode', value: 'Text + Poster' },
      { label: 'API', value: 'Gemini API' },
    ],
    milestones: [
      'Week 1–2: Build poster upload & prompt pipeline in Python with Gemini API',
      'Week 3–4: Add platform-specific formatting presets and responsive web UI',
    ],
    upvotes: 9,
    repoSlug: 'pranaykumar/ai-news-generator',
  },
  {
    id: 'talent-enrichment-club',
    title: 'Talent Enrichment Club',
    tagline: 'Talent enrichment portal, where a college management can manage all their events.',
    domain: 'Web Development',
    category: 'Full Stack',
    difficulty: 'Intermediate',
    buildTime: '3-4 weeks',
    stack: ['Html', 'Css', 'js', 'Python', 'Express'],
    author: 'P.PRANAY KUMAR REDDY',
    authorInitials: 'P.',
    campus: 'Student Builder · Campus Portal',
    accentTone: 'sky',
    artworkVariant: 'hostelpass',
    summary: 'Talent enrichment portal, where a college management can manage all their events.',
    problemStatement:
      'College clubs and faculty coordinators lack a unified portal to announce events, manage student registrations, and publish schedules.',
    architectureHighlights: [
      'Event management portal supporting campus event creation and registration tracking',
      'Express & Python backend utilities coordinating club announcements',
      'Accessible HTML, CSS, and JavaScript frontend designed for students and admins',
    ],
    metrics: [
      { label: 'Build Time', value: '3-4 wks' },
      { label: 'Core Focus', value: 'Events' },
      { label: 'Users', value: 'Campus' },
    ],
    milestones: [
      'Week 1: Build event listing catalog and registration views',
      'Week 2–4: Connect Express & Python endpoints for schedule updates',
    ],
    upvotes: 6,
    repoSlug: 'pranaykumar/talent-enrichment-club',
  },
  {
    id: 'pulsecheck',
    title: 'PulseCheck: Smart Triage',
    tagline: 'Multilingual campus clinic assistant for slot booking and early symptom routing.',
    domain: 'HealthTech · AI',
    category: 'HealthTech',
    difficulty: 'Intermediate',
    buildTime: '2–3 weeks',
    stack: ['React', 'FastAPI', 'PostgreSQL', 'Whisper'],
    author: 'Ananya Kulkarni',
    authorInitials: 'AK',
    campus: 'COEP Technological University, Pune',
    accentTone: 'mint',
    artworkVariant: 'pulsecheck',
    summary:
      'Reduces campus infirmary walk-in congestion by letting students describe symptoms in English, Hindi, or Marathi and routing urgent cases to on-duty doctors with pre-filled intake notes.',
    problemStatement:
      'University health centers often struggle with peak morning queues and language barriers when first-year students explain symptoms without prior medical history organized.',
    architectureHighlights: [
      'FastAPI triage pipeline validating red-flag rules before LLM summarization',
      'Redis-backed appointment slot locking preventing double bookings',
      'Structured JSON intake exported directly to clinic PDF records',
    ],
    metrics: [
      { label: 'Intake Time Saved', value: '62%' },
      { label: 'Languages Supported', value: '3' },
      { label: 'Avg Response', value: '1.4s' },
    ],
    milestones: [
      'Week 1: Build deterministic red-flag triage rules & clinic slot schema',
      'Week 2: Wire FastAPI endpoints with multilingual speech-to-text input',
      'Week 3: Design calm doctor queue dashboard and accessible student intake flow',
    ],
    upvotes: 148,
    repoSlug: 'ananya-k/pulsecheck-triage',
    featured: true,
  },
  {
    id: 'splitflow',
    title: 'SplitFlow: Hostel Ledger',
    tagline: 'Shared roommate expense splitter with UPI settlement reminders and mess analytics.',
    domain: 'FinTech · Productivity',
    category: 'FinTech',
    difficulty: 'Intermediate',
    buildTime: '2–3 weeks',
    stack: ['Next.js', 'MongoDB', 'TypeScript', 'Tailwind'],
    author: 'Rohan Mehta',
    authorInitials: 'RM',
    campus: 'NIT Surathkal',
    accentTone: 'lavender',
    artworkVariant: 'splitflow',
    summary:
      'Automates minimum-transaction debt simplification across hostel wings, generates zero-friction UPI deep links, and breaks down canteen vs grocery spending by semester.',
    problemStatement:
      'Mess bills, Wi-Fi splits, and late-night food orders create dozens of micro-debts every month that leave students manually chasing payments across chat groups.',
    architectureHighlights: [
      'Greedy cash-flow minimization graph reducing 18 group debts into 4 transfers',
      'Signed UPI intent links pre-filling amount and transaction note',
      'Idempotent webhook ledger ensuring edits never corrupt historical splits',
    ],
    metrics: [
      { label: 'Transfers Reduced', value: '74%' },
      { label: 'Active Wing Users', value: '180+' },
      { label: 'Settlement Speed', value: '<12 hrs' },
    ],
    milestones: [
      'Week 1: Implement min-cash-flow graph algorithm with unit tests',
      'Week 2: Build MongoDB ledger schemas and UPI deep-link generator',
      'Week 3: Add monthly category analytics and exportable CSV receipts',
    ],
    upvotes: 132,
    repoSlug: 'rohanmehta/splitflow-hostel',
    featured: true,
  },
  {
    id: 'studyorbit',
    title: 'StudyOrbit: Peer Notes',
    tagline: 'Semester-wise lecture summaries, lab manuals, and previous-year question banks.',
    domain: 'EdTech · Collaboration',
    category: 'EdTech',
    difficulty: 'Intermediate',
    buildTime: '3–4 weeks',
    stack: ['TypeScript', 'PostgreSQL', 'Supabase', 'FTS'],
    author: 'Sana Deshmukh',
    authorInitials: 'SD',
    campus: 'BITS Pilani, Goa Campus',
    accentTone: 'sky',
    artworkVariant: 'studyorbit',
    summary:
      'Organizes verified subject notes, lab starter files, and tagged PYQs by course code with peer upvote ranking and instant full-text search before midsems.',
    problemStatement:
      'Critical course resources get buried in ephemeral messaging links and broken drive folders every semester, forcing freshers to hunt for syllabi before exams.',
    architectureHighlights: [
      'PostgreSQL trigram + full-text search indexing course codes and unit topics',
      'Weighted peer-trust ranking favoring annotated and verified uploads',
      'Zero-clutter Markdown + KaTeX reader mode built for mobile revision',
    ],
    metrics: [
      { label: 'Indexed Courses', value: '46' },
      { label: 'Search Latency', value: '38ms' },
      { label: 'Peer Rating Avg', value: '4.8 / 5' },
    ],
    milestones: [
      'Week 1: Design normalized course, semester, and topic tag tables',
      'Week 2: Build instant search bar with keyboard shortcuts and unit filters',
      'Week 3: Add upvote ranking, bookmark folders, and exam mode reader',
    ],
    upvotes: 119,
    repoSlug: 'sanadeshmukh/studyorbit',
    featured: true,
  },
  {
    id: 'vectorvault',
    title: 'VectorVault: Hybrid Doc Search',
    tagline: 'Local-first research paper semantic search combining BM25 and dense embeddings.',
    domain: 'AI & ML · Information Retrieval',
    category: 'AI & ML',
    difficulty: 'Advanced',
    buildTime: '4 weeks',
    stack: ['Python', 'Qdrant', 'FastAPI', 'React'],
    author: 'Kabir Narayanan',
    authorInitials: 'KN',
    campus: 'IIIT Hyderabad',
    accentTone: 'lavender',
    artworkVariant: 'vectorvault',
    summary:
      'Lets final-year thesis students upload 100+ PDFs and perform citation-grounded Q&A with reciprocal rank fusion across lexical and vector indexes.',
    problemStatement:
      'Pure vector search misses exact equation names and acronym queries, while pure keyword search misses conceptual synonyms across academic papers.',
    architectureHighlights: [
      'Reciprocal Rank Fusion blending sparse BM25 scores with dense cosine similarity',
      'Chunking pipeline preserving LaTeX blocks and table captions intact',
      'Page-level bounding box highlights linking every answer claim back to PDF page',
    ],
    metrics: [
      { label: 'Recall@10 Gain', value: '+23%' },
      { label: 'Query Latency', value: '210ms' },
      { label: 'Max Corpus', value: '1,200 PDFs' },
    ],
    milestones: [
      'Week 1: PDF layout parser preserving headings and mathematical formulas',
      'Week 2: Hybrid Qdrant + BM25 retrieval engine with evaluation benchmark',
      'Week 3–4: Citation viewer UI with side-by-side source highlighting',
    ],
    upvotes: 176,
    repoSlug: 'kabir-n/vectorvault-rag',
  },
  {
    id: 'gridsense',
    title: 'GridSense: Campus Energy Twin',
    tagline: 'Real-time hostel & lab power anomaly detector using time-series forecasting.',
    domain: 'Systems · IoT Analytics',
    category: 'Systems',
    difficulty: 'Advanced',
    buildTime: '3–4 weeks',
    stack: ['Go', 'TimescaleDB', 'React', 'WebSockets'],
    author: 'Vikramaditya Rao',
    authorInitials: 'VR',
    campus: 'IIT Madras',
    accentTone: 'mint',
    artworkVariant: 'gridsense',
    summary:
      'Ingests simulated smart-meter telemetry across academic blocks in Go, detects HVAC scheduling waste overnight, and alerts facility teams.',
    problemStatement:
      'Campus lecture halls often run air-conditioning and lab clusters after hours with no unified floor-level consumption baseline.',
    architectureHighlights: [
      'Concurrent Go ingestion worker handling 12k readings/sec with backpressure',
      'TimescaleDB continuous aggregates computing 15-min rolling z-scores',
      'Live WebSocket stream rendering floor load heatmaps with threshold alerts',
    ],
    metrics: [
      { label: 'Throughput', value: '12k evt/s' },
      { label: 'Waste Flagged', value: '18.5%' },
      { label: 'Storage Saved', value: '4.2x' },
    ],
    milestones: [
      'Week 1: Go telemetry simulator & ring-buffer aggregator',
      'Week 2: TimescaleDB hypertables & rolling anomaly queries',
      'Week 3: Real-time block comparator dashboard',
    ],
    upvotes: 94,
    repoSlug: 'vikramrao/gridsense-go',
  },
  {
    id: 'querylens',
    title: 'QueryLens: SQL Explain Studio',
    tagline: 'Visual PostgreSQL EXPLAIN ANALYZE tree explorer for backend learners.',
    domain: 'Systems · Developer Tools',
    category: 'Systems',
    difficulty: 'Intermediate',
    buildTime: '2 weeks',
    stack: ['TypeScript', 'React', 'PostgreSQL', 'SVG'],
    author: 'Meera Iyer',
    authorInitials: 'MI',
    campus: 'NIT Trichy',
    accentTone: 'sky',
    artworkVariant: 'querylens',
    summary:
      'Turns raw PostgreSQL JSON execution plans into interactive node trees highlighting sequential scan bottlenecks, sort spills, and missing composite indexes.',
    problemStatement:
      'Students building backend projects rarely know how to read raw EXPLAIN ANALYZE output to diagnose why an endpoint slows down past 50k rows.',
    architectureHighlights: [
      'Zero-backend parser converting EXPLAIN (FORMAT JSON) into weighted DAG trees',
      'Automatic heuristic engine flagging Seq Scans on >10k row tables',
      'Interactive index suggestion preview estimating selectivity improvements',
    ],
    metrics: [
      { label: 'Plan Nodes Parsed', value: '40+' },
      { label: 'Client Parse Speed', value: '<8ms' },
      { label: 'Rules Checked', value: '14' },
    ],
    milestones: [
      'Week 1: Build deterministic PostgreSQL JSON plan parser and DAG layout',
      'Week 2: Add bottleneck annotations and before/after plan diff mode',
    ],
    upvotes: 164,
    repoSlug: 'meeraiyer/querylens',
  },
  {
    id: 'mockmesh',
    title: 'MockMesh: Schema & API Sandbox',
    tagline: 'Instant deterministic REST & latency simulator from OpenAPI specs for frontend teams.',
    domain: 'Full Stack · DevTools',
    category: 'Full Stack',
    difficulty: 'Beginner',
    buildTime: '1–2 weeks',
    stack: ['React', 'Node.js', 'Express', 'OpenAPI'],
    author: 'Devansh Joshi',
    authorInitials: 'DJ',
    campus: 'DAIICT Gandhinagar',
    accentTone: 'rose',
    artworkVariant: 'mockmesh',
    summary:
      'Helps hackathon teams unblock frontend work on day 1 by spinning up realistic paginated endpoints, error injection toggles, and network delay presets.',
    problemStatement:
      'During 36-hour hackathons, frontend engineers wait hours for backend CRUD routes before testing loading, empty, and error states.',
    architectureHighlights: [
      'Dynamic Express router generated at runtime from JSON Schema / OpenAPI 3.1',
      'Per-route fault injection sliders (500 error rate, p95 latency jitter)',
      'Seeded deterministic Faker datasets matching field semantics',
    ],
    metrics: [
      { label: 'Setup Time', value: '45 sec' },
      { label: 'Hackathon Teams', value: '60+' },
      { label: 'Preset Faults', value: '8' },
    ],
    milestones: [
      'Week 1: OpenAPI schema validator & deterministic mock generator',
      'Week 2: Browser control panel for latency & HTTP status toggling',
    ],
    upvotes: 87,
    repoSlug: 'devanshj/mockmesh',
  },
  {
    id: 'hostelpass',
    title: 'CampusPass: Digital Gate & Parcel Log',
    tagline: 'QR-signed outpass approvals and courier pickup tracking for residential campuses.',
    domain: 'Full Stack · Campus Ops',
    category: 'Full Stack',
    difficulty: 'Beginner',
    buildTime: '2 weeks',
    stack: ['React', 'TypeScript', 'Node.js', 'SQLite'],
    author: 'Pranav Nair',
    authorInitials: 'PN',
    campus: 'VIT Vellore',
    accentTone: 'mint',
    artworkVariant: 'hostelpass',
    summary:
      'Replaces paper hostel registers and lost parcel slips with HMAC-signed time-limited QR passes and instant locker/security desk verification.',
    problemStatement:
      'Security desks at large residential campuses process thousands of weekend outpasses and courier deliveries manually on paper ledgers.',
    architectureHighlights: [
      'Short-lived HMAC-SHA256 QR tokens verifiable offline at campus gates',
      'Role-scoped views for Student, Warden Approval, and Gate Security',
      'Automated parcel expiry reminders minimizing unclaimed desk clutter',
    ],
    metrics: [
      { label: 'Gate Scan Time', value: '1.8s' },
      { label: 'Paper Saved', value: '100%' },
      { label: 'Audit Trail', value: 'Full' },
    ],
    milestones: [
      'Week 1: Auth roles, outpass state machine, and HMAC token utility',
      'Week 2: Gate scanner screen & courier pickup queue UI',
    ],
    upvotes: 105,
    repoSlug: 'pranavnair/campuspass',
  },
  {
    id: 'traceguard',
    title: 'TraceGuard: UPI Fraud Graph Demo',
    tagline: 'Graph neural scoring and velocity rules engine spotting mule account rings.',
    domain: 'FinTech · AI & ML',
    category: 'FinTech',
    difficulty: 'Advanced',
    buildTime: '4 weeks',
    stack: ['Python', 'PyTorch', 'NetworkX', 'FastAPI'],
    author: 'Ishita Banerjee',
    authorInitials: 'IB',
    campus: 'Jadavpur University, Kolkata',
    accentTone: 'rose',
    artworkVariant: 'traceguard',
    summary:
      'Detects cyclic layering and anomalous hop velocity across synthetic UPI transaction graphs, pairing interpretable graph rules with anomaly embeddings.',
    problemStatement:
      'Point-in-time transaction checks miss coordinated money-mule rings that split small transfers across 4–6 hops within minutes.',
    architectureHighlights: [
      'Sliding-window k-hop subgraph builder using NetworkX and PyTorch Geometric',
      'Explainable risk breakdown citing fan-in/fan-out ratio & device overlap',
      'Interactive investigator graph explorer tracing flagged rings visually',
    ],
    metrics: [
      { label: 'PR-AUC Score', value: '0.91' },
      { label: 'False Positive Cut', value: '-31%' },
      { label: 'Scoring SLA', value: '65ms' },
    ],
    milestones: [
      'Week 1: Synthetic transaction generator with realistic mule topologies',
      'Week 2–3: Graph feature extraction and PyG classifier training',
      'Week 4: Subgraph investigator canvas & precision/recall threshold tuner',
    ],
    upvotes: 141,
    repoSlug: 'ishitab/traceguard-gnn',
  },
];

export const JOBS_LISTINGS: JobListing[] = [
  {
    id: 'pwc-india-aiml',
    company: 'PwC India',
    companyInitials: 'PW',
    role: 'Specialist – AI/ML',
    workMode: 'Remote',
    jobType: 'Full-time',
    compensation: '4.5-5LPA',
    ctcNumericLpa: 4.75,
    location: 'PAN India',
    deadline: 'Expired (10 Dec 2026)',
    skills: ['Artificial Intelligence', 'Machine Learning', 'Python', 'SQL'],
    batches: [2025, 2026],
    degrees: 'B.Tech',
    minCgpa: 6.5,
    maxBacklogs: 0,
    candidateType: 'Freshers Only',
    qualifications: 'B.Tech',
    easyApply: true,
    accentTone: 'lavender',
    overview:
      'Join PwC India’s applied AI practice to build machine learning pipelines, data preparation workflows, and domain-specific predictive models for enterprise advisory teams.',
    responsibilities: [
      'Develop and evaluate supervised ML models in Python with clean feature engineering',
      'Query structured enterprise datasets using SQL and document model assumptions',
      'Collaborate with senior specialists on proof-of-concept AI deployments',
    ],
    interviewRounds: [
      'Round 1: Python, SQL & ML Fundamentals Assessment',
      'Round 2: Case Problem & Model Evaluation Discussion',
      'Round 3: Hiring Partner & HR Alignment',
    ],
    featured: true,
  },
  {
    id: 'predictive-research-aiml',
    company: 'Predictive Research LLP',
    companyInitials: 'PR',
    role: 'AI/ML Engineer',
    workMode: 'Remote',
    jobType: 'Full-time',
    compensation: '4-6 LPA',
    ctcNumericLpa: 5.0,
    location: 'Bengaluru, Karnataka',
    deadline: 'Expired (9 Dec 2026)',
    skills: ['Python', 'MySQL', 'Machine Learning', 'Artificial Intelligence', 'Deep Learning'],
    batches: [2025, 2026],
    degrees: 'B.Tech, B.E., M.Tech, M.E., MCA, BCA',
    minCgpa: 6.0,
    maxBacklogs: 0,
    candidateType: 'Both Freshers and Experienced',
    qualifications: 'B.Tech, B.E., M.Tech, M.E., MCA, BCA',
    easyApply: true,
    accentTone: 'mint',
    overview:
      'Design data-driven machine learning services, relational MySQL pipelines, and predictive analytics workflows for business intelligence products.',
    responsibilities: [
      'Build clean Python training & inference pipelines backed by MySQL datasets',
      'Benchmark ML classifiers and regression models on client evaluation splits',
      'Package model endpoints with clear API documentation and input checks',
    ],
    interviewRounds: [
      'Round 1: Python & MySQL Coding Screen',
      'Round 2: Applied ML Project Walkthrough',
    ],
    featured: true,
  },
  {
    id: 'hevo-data-sde',
    company: 'Hevo Data',
    companyInitials: 'HE',
    role: 'Associate Software Development Engineer (SDE)',
    workMode: 'On-site',
    jobType: 'Full-time',
    compensation: '3-5LPA',
    ctcNumericLpa: 4.5,
    location: 'Pune, Maharashtra',
    deadline: 'Rolling / No expiry',
    skills: [
      'Programming',
      'Data Structures',
      'Algorithms',
      'OOP',
      'Java',
      'SQL',
      'Databases',
      'Problem Solving',
      'Git',
    ],
    batches: [2023, 2024, 2025, 2026, 2027],
    degrees: 'B.Tech, B.E., M.Tech, M.E., BCA, MCA',
    minCgpa: 6.0,
    maxBacklogs: 0,
    candidateType: 'Both Freshers and Experienced',
    qualifications: 'B.Tech, B.E., M.Tech, M.E., BCA, MCA',
    easyApply: true,
    accentTone: 'rose',
    overview:
      'Work on core data integration connectors, fault-tolerant ingestion workflows, and clean object-oriented backend services powering real-time analytics pipelines.',
    responsibilities: [
      'Write modular object-oriented backend code with solid DSA & complexity discipline',
      'Debug connector edge cases, pagination retries, and schema mapping bugs',
      'Partner with product engineers on automated tests and code reviews',
    ],
    interviewRounds: [
      'Round 1: DSA & OOP Problem Solving Assessment',
      'Round 2: Core CS, Databases & Code Design Interview',
      'Round 3: Engineering Team Fit Round',
    ],
    featured: true,
  },
  {
    id: 'cisco-sde',
    company: 'Cisco',
    companyInitials: 'C',
    role: 'Software Enginnering',
    workMode: 'Hybrid',
    jobType: 'Full-time',
    compensation: '10-14LPA',
    ctcNumericLpa: 12.0,
    location: 'Bangalore, Karnataka, India',
    deadline: 'Rolling / No expiry',
    skills: [
      'Software Development',
      'Secure Coding',
      'Agile Methodology',
      'SDLC',
      'Python',
      'C',
      'Java',
      'Networking',
      'Linux',
      'Git',
    ],
    batches: [2024, 2025, 2026],
    degrees: 'B.Tech, B.E., M.Tech, M.E., MCA',
    minCgpa: 7.0,
    maxBacklogs: 0,
    candidateType: 'Both Freshers and Experienced · 0–2 Years',
    qualifications: 'B.Tech, B.E., M.Tech, M.E., MCA',
    easyApply: true,
    accentTone: 'sky',
    overview:
      'Build reliable networking and cloud security platforms across Cisco engineering teams following secure coding and agile SDLC standards.',
    responsibilities: [
      'Develop clean backend and systems components following secure coding guidelines',
      'Collaborate across agile sprints from design specs through verification',
      'Automate functional integration tests and telemetry checks',
    ],
    interviewRounds: [
      'Round 1: Networking, OS & DSA Online Assessment',
      'Round 2: Core Systems & Secure Coding Interview',
      'Round 3: Hiring Manager Discussion',
    ],
    featured: true,
  },
  {
    id: 'heizen-swe',
    company: 'Heizen',
    companyInitials: 'HE',
    role: 'Software Engineer',
    workMode: 'Remote',
    jobType: 'Full-time',
    compensation: '12-15LPA',
    ctcNumericLpa: 13.5,
    location: 'Hyderabad, India',
    deadline: 'Rolling / No expiry',
    skills: ['React Native', 'JavaScript', 'ES5', 'ES6', 'TypeScript', 'REST APIs'],
    batches: [2023, 2024, 2025, 2026],
    degrees: 'B.Tech, B.E.',
    minCgpa: 6.5,
    maxBacklogs: 0,
    candidateType: 'Both Freshers and Experienced · 0–2 Years',
    qualifications: 'B.Tech, B.E.',
    easyApply: true,
    accentTone: 'lavender',
    overview:
      'Ship cross-platform mobile and web experiences in React Native and modern ES6+ JavaScript for fast-moving product engineering squads.',
    responsibilities: [
      'Build responsive mobile features in React Native with smooth 60fps navigation',
      'Write clean ES6+/TypeScript state hooks and offline persistence handlers',
      'Pair closely with product designers on fast release cycles',
    ],
    interviewRounds: [
      'Round 1: JavaScript & React Native Practical Screen',
      'Round 2: Architecture & Founder Engineering Interview',
    ],
  },
  {
    id: 'gleren-fullstack',
    company: 'GLEREN',
    companyInitials: 'GL',
    role: 'Full Stack Developer',
    workMode: 'On-site',
    jobType: 'Full-time',
    compensation: '6-9LPA',
    ctcNumericLpa: 7.5,
    location: 'India',
    deadline: 'Rolling / No expiry',
    skills: ['Python', 'React', 'Full Stack Development'],
    batches: [2023, 2024, 2025, 2026],
    degrees: 'Both Freshers and Experienced · 1–2 Years',
    minCgpa: 6.5,
    maxBacklogs: 0,
    candidateType: 'Both Freshers and Experienced · 1–2 Years',
    qualifications: 'B.Tech, B.E., MCA',
    easyApply: true,
    accentTone: 'mint',
    overview:
      'Own full-stack workflows spanning React client portals and Python REST APIs for growing business platforms.',
    responsibilities: [
      'Develop clean React interfaces wired to Python APIs',
      'Maintain relational database queries and form validations',
    ],
    interviewRounds: [
      'Round 1: Python & React Coding Evaluation',
      'Round 2: Full-Stack System Design Chat',
    ],
  },
  {
    id: 'yash-powerbi',
    company: 'YASH Technologies',
    companyInitials: 'YA',
    role: 'Data Analyst – Power BI',
    workMode: 'On-site',
    jobType: 'Full-time',
    compensation: '4-5LPA',
    ctcNumericLpa: 4.5,
    location: 'Pune, India',
    deadline: 'Rolling / No expiry',
    skills: ['Power BI', 'SQL', 'Excel', 'Snowflake', 'DAX', 'Data Modeling', 'ETL', 'Reporting'],
    batches: [2024, 2025, 2026],
    degrees: 'B.Tech, B.E.',
    minCgpa: 6.0,
    maxBacklogs: 0,
    candidateType: 'Both Freshers and Experienced',
    qualifications: 'B.Tech, B.E.',
    easyApply: true,
    accentTone: 'sky',
    overview:
      'Design executive Power BI dashboards, Snowflake semantic models, and automated SQL reporting pipelines for enterprise analytics clients.',
    responsibilities: [
      'Model clean star schemas and DAX measures in Power BI',
      'Write optimized analytical SQL queries over Snowflake tables',
    ],
    interviewRounds: [
      'Round 1: SQL & Power BI Case Assessment',
      'Round 2: Technical Analytics Panel',
    ],
  },
  {
    id: 'sphinxhire-analyst',
    company: 'SphinxHire',
    companyInitials: 'SP',
    role: 'Data Analyst',
    workMode: 'Remote',
    jobType: 'Full-time',
    compensation: '8LPA',
    ctcNumericLpa: 8.0,
    location: 'Hyderabad',
    deadline: 'Rolling / No expiry',
    skills: ['SQL', 'Advanced Excel', 'Power BI', 'Basic Statistics', 'Python', 'Data Cleaning'],
    batches: [2024, 2025, 2026],
    degrees: 'B.Tech, B.E., M.Tech, M.E.',
    minCgpa: 6.5,
    maxBacklogs: 0,
    candidateType: 'Freshers Only · Fresher (0 Years)',
    qualifications: 'B.Tech, B.E., M.Tech, M.E.',
    easyApply: true,
    accentTone: 'rose',
    overview:
      'Analyze funnel conversion datasets, prepare weekly cohort reports in Power BI and Excel, and partner with hiring analytics leads.',
    responsibilities: [
      'Write clean SQL queries to clean and aggregate funnel datasets',
      'Present statistical KPI trends clearly to non-technical stakeholders',
    ],
    interviewRounds: [
      'Round 1: SQL & Basic Statistics Assessment',
      'Round 2: Live Case Walkthrough',
    ],
  },
  {
    id: 'amazon-sde1',
    company: 'Amazon',
    companyInitials: 'AM',
    role: 'Software Development Engineer I',
    workMode: 'On-site',
    jobType: 'Full-time',
    compensation: '16-24LPA',
    ctcNumericLpa: 19.0,
    location: 'Bengaluru, Hyderabad, Chennai, Delhi',
    deadline: 'Rolling / No expiry',
    skills: ['Java', 'Python', 'C', 'C++', 'Data Structures', 'Algorithms', 'OOP', 'Distributed Systems'],
    batches: [2025, 2026],
    degrees: 'B.Tech, B.E., M.Tech, M.E., B.Sc, M.Sc',
    minCgpa: 7.0,
    maxBacklogs: 0,
    candidateType: 'Freshers Only · Fresher (0 Years)',
    qualifications: 'B.Tech, B.E., M.Tech, M.E., B.Sc, M.Sc',
    easyApply: true,
    accentTone: 'lavender',
    overview:
      'Build scalable distributed services, high-throughput backend APIs, and fault-tolerant customer systems across Amazon India engineering centers.',
    responsibilities: [
      'Design and ship resilient Java/Python/C++ microservices with strong operational excellence',
      'Solve complex algorithmic and latency optimization problems at scale',
    ],
    interviewRounds: [
      'Round 1: Online DSA & Work Style Assessment',
      'Round 2: Coding & Problem Solving Loops',
      'Round 3: Object-Oriented Design & Leadership Principles Bar Raiser',
    ],
  },
  {
    id: 'veridian-aiml',
    company: 'Veridian Labs',
    companyInitials: 'VL',
    role: 'AI / ML Product Intern',
    workMode: 'Remote',
    jobType: 'Internship',
    compensation: '₹35k / mo',
    ctcNumericLpa: 4.2,
    location: 'PAN India',
    deadline: 'Closes 28 Dec',
    skills: ['Python', 'PyTorch', 'RAG', 'FastAPI'],
    batches: [2026, 2027],
    degrees: 'B.Tech / M.Tech',
    minCgpa: 7.0,
    maxBacklogs: 0,
    accentTone: 'lavender',
    overview:
      'Work alongside applied ML engineers building grounded document retrieval workflows, evaluation harnesses, and latency-optimized inference APIs for enterprise healthcare teams.',
    responsibilities: [
      'Build automated precision/recall benchmark suites for RAG chunking strategies',
      'Ship FastAPI inference microservices with structured output validation',
      'Collaborate with product designers to surface confidence citations in the UI',
    ],
    interviewRounds: [
      'Round 1: 45-min Python & ML Foundations Take-Home',
      'Round 2: Live RAG Architecture & Debugging Walkthrough',
      'Round 3: Founder Product Fit Chat',
    ],
    featured: true,
  },
  {
    id: 'kinetix-backend',
    company: 'Kinetix Cloud',
    companyInitials: 'KC',
    role: 'Associate Backend Engineer',
    workMode: 'Hybrid',
    jobType: 'Full-time',
    compensation: '7–9.5 LPA',
    ctcNumericLpa: 8.5,
    location: 'Bengaluru',
    deadline: 'Rolling',
    skills: ['Go', 'PostgreSQL', 'Docker', 'REST APIs'],
    batches: [2025, 2026],
    degrees: 'B.Tech / BE / MCA · Freshers Only',
    minCgpa: 7.2,
    maxBacklogs: 0,
    accentTone: 'mint',
    overview:
      'Join the core control-plane team powering multi-tenant telemetry pipelines, billing metering, and zero-downtime PostgreSQL migrations for developer infrastructure.',
    responsibilities: [
      'Design idempotent Go microservices handling webhook & usage metering events',
      'Write clean indexed SQL queries and optimize p99 API response times',
      'Maintain containerized CI pipelines and observability dashboards',
    ],
    interviewRounds: [
      'Round 1: DSA & SQL Online Assessment (75 min)',
      'Round 2: Backend Systems & Database Modeling Deep Dive',
      'Round 3: Engineering Manager & Culture Round',
    ],
    featured: true,
  },
  {
    id: 'finstack-frontend',
    company: 'FinStack Systems',
    companyInitials: 'FS',
    role: 'Frontend Engineer',
    workMode: 'Remote',
    jobType: 'Full-time',
    compensation: '6–8 LPA',
    ctcNumericLpa: 7.2,
    location: 'Pune / Remote',
    deadline: 'Rolling',
    skills: ['React', 'TypeScript', 'Tailwind', 'Accessibility'],
    batches: [2024, 2025, 2026],
    degrees: 'All Streams · Portfolio Required',
    minCgpa: 6.5,
    maxBacklogs: 0,
    accentTone: 'sky',
    overview:
      'Craft crisp, high-trust treasury and invoice reconciliation interfaces used daily by SMB finance controllers across India.',
    responsibilities: [
      'Build accessible React + TypeScript data tables, filters, and keyboard workflows',
      'Partner closely with design to maintain our shared component token library',
      'Optimize bundle chunks and client rendering for large ledger datasets',
    ],
    interviewRounds: [
      'Round 1: Live UI Component Build (React + TypeScript)',
      'Round 2: State Management, Browser Internals & Code Review',
      'Round 3: VP Product Conversation',
    ],
    featured: true,
  },
  {
    id: 'nexapay-sde',
    company: 'NexaPay Core',
    companyInitials: 'NP',
    role: 'SDE-1 (Payments Infrastructure)',
    workMode: 'On-site',
    jobType: 'Full-time',
    compensation: '11–13.5 LPA',
    ctcNumericLpa: 12.0,
    location: 'Bengaluru',
    deadline: 'Closes 05 Jan',
    skills: ['Java', 'Spring Boot', 'Kafka', 'Redis'],
    batches: [2025, 2026],
    degrees: 'B.Tech CS / IT / ECE',
    minCgpa: 8.0,
    maxBacklogs: 0,
    accentTone: 'lavender',
    overview:
      'Build resilient UPI settlement engines, ledger reconciliation jobs, and low-latency fraud checks processing millions of daily transactions.',
    responsibilities: [
      'Implement fault-tolerant event consumers in Kafka with dead-letter recovery',
      'Ensure strict double-entry ledger invariants across distributed services',
      'Participate in load-testing and disaster-recovery drills',
    ],
    interviewRounds: [
      'Round 1: 2 DSA Problems (Graphs, Concurrency)',
      'Round 2: Low-Level Design (Ledger / Rate Limiter)',
      'Round 3: Systems Architecture & Hiring Bar',
    ],
  },
  {
    id: 'meridian-data',
    company: 'Meridian Commerce',
    companyInitials: 'MC',
    role: 'Product Data Analyst Intern',
    workMode: 'Hybrid',
    jobType: 'Internship',
    compensation: '₹30k / mo',
    ctcNumericLpa: 3.6,
    location: 'Gurugram',
    deadline: 'Closes 02 Jan',
    skills: ['SQL', 'Python', 'Pandas', 'Experimentation'],
    batches: [2026, 2027],
    degrees: 'B.Tech / B.Sc / BBA Analytics',
    minCgpa: 7.0,
    maxBacklogs: 0,
    accentTone: 'mint',
    overview:
      'Analyze checkout funnels, retention cohorts, and A/B test lift across 400+ D2C storefronts with opportunity for PPO conversion.',
    responsibilities: [
      'Write clean analytical SQL queries across Snowflake event tables',
      'Design experiment readout decks with clear confidence intervals',
      'Automate weekly retention anomaly alerts in Python',
    ],
    interviewRounds: [
      'Round 1: SQL & Guesstimate Case Assignment',
      'Round 2: Live Funnel Diagnostics & Metrics Trade-offs',
    ],
  },
  {
    id: 'arclight-design',
    company: 'Arclight Studio',
    companyInitials: 'AS',
    role: 'Product Design & UI Intern',
    workMode: 'Remote',
    jobType: 'Internship',
    compensation: '₹25k / mo',
    ctcNumericLpa: 3.0,
    location: 'Remote (India)',
    deadline: 'Rolling',
    skills: ['Figma', 'Design Systems', 'Prototyping', 'UX Writing'],
    batches: [2025, 2026, 2027],
    degrees: 'B.Des / B.Tech · Case Studies Required',
    minCgpa: 6.0,
    maxBacklogs: 1,
    accentTone: 'rose',
    overview:
      'Shape calm, high-clarity SaaS workflows for healthcare and logistics operators while maintaining multi-brand Figma token libraries.',
    responsibilities: [
      'Run 5–6 user usability tests per sprint and synthesize actionable fixes',
      'Create interactive Figma prototypes with responsive auto-layout',
      'Handoff detailed redlines and edge-case states to frontend engineers',
    ],
    interviewRounds: [
      'Round 1: Portfolio Walkthrough (2 Case Studies)',
      'Round 2: 60-min Collaborative App Critique & Redesign',
    ],
  },
  {
    id: 'stratos-devops',
    company: 'Stratos Systems',
    companyInitials: 'SS',
    role: 'Junior Cloud & DevOps Engineer',
    workMode: 'Hybrid',
    jobType: 'Full-time',
    compensation: '8–10 LPA',
    ctcNumericLpa: 9.0,
    location: 'Hyderabad',
    deadline: 'Closes 10 Jan',
    skills: ['Linux', 'Terraform', 'Kubernetes', 'AWS'],
    batches: [2025, 2026],
    degrees: 'B.Tech / BE (All Branches)',
    minCgpa: 7.0,
    maxBacklogs: 0,
    accentTone: 'sky',
    overview:
      'Automate multi-region EKS clusters, Terraform modules, and GitHub Actions deployment pipelines for B2B analytics workloads.',
    responsibilities: [
      'Manage infrastructure-as-code modules with strict drift detection',
      'Tune Prometheus alerts and Grafana golden-signal dashboards',
      'Harden IAM policies and container image scanning workflows',
    ],
    interviewRounds: [
      'Round 1: Linux Networking & Shell Debugging Screen',
      'Round 2: Kubernetes & CI/CD Scenario Architecture',
      'Round 3: Team Fit Discussion',
    ],
  },
  {
    id: 'prism-fullstack',
    company: 'Prism HealthTech',
    companyInitials: 'PH',
    role: 'Full-Stack Software Intern',
    workMode: 'Hybrid',
    jobType: 'Internship',
    compensation: '₹40k / mo',
    ctcNumericLpa: 4.8,
    location: 'Bengaluru',
    deadline: 'Closes 29 Dec',
    skills: ['Next.js', 'Node.js', 'PostgreSQL', 'TypeScript'],
    batches: [2026],
    degrees: 'B.Tech / M.Tech (6-Month PPO Track)',
    minCgpa: 7.5,
    maxBacklogs: 0,
    accentTone: 'lavender',
    overview:
      'Join a fast-moving 12-person engineering org building diagnostic lab integrations and patient follow-up workflows.',
    responsibilities: [
      'Ship end-to-end features across Next.js App Router and PostgreSQL',
      'Write integration tests for patient scheduling edge cases',
      'Pair with senior engineers on API caching and query indexing',
    ],
    interviewRounds: [
      'Round 1: Full-Stack Feature Assignment (48 hrs)',
      'Round 2: Code Walkthrough + Schema Design Discussion',
    ],
  },
  {
    id: 'quantis-analyst',
    company: 'Quantis Risk',
    companyInitials: 'QR',
    role: 'Associate Quantitative Analyst',
    workMode: 'On-site',
    jobType: 'Full-time',
    compensation: '10–12 LPA',
    ctcNumericLpa: 11.0,
    location: 'Mumbai',
    deadline: 'Closes 14 Jan',
    skills: ['Python', 'Statistics', 'SQL', 'Scikit-Learn'],
    batches: [2025, 2026],
    degrees: 'B.Tech / M.Sc Math, Stats, CS',
    minCgpa: 8.2,
    maxBacklogs: 0,
    accentTone: 'rose',
    overview:
      'Build credit-underwriting scorecards, cash-flow forecasting models, and portfolio stress tests for MSME lending partners.',
    responsibilities: [
      'Engineer repayment risk features from bank-statement cash-flow graphs',
      'Validate model stability (PSI / CSI) across monthly origination cohorts',
      'Present risk trade-offs clearly to credit committee stakeholders',
    ],
    interviewRounds: [
      'Round 1: Probability, Statistics & Python Coding Test',
      'Round 2: Case Study on Default Scoring Metrics',
      'Round 3: Head of Risk Interview',
    ],
  },
  {
    id: 'beacon-sec',
    company: 'Beacon Security',
    companyInitials: 'BS',
    role: 'Application Security Intern',
    workMode: 'Remote',
    jobType: 'Internship',
    compensation: '₹32k / mo',
    ctcNumericLpa: 3.84,
    location: 'Remote',
    deadline: 'Rolling',
    skills: ['OWASP', 'Burp Suite', 'Node.js', 'Auth Flows'],
    batches: [2026, 2027],
    degrees: 'All Streams · CTF / Bug Bounty Plus',
    minCgpa: 6.5,
    maxBacklogs: 0,
    accentTone: 'sky',
    overview:
      'Audit OAuth implementations, API authorization checks, and CI dependency pipelines across customer SaaS applications.',
    responsibilities: [
      'Perform threat modeling and IDOR/XSS audits on staging web apps',
      'Write Semgrep custom rules catching common authorization bypasses',
      'Draft crisp remediation guidance engineers can ship immediately',
    ],
    interviewRounds: [
      'Round 1: Practical Web App Vulnerability Challenge',
      'Round 2: Security Engineering & Code Audit Conversation',
    ],
  },
  {
    id: 'orbit-android',
    company: 'Orbit Mobility',
    companyInitials: 'OM',
    role: 'Android Engineer (Kotlin)',
    workMode: 'On-site',
    jobType: 'Full-time',
    compensation: '7.5–9.5 LPA',
    ctcNumericLpa: 8.5,
    location: 'Pune',
    deadline: 'Closes 08 Jan',
    skills: ['Kotlin', 'Jetpack Compose', 'Coroutines', 'Offline Sync'],
    batches: [2025, 2026],
    degrees: 'B.Tech / BE / MCA',
    minCgpa: 7.0,
    maxBacklogs: 0,
    accentTone: 'mint',
    overview:
      'Build real-time EV fleet rider telemetry apps with reliable offline BLE pairing and Compose animations.',
    responsibilities: [
      'Architect clean MVVM + Coroutines flows for low-connectivity routes',
      'Profile frame drops and battery usage across mid-range Android devices',
      'Collaborate with firmware teams on Bluetooth diagnostic sync',
    ],
    interviewRounds: [
      'Round 1: Kotlin & Android Fundamentals Screen',
      'Round 2: Live Compose Screen + Offline Cache Design',
      'Round 3: Engineering Lead Interview',
    ],
  },
  {
    id: 'lumina-qa',
    company: 'Lumina SaaS',
    companyInitials: 'LS',
    role: 'SDET / Automation Engineer',
    workMode: 'Hybrid',
    jobType: 'Full-time',
    compensation: '6.5–8 LPA',
    ctcNumericLpa: 7.2,
    location: 'Chennai',
    deadline: 'Rolling',
    skills: ['TypeScript', 'Playwright', 'CI/CD', 'API Testing'],
    batches: [2025, 2026],
    degrees: 'B.Tech / BE / BCA / MCA',
    minCgpa: 6.8,
    maxBacklogs: 0,
    accentTone: 'lavender',
    overview:
      'Own end-to-end Playwright browser suites, API contract tests, and release confidence gates for a multi-tenant workflow platform.',
    responsibilities: [
      'Build flaky-free Playwright regression specs running in under 6 minutes',
      'Automate GraphQL & REST schema contract assertions in GitHub Actions',
      'Partner with developers during sprint planning to catch edge cases early',
    ],
    interviewRounds: [
      'Round 1: JavaScript / TypeScript Coding & Test Case Design',
      'Round 2: Debugging Async Flakiness & API Testing Deep Dive',
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-energy',
    prompt: 'Which kind of problem genuinely gives you energy at 11 PM?',
    helper: 'Pick the closest instinct — there is no wrong answer.',
    options: [
      {
        id: 'ui-product',
        label: 'Shaping crisp interfaces and end-to-end user products',
        detail: 'Layouts, interactivity, APIs, shipping things friends can click',
        trackWeights: { fullstack: 3, aiml: 0, backend: 1, analytics: 1 },
      },
      {
        id: 'ai-models',
        label: 'Experimenting with AI workflows, RAG pipelines, and model behavior',
        detail: 'Embeddings, prompt evals, Python notebooks, applied ML',
        trackWeights: { fullstack: 1, aiml: 3, backend: 1, analytics: 1 },
      },
      {
        id: 'systems-scale',
        label: 'Designing fast APIs, schemas, queues, and concurrency under load',
        detail: 'Databases, caching, Go/Java/Node internals, reliability',
        trackWeights: { fullstack: 1, aiml: 0, backend: 3, analytics: 1 },
      },
      {
        id: 'data-decisions',
        label: 'Finding patterns in messy tables and turning metrics into decisions',
        detail: 'SQL cohorts, experimentation, forecasting, clean storytelling',
        trackWeights: { fullstack: 0, aiml: 1, backend: 1, analytics: 3 },
      },
    ],
  },
  {
    id: 'q2-timeline',
    prompt: 'How close is your primary placement or internship drive?',
    helper: 'This tunes the depth vs speed of your recommended project plan.',
    options: [
      {
        id: 'urgent-4w',
        label: 'Within 4–6 weeks (urgent prep sprint)',
        detail: 'Need fast portfolio wins, high-yield DSA, and crisp resume polish',
        trackWeights: { fullstack: 2, aiml: 1, backend: 2, analytics: 2 },
      },
      {
        id: 'semester-3m',
        label: 'Next 2–4 months (upcoming campus season)',
        detail: 'Time for 1–2 flagship builds plus structured mock interviews',
        trackWeights: { fullstack: 2, aiml: 2, backend: 2, analytics: 2 },
      },
      {
        id: 'long-6m',
        label: '6+ months out (2nd / 3rd year explorer)',
        detail: 'Room to build deeper systems or research-grade AI projects',
        trackWeights: { fullstack: 1, aiml: 3, backend: 3, analytics: 1 },
      },
    ],
  },
  {
    id: 'q3-code-comfort',
    prompt: 'Where do you feel most comfortable right now in code?',
    helper: 'We match stack recommendations to your current baseline.',
    options: [
      {
        id: 'js-ts',
        label: 'JavaScript / TypeScript & React ecosystems',
        detail: 'Comfortable with components, hooks, REST calls, and Tailwind',
        trackWeights: { fullstack: 3, aiml: 0, backend: 1, analytics: 0 },
      },
      {
        id: 'python-ml',
        label: 'Python scripting, notebooks, and FastAPI services',
        detail: 'Enjoy Pandas, PyTorch, APIs, and quick experimentation',
        trackWeights: { fullstack: 1, aiml: 3, backend: 1, analytics: 2 },
      },
      {
        id: 'java-cpp-go',
        label: 'Java, C++, Go, and relational SQL databases',
        detail: 'Strong DSA comfort and curious about distributed architecture',
        trackWeights: { fullstack: 1, aiml: 0, backend: 3, analytics: 1 },
      },
      {
        id: 'sql-excel',
        label: 'SQL queries, spreadsheets, and light Python',
        detail: 'Prefer analytical framing over heavy frontend boilerplate',
        trackWeights: { fullstack: 0, aiml: 1, backend: 0, analytics: 3 },
      },
    ],
  },
  {
    id: 'q4-proof',
    prompt: 'What would make a recruiter pause on your resume for 15 extra seconds?',
    helper: 'Every track benefits from a distinct type of proof.',
    options: [
      {
        id: 'live-app',
        label: 'A polished live deployed web app peers actually use',
        detail: 'Real user metrics, zero-bug UX, and clean GitHub README',
        trackWeights: { fullstack: 3, aiml: 1, backend: 1, analytics: 0 },
      },
      {
        id: 'eval-benchmark',
        label: 'An AI system backed by measurable precision & latency benchmarks',
        detail: 'Evaluation tables, cost reductions, and grounded citations',
        trackWeights: { fullstack: 0, aiml: 3, backend: 1, analytics: 1 },
      },
      {
        id: 'throughput-arch',
        label: 'A throughput or query-optimization architecture breakdown',
        detail: 'EXPLAIN plans, Redis locking, load-test numbers',
        trackWeights: { fullstack: 1, aiml: 0, backend: 3, analytics: 0 },
      },
      {
        id: 'case-dashboard',
        label: 'A quantified cohort & revenue case study with clear insights',
        detail: 'Funnel diagnostics, A/B test lift, clean visual narrative',
        trackWeights: { fullstack: 0, aiml: 0, backend: 0, analytics: 3 },
      },
    ],
  },
  {
    id: 'q5-company',
    prompt: 'Which target team environment fits your goals best?',
    helper: 'Used to highlight matching verified roles in Career Nest.',
    options: [
      {
        id: 'early-startup',
        label: 'High-ownership product startup (shipping fast)',
        detail: 'Wear multiple hats, build directly with founders',
        trackWeights: { fullstack: 3, aiml: 2, backend: 1, analytics: 1 },
      },
      {
        id: 'infra-cloud',
        label: 'Developer infrastructure, FinTech, or cloud platform team',
        detail: 'Deep technical rigor, reliability, and clear mentorship',
        trackWeights: { fullstack: 1, aiml: 1, backend: 3, analytics: 1 },
      },
      {
        id: 'ai-lab',
        label: 'Applied AI lab or ML product engineering pod',
        detail: 'Rapid model prototyping turned into production workflows',
        trackWeights: { fullstack: 1, aiml: 3, backend: 1, analytics: 1 },
      },
      {
        id: 'growth-analytics',
        label: 'Product analytics, strategy, or quant risk team',
        detail: 'High visibility into business levers and user behavior',
        trackWeights: { fullstack: 0, aiml: 1, backend: 0, analytics: 3 },
      },
    ],
  },
];

export const CAREER_TRACKS: Record<CareerTrackId, CareerTrackResult> = {
  fullstack: {
    id: 'fullstack',
    title: 'Full-Stack Product Engineer',
    subtitle: 'TypeScript · React / Next.js · PostgreSQL · Product UX',
    summary:
      'You thrive where clean engineering meets tangible user outcomes. Prioritize one flagship deployed app with real database invariants, responsive keyboard flows, and crisp API boundaries.',
    coreStack: ['TypeScript', 'React / Next.js', 'Node.js / Express', 'PostgreSQL', 'Tailwind CSS'],
    weeklyRoadmap: [
      {
        week: 'Weeks 1–2',
        focus: 'Core TypeScript, React State & Accessible UI Patterns',
        deliverable: 'Ship responsive, keyboard-navigable frontend with clean error & loading states.',
      },
      {
        week: 'Weeks 3–4',
        focus: 'Relational Modeling, Auth & Idempotent REST APIs',
        deliverable: 'Back your app with PostgreSQL indexes, validation, and clean OpenAPI docs.',
      },
      {
        week: 'Weeks 5–6',
        focus: 'Deployment, ATS Resume Rewrite & Machine-Coding Drills',
        deliverable: 'Publish live demo, record 90s walkthrough, and run 4 live React coding mocks.',
      },
    ],
    recommendedProjectIds: ['splitflow', 'studyorbit', 'mockmesh'],
    recommendedJobIds: ['finstack-frontend', 'prism-fullstack', 'lumina-qa'],
  },
  aiml: {
    id: 'aiml',
    title: 'Applied AI / ML Engineer',
    subtitle: 'Python · PyTorch · Hybrid Retrieval (RAG) · Evaluation',
    summary:
      'Your edge is turning messy unstructured data into reliable, measurable AI systems. Stand out from generic wrapper projects by shipping evaluation benchmarks, latency numbers, and hybrid retrieval.',
    coreStack: ['Python', 'FastAPI', 'PyTorch', 'PostgreSQL / pgvector', 'Eval Harnesses'],
    weeklyRoadmap: [
      {
        week: 'Weeks 1–2',
        focus: 'Python Engineering, FastAPI & Vector + BM25 Foundations',
        deliverable: 'Build a clean document ingestion pipeline with deterministic chunking tests.',
      },
      {
        week: 'Weeks 3–4',
        focus: 'Retrieval Evaluation, Guardrails & Inference Latency',
        deliverable: 'Measure Recall@10, precision, and p95 latency across 50 golden test queries.',
      },
      {
        week: 'Weeks 5–6',
        focus: 'Production UI Integration & ML System Design Prep',
        deliverable: 'Deploy interactive citation viewer + rehearse ML trade-off interviews.',
      },
    ],
    recommendedProjectIds: ['pulsecheck', 'vectorvault', 'traceguard'],
    recommendedJobIds: ['veridian-aiml', 'prism-fullstack', 'quantis-analyst'],
  },
  backend: {
    id: 'backend',
    title: 'Backend & Systems Engineer',
    subtitle: 'Go / Java · PostgreSQL · Redis · Distributed Reliability',
    summary:
      'You gravitate toward correctness, throughput, and clean system invariants. Recruiters test you on schema design, concurrency edge cases, caching, and solid DSA fundamentals.',
    coreStack: ['Go or Java', 'PostgreSQL', 'Redis', 'Docker', 'System Design & DSA'],
    weeklyRoadmap: [
      {
        week: 'Weeks 1–2',
        focus: 'Concurrency Primitives, Indexing & EXPLAIN ANALYZE',
        deliverable: 'Profile a 100k-row SQL dataset and document a 5x index speedup.',
      },
      {
        week: 'Weeks 3–4',
        focus: 'Rate Limiting, Queues & Idempotent Ledger APIs',
        deliverable: 'Build containerized API service with Redis locks and k6 load-test metrics.',
      },
      {
        week: 'Weeks 5–6',
        focus: 'Low-Level Design (LLD) & Timed Graph/DP Drills',
        deliverable: 'Complete 6 LLD rounds (Rate Limiter, Splitwise, Job Scheduler) + resume metrics.',
      },
    ],
    recommendedProjectIds: ['gridsense', 'querylens', 'hostelpass'],
    recommendedJobIds: ['kinetix-backend', 'nexapay-sde', 'stratos-devops'],
  },
  analytics: {
    id: 'analytics',
    title: 'Product Data & Quant Analyst',
    subtitle: 'SQL · Python (Pandas) · Experimentation · Risk Modeling',
    summary:
      'You excel at translating ambiguous business questions into clean cohorts, statistical tests, and crisp executive metrics. Pair strong SQL fluency with two quantified decision case studies.',
    coreStack: ['Advanced SQL', 'Python / Pandas', 'Statistics & A/B Testing', 'Scikit-Learn', 'BI Storytelling'],
    weeklyRoadmap: [
      {
        week: 'Weeks 1–2',
        focus: 'Window Functions, CTEs & Funnel Cohort Queries',
        deliverable: 'Solve 40 realistic product SQL questions (retention, attribution, streaks).',
      },
      {
        week: 'Weeks 3–4',
        focus: 'Statistical Inference, Hypothesis Testing & Forecasting',
        deliverable: 'Ship an end-to-end funnel & credit/churn notebook with clear trade-offs.',
      },
      {
        week: 'Weeks 5–6',
        focus: 'Guesstimates, Product Sense & Stakeholder Readouts',
        deliverable: 'Turn your analysis into a 1-page crisp executive memo and practice case rounds.',
      },
    ],
    recommendedProjectIds: ['traceguard', 'splitflow', 'gridsense'],
    recommendedJobIds: ['meridian-data', 'quantis-analyst', 'veridian-aiml'],
  },
};

export interface SkillRoleMatrix {
  id: CareerTrackId;
  roleTitle: string;
  targetSalary: string;
  categories: {
    name: string;
    skills: { id: string; label: string; priority: 'Core' | 'Important' | 'Bonus' }[];
  }[];
}

export const SKILL_MATRICES: SkillRoleMatrix[] = [
  {
    id: 'fullstack',
    roleTitle: 'Full-Stack Product Engineer',
    targetSalary: '6–12 LPA',
    categories: [
      {
        name: 'Frontend Architecture',
        skills: [
          { id: 'fs-react', label: 'React Hooks, State & Composition', priority: 'Core' },
          { id: 'fs-ts', label: 'TypeScript Strict Typing', priority: 'Core' },
          { id: 'fs-a11y', label: 'Keyboard Nav & Semantic HTML', priority: 'Important' },
          { id: 'fs-perf', label: 'Code Splitting & Render Profiling', priority: 'Bonus' },
        ],
      },
      {
        name: 'Backend & Data',
        skills: [
          { id: 'fs-rest', label: 'REST API Design & Validation', priority: 'Core' },
          { id: 'fs-sql', label: 'PostgreSQL Joins & Indexing', priority: 'Core' },
          { id: 'fs-auth', label: 'JWT / Session Auth & RBAC', priority: 'Important' },
          { id: 'fs-test', label: 'Playwright / Integration Tests', priority: 'Bonus' },
        ],
      },
    ],
  },
  {
    id: 'backend',
    roleTitle: 'Associate Backend Engineer',
    targetSalary: '7–14 LPA',
    categories: [
      {
        name: 'Core Engineering',
        skills: [
          { id: 'be-lang', label: 'Go, Java, or Node Concurrency', priority: 'Core' },
          { id: 'be-dsa', label: 'Trees, Graphs & Sliding Window DSA', priority: 'Core' },
          { id: 'be-lld', label: 'Clean OOP / Interface LLD', priority: 'Important' },
        ],
      },
      {
        name: 'Storage & Infrastructure',
        skills: [
          { id: 'be-pg', label: 'SQL Transactions, Locks & Indexing', priority: 'Core' },
          { id: 'be-redis', label: 'Redis Caching & Rate Limiting', priority: 'Important' },
          { id: 'be-docker', label: 'Docker Containers & CI/CD', priority: 'Important' },
          { id: 'be-kafka', label: 'Message Queues (Kafka / RabbitMQ)', priority: 'Bonus' },
        ],
      },
    ],
  },
  {
    id: 'aiml',
    roleTitle: 'Applied AI / ML Engineer',
    targetSalary: '6–13 LPA',
    categories: [
      {
        name: 'ML & Retrieval',
        skills: [
          { id: 'ai-py', label: 'Python Data Structures & Async IO', priority: 'Core' },
          { id: 'ai-pt', label: 'PyTorch / Scikit-Learn Pipelines', priority: 'Core' },
          { id: 'ai-rag', label: 'Hybrid Retrieval (BM25 + Embeddings)', priority: 'Important' },
          { id: 'ai-eval', label: 'Precision / Recall Evaluation Harnesses', priority: 'Important' },
        ],
      },
      {
        name: 'Production Serving',
        skills: [
          { id: 'ai-api', label: 'FastAPI & Pydantic Output Validation', priority: 'Core' },
          { id: 'ai-vec', label: 'Vector Indexes (pgvector / Qdrant)', priority: 'Important' },
          { id: 'ai-obs', label: 'Token Cost & Latency Profiling', priority: 'Bonus' },
        ],
      },
    ],
  },
  {
    id: 'analytics',
    roleTitle: 'Product Data & Quant Analyst',
    targetSalary: '6–11 LPA',
    categories: [
      {
        name: 'Analytical Tooling',
        skills: [
          { id: 'da-sql', label: 'SQL Window Functions & CTEs', priority: 'Core' },
          { id: 'da-py', label: 'Python Pandas & Vectorized Analysis', priority: 'Core' },
          { id: 'da-stats', label: 'Hypothesis Testing & Confidence Intervals', priority: 'Core' },
        ],
      },
      {
        name: 'Decision & Product Sense',
        skills: [
          { id: 'da-cohort', label: 'Retention Cohorts & Funnel Diagnostics', priority: 'Important' },
          { id: 'da-ab', label: 'A/B Test Power & Sample Sizing', priority: 'Important' },
          { id: 'da-ml', label: 'Logistic Regression / Tree Risk Scoring', priority: 'Bonus' },
        ],
      },
    ],
  },
];

export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: 'template-05',
    name: 'Template 05',
    targetAudience: 'ATS-Friendly · PDF',
    columns: 'Ready-to-use PDF resume template format for download and customization.',
    atsScoreNote: 'Prioritizes Education, Technical Experience, Quantified Projects, and Skills in deterministic reading order.',
    sections: [
      {
        heading: 'AARAV SHARMA — B.Tech CSE (2026) · CGPA 8.64',
        lines: [
          'Bengaluru, IN · aarav.sharma@campus.edu · github.com/aarav-s · linkedin.com/in/aarav-s',
        ],
      },
      {
        heading: 'EXPERIENCE',
        lines: [
          'Software Engineering Intern · Kinetix Cloud (May 2025 – Jul 2025)',
          '• Cut webhook ingestion p95 latency by 38% (410ms → 254ms) by batching PostgreSQL writes in Go.',
          '• Built automated idempotency integration tests covering 14 billing retry edge cases in CI.',
        ],
      },
      {
        heading: 'PROJECTS',
        lines: [
          'SplitFlow: Hostel Expense Ledger (Next.js, TypeScript, MongoDB)',
          '• Reduced monthly group transfers by 74% using greedy cash-flow minimization across 180+ campus users.',
          'QueryLens: PostgreSQL EXPLAIN Explorer (React, TypeScript, SVG)',
          '• Parsed 40+ execution plan node types client-side in <8ms, flagging sequential scans on large tables.',
        ],
      },
      {
        heading: 'SKILLS & COURSEWORK',
        lines: [
          'Languages: TypeScript, Go, Python, SQL · Frameworks: React, Next.js, FastAPI, Docker, PostgreSQL',
          'Coursework: Data Structures & Algorithms, Operating Systems, DBMS, Computer Networks',
        ],
      },
    ],
    markdownSource: `# AARAV SHARMA
Bengaluru, IN | aarav.sharma@campus.edu | github.com/aarav-s | linkedin.com/in/aarav-s

## EDUCATION
**B.Tech in Computer Science & Engineering** — CGPA: 8.64 / 10.0 (2022 – 2026)
Relevant Coursework: Data Structures, DBMS, Operating Systems, Computer Networks

## EXPERIENCE
**Software Engineering Intern — Kinetix Cloud** (May 2025 – Jul 2025)
- Reduced webhook ingestion p95 latency by 38% (410ms to 254ms) by batching PostgreSQL writes in Go.
- Built automated idempotency test suites covering 14 billing retry edge cases in GitHub Actions.

## PROJECTS
**SplitFlow: Hostel Expense Ledger** | Next.js, TypeScript, MongoDB
- Reduced monthly roommate transfers by 74% using a cash-flow minimization algorithm across 180+ active students.
- Added signed UPI settlement deep-links cutting average dues recovery time under 12 hours.

**QueryLens: PostgreSQL EXPLAIN Explorer** | React, TypeScript
- Built zero-backend JSON execution plan parser highlighting sequential scan bottlenecks in under 8ms.

## TECHNICAL SKILLS
- **Languages:** TypeScript, Go, Python, SQL
- **Frameworks & Tools:** React, Next.js, FastAPI, PostgreSQL, Redis, Docker, Git`,
    latexSource: `\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.6in]{geometry}
\\usepackage{enumitem}
\\pagestyle{empty}
\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{AARAV SHARMA}} \\\\
  \\small Bengaluru, IN $\\cdot$ aarav.sharma@campus.edu $\\cdot$ github.com/aarav-s
\\end{center}
\\section*{Education}
\\textbf{B.Tech Computer Science \\& Engineering} \\hfill 2022 -- 2026 \\\\
CGPA: 8.64 / 10.0 $\\cdot$ Coursework: DSA, DBMS, OS, Computer Networks
\\section*{Experience}
\\textbf{Software Engineering Intern, Kinetix Cloud} \\hfill May 2025 -- Jul 2025
\\begin{itemize}[leftmargin=*,nosep]
  \\item Cut webhook ingestion p95 latency by 38\\% (410ms to 254ms) via batched Go workers.
  \\item Added idempotency tests covering 14 billing retry edge cases in CI.
\\end{itemize}
\\section*{Projects}
\\textbf{SplitFlow: Hostel Ledger} (Next.js, TypeScript, MongoDB)
\\begin{itemize}[leftmargin=*,nosep]
  \\item Reduced group transfers by 74\\% with graph debt simplification for 180+ campus users.
\\end{itemize}
\\section*{Skills}
Languages: TypeScript, Go, Python, SQL \\\\
Frameworks: React, Next.js, FastAPI, PostgreSQL, Redis, Docker
\\end{document}`,
  },
  {
    id: 'template-04',
    name: 'Template 04',
    targetAudience: 'ATS-Friendly · PDF',
    columns: 'Ready-to-use PDF resume template format for download and customization.',
    atsScoreNote: 'Surfaces evaluation metrics (PR-AUC, Recall@10, latency) and reproducible engineering pipelines upfront.',
    sections: [
      {
        heading: 'ANANYA KULKARNI — B.Tech AI & Data Science (2026)',
        lines: [
          'Pune, IN · ananya.k@campus.edu · huggingface.co/ananyak · github.com/ananya-k',
        ],
      },
      {
        heading: 'APPLIED AI PROJECTS',
        lines: [
          'VectorVault: Hybrid Research Search (Python, Qdrant, FastAPI)',
          '• Boosted Recall@10 by +23% over dense-only search using BM25 + vector Reciprocal Rank Fusion.',
          'PulseCheck: Multilingual Campus Clinic Triage (FastAPI, Whisper, React)',
          '• Cut student intake paperwork time by 62% with deterministic clinical red-flag guardrails (1.4s avg).',
        ],
      },
      {
        heading: 'TECHNICAL STACK & BENCHMARKS',
        lines: [
          'ML & Data: Python, PyTorch, Scikit-Learn, Pandas, NetworkX, Qdrant, pgvector',
          'Backend: FastAPI, Pydantic, PostgreSQL, Docker · Evaluation: Precision/Recall, PR-AUC, Latency profiling',
        ],
      },
    ],
    markdownSource: `# ANANYA KULKARNI
Pune, IN | ananya.k@campus.edu | github.com/ananya-k

## EDUCATION
**B.Tech in Artificial Intelligence & Data Science** — CGPA: 8.82 / 10.0 (2022 – 2026)

## APPLIED AI PROJECTS
**VectorVault: Hybrid Research Paper Search** | Python, Qdrant, FastAPI, React
- Improved Recall@10 by 23% across 1,200 technical PDFs by blending BM25 sparse scores with dense embeddings.
- Preserved LaTeX formulas and page bounding boxes for verifiable inline citations (210ms p95 latency).

**PulseCheck: Multilingual Campus Triage** | React, FastAPI, Whisper, PostgreSQL
- Reduced clinic intake time by 62% across 3 languages using deterministic safety validation rules.

## TECHNICAL SKILLS
- **ML & Retrieval:** Python, PyTorch, Scikit-Learn, Pandas, Qdrant, pgvector
- **Engineering:** FastAPI, PostgreSQL, React, Docker, Git`,
    latexSource: `\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.6in]{geometry}
\\usepackage{enumitem}
\\pagestyle{empty}
\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{ANANYA KULKARNI}} \\\\
  \\small Pune, IN $\\cdot$ ananya.k@campus.edu $\\cdot$ github.com/ananya-k
\\end{center}
\\section*{Applied AI Projects}
\\textbf{VectorVault: Hybrid Research Search} (Python, Qdrant, FastAPI)
\\begin{itemize}[leftmargin=*,nosep]
  \\item Boosted Recall@10 by +23\\% combining BM25 and dense vectors across 1,200 PDFs.
\\end{itemize}
\\textbf{PulseCheck: Campus Clinic Triage} (React, FastAPI, Whisper)
\\begin{itemize}[leftmargin=*,nosep]
  \\item Reduced patient intake time by 62\\% across 3 languages with deterministic safety checks.
\\end{itemize}
\\section*{Skills}
Python, PyTorch, Scikit-Learn, FastAPI, PostgreSQL, Qdrant, Docker
\\end{document}`,
  },
  {
    id: 'template-01',
    name: 'Template 01',
    targetAudience: 'ATS-Friendly · PDF',
    columns: 'Ready-to-use PDF resume template format for download and customization.',
    atsScoreNote: 'Emphasizes shipped UX metrics, Core Web Vitals, accessibility, and live interactive links.',
    sections: [
      {
        heading: 'SANA DESHMUKH — Product & Frontend Engineer',
        lines: [
          'Goa / Remote · sana.d@campus.edu · sanadeshmukh.dev · github.com/sanadeshmukh',
        ],
      },
      {
        heading: 'SHIPPED PRODUCTS',
        lines: [
          'StudyOrbit: Peer Academic Notes Platform (TypeScript, React, PostgreSQL)',
          '• Indexed 46 campus courses with 38ms instant keyboard search and clean KaTeX reader layout.',
          'MockMesh: OpenAPI Latency & Fault Sandbox (React, Node.js, Express)',
          '• Adopted by 60+ student hackathon teams to decouple frontend state development from backend readiness.',
        ],
      },
      {
        heading: 'CRAFT & TOOLING',
        lines: [
          'Core: TypeScript, React 19, Next.js, Tailwind CSS, Accessibility (WCAG AA), Playwright, Figma',
        ],
      },
    ],
    markdownSource: `# SANA DESHMUKH
Goa, IN | sana.d@campus.edu | github.com/sanadeshmukh

## SHIPPED PRODUCTS
**StudyOrbit: Peer Academic Notes** | TypeScript, React, PostgreSQL, Supabase
- Built instant keyboard-first search across 46 semester courses returning ranked notes in 38ms.
- Implemented mobile-friendly Markdown & KaTeX formula rendering rated 4.8/5 by 240+ peers.

**MockMesh: OpenAPI Fault Sandbox** | React, Node.js, Express
- Enabled 60+ hackathon teams to test loading, empty, and 500-error states in under 45 seconds.

## SKILLS
- **Frontend:** TypeScript, React, Next.js, Tailwind CSS, HTML/CSS, Accessibility
- **Testing & Design:** Playwright, Figma Design Tokens, Vite, Git`,
    latexSource: `\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.6in]{geometry}
\\usepackage{enumitem}
\\pagestyle{empty}
\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{SANA DESHMUKH}} \\\\
  \\small Goa, IN $\\cdot$ sana.d@campus.edu $\\cdot$ github.com/sanadeshmukh
\\end{center}
\\section*{Shipped Products}
\\textbf{StudyOrbit: Peer Notes} (TypeScript, React, PostgreSQL)
\\begin{itemize}[leftmargin=*,nosep]
  \\item Built instant search across 46 courses in 38ms with accessible KaTeX reader mode.
\\end{itemize}
\\section*{Skills}
TypeScript, React, Next.js, Tailwind CSS, Playwright, Figma
\\end{document}`,
  },
  {
    id: 'template-03',
    name: 'Resume Template 3',
    targetAudience: 'ATS-Friendly · PDF',
    columns: 'Ready-to-use PDF resume template format for download and customization.',
    atsScoreNote: 'Turns coursework, hackathons, and campus club leadership into crisp action-verb bullets without fluff.',
    sections: [
      {
        heading: 'PRANAV NAIR — B.Tech IT (2027) · CGPA 8.15',
        lines: [
          'Vellore, IN · pranav.nair@campus.edu · github.com/pranavnair',
        ],
      },
      {
        heading: 'TECHNICAL PROJECTS & HACKATHONS',
        lines: [
          'CampusPass: Digital Gate & Parcel Ledger (React, Node.js, SQLite)',
          '• Eliminated manual paper logs using HMAC-signed QR passes verifiable in 1.8s at campus gates.',
          'Campus Coding Club — Technical Coordinator (2024 – Present)',
          '• Mentored 90+ first-year students in Git workflows and introductory DSA problem solving.',
        ],
      },
      {
        heading: 'SKILLS & ACHIEVEMENTS',
        lines: [
          'Skills: C++, Python, JavaScript, React, SQL, Git · Achievements: Finalist, Smart Campus Hack 2025',
        ],
      },
    ],
    markdownSource: `# PRANAV NAIR
Vellore, IN | pranav.nair@campus.edu | github.com/pranavnair

## EDUCATION
**B.Tech Information Technology** — CGPA: 8.15 / 10.0 (2023 – 2027)

## PROJECTS
**CampusPass: Digital Gate & Parcel Log** | React, TypeScript, Node.js, SQLite
- Replaced paper gate registers with HMAC-signed QR passes scanning in 1.8 seconds.
- Implemented role-based views for students, wardens, and security desks.

## CAMPUS LEADERSHIP
**Technical Coordinator — Campus Coding Club** (2024 – Present)
- Organized weekly Git and DSA study jams for 90+ first-year students.

## SKILLS
- **Languages:** C++, Python, JavaScript, TypeScript, SQL
- **Tools:** React, Node.js, Git, Linux`,
    latexSource: `\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.6in]{geometry}
\\usepackage{enumitem}
\\pagestyle{empty}
\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{PRANAV NAIR}} \\\\
  \\small Vellore, IN $\\cdot$ pranav.nair@campus.edu $\\cdot$ github.com/pranavnair
\\end{center}
\\section*{Projects}
\\textbf{CampusPass: Digital Gate \\& Parcel Log} (React, Node.js, SQLite)
\\begin{itemize}[leftmargin=*,nosep]
  \\item Replaced paper hostel registers with HMAC-signed QR passes scanning in 1.8s.
\\end{itemize}
\\section*{Leadership}
Technical Coordinator, Campus Coding Club -- Mentored 90+ freshers in Git \\& DSA.
\\end{document}`,
  },
  {
    id: 'template-02',
    name: 'Resume Template 2',
    targetAudience: 'ATS-Friendly · PDF',
    columns: 'Ready-to-use PDF resume template format for download and customization.',
    atsScoreNote: 'Structured single-column format tuned for data analysts, QA engineers, and fresher campus drives.',
    sections: [
      {
        heading: 'MEERA IYER — B.Tech CSE (2026) · CGPA 8.48',
        lines: [
          'Chennai, IN · meera.iyer@campus.edu · github.com/meeraiyer · linkedin.com/in/meeraiyer',
        ],
      },
      {
        heading: 'DATA & SYSTEMS PROJECTS',
        lines: [
          'QueryLens: SQL Explain Studio (TypeScript, React, PostgreSQL)',
          '• Built interactive execution plan tree viewer parsing 40+ Postgres node types in <8ms.',
          'Retention Cohort & Experiment Tracker (SQL, Python, Power BI)',
          '• Automated weekly cohort retention queries over 120k synthetic checkout events.',
        ],
      },
      {
        heading: 'CORE SKILLS & CERTIFICATIONS',
        lines: [
          'Languages & BI: SQL, Python, TypeScript, Excel, Power BI, PostgreSQL, Git',
        ],
      },
    ],
    markdownSource: `# MEERA IYER
Chennai, IN | meera.iyer@campus.edu | github.com/meeraiyer

## EDUCATION
**B.Tech Computer Science & Engineering** — CGPA: 8.48 / 10.0 (2022 – 2026)

## DATA & SYSTEMS PROJECTS
**QueryLens: SQL Explain Studio** | TypeScript, React, PostgreSQL
- Built interactive execution plan tree viewer parsing 40+ Postgres node types in <8ms.

**Retention Cohort & Experiment Tracker** | SQL, Python, Power BI
- Automated weekly cohort retention queries across 120k checkout events.

## CORE SKILLS
- SQL, Python, TypeScript, Power BI, Advanced Excel, PostgreSQL, Git`,
    latexSource: `\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.6in]{geometry}
\\usepackage{enumitem}
\\pagestyle{empty}
\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{MEERA IYER}} \\\\
  \\small Chennai, IN $\\cdot$ meera.iyer@campus.edu $\\cdot$ github.com/meeraiyer
\\end{center}
\\section*{Projects}
\\textbf{QueryLens: SQL Explain Studio} (TypeScript, React, PostgreSQL)
\\begin{itemize}[leftmargin=*,nosep]
  \\item Built interactive execution plan tree viewer parsing 40+ Postgres node types in <8ms.
\\end{itemize}
\\section*{Skills}
SQL, Python, TypeScript, Power BI, Advanced Excel, PostgreSQL, Git
\\end{document}`,
  },
];

export const INTERVIEW_TRACKS: InterviewTrack[] = [
  {
    id: 'dsa',
    label: 'DSA & Problem Solving',
    description: 'Explain brute-force first, optimize bottlenecks, and test boundary cases aloud.',
    questions: [
      {
        id: 'dsa-1',
        prompt: 'Design an in-memory Rate Limiter supporting 100 requests per minute per user ID.',
        companyTag: 'Kinetix Cloud · Backend Round',
        timeMinutes: 12,
        keySignals: [
          'Compare Fixed Window vs Sliding Window Log vs Token Bucket trade-offs',
          'Address concurrency / mutex safety and stale key eviction memory',
          'Walk through exact boundary case at window rollover',
        ],
        sampleOutline:
          'Start with a per-user sliding window timestamp deque for exact accuracy, analyze O(requests) memory, then propose Token Bucket (2 fields: tokens, lastRefillTs) for O(1) space per user.',
      },
      {
        id: 'dsa-2',
        prompt: 'Given an array of meeting intervals, find the minimum conference rooms required.',
        companyTag: 'NexaPay · Online Assessment',
        timeMinutes: 10,
        keySignals: [
          'Explain why sorting by start time + min-heap of end times beats nested scanning',
          'Check back-to-back equality edge case (end == nextStart)',
          'State O(N log N) time and O(N) space clearly',
        ],
        sampleOutline:
          'Sort intervals by start time, push end times onto a min-heap, pop whenever heap.top() <= current.start, and track max heap size.',
      },
      {
        id: 'dsa-3',
        prompt: 'Detect if a course prerequisite graph has a cycle and output a valid study order.',
        companyTag: 'Veridian Labs · Technical Screen',
        timeMinutes: 12,
        keySignals: [
          'Recognize Directed Graph Cycle Detection + Topological Sort',
          'Use Kahn’s BFS in-degree queue cleanly and check processedCount == totalCourses',
        ],
        sampleOutline:
          'Build adjacency list + indegree array, enqueue 0-indegree nodes, decrement neighbors on pop; if result length < N, a dependency cycle exists.',
      },
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend Architecture',
    description: 'Focus on state boundaries, race conditions, accessibility, and browser rendering.',
    questions: [
      {
        id: 'fe-1',
        prompt: 'How do you prevent stale search results when building an instant typeahead input?',
        companyTag: 'FinStack Systems · UI Round',
        timeMinutes: 8,
        keySignals: [
          'Debounce input changes (250–300ms) to cut unnecessary network churn',
          'Use AbortController inside useEffect cleanup so out-of-order responses never overwrite newer queries',
          'Handle loading, empty-query, and error fallback states gracefully',
        ],
        sampleOutline:
          'Combine a 250ms debounce with AbortController per fetch request, ignoring AbortError in catch blocks while keeping keyboard ArrowUp/ArrowDown focus management.',
      },
      {
        id: 'fe-2',
        prompt: 'A React table with 2,500 rows lags on every checkbox click. How do you diagnose and fix it?',
        companyTag: 'Prism HealthTech · Live Review',
        timeMinutes: 10,
        keySignals: [
          'Profile with React DevTools Profiler to identify full-table re-renders',
          'Separate selection Set lookup, memoize row components, or virtualize visible rows',
        ],
        sampleOutline:
          'Use React Profiler first to verify commit cost, move inline object/callback references out of hot paths, and introduce window virtualization if DOM node count exceeds viewport budget.',
      },
    ],
  },
  {
    id: 'backend',
    label: 'Backend & Databases',
    description: 'Reason about data integrity, indexes, retries, and latency budgets.',
    questions: [
      {
        id: 'be-1',
        prompt: 'Two roommates tap "Settle Bill" at the exact same millisecond. How do you prevent double payment?',
        companyTag: 'Kinetix Cloud · Systems Round',
        timeMinutes: 10,
        keySignals: [
          'Client-generated Idempotency-Key stored with a unique constraint in PostgreSQL',
          'Wrap balance check + ledger debit inside an atomic database transaction',
          'Return the cached settlement response safely on retry',
        ],
        sampleOutline:
          'Require an Idempotency-Key header backed by a unique DB index; execute balance update atomically inside a transaction (`WHERE settled = false`) so concurrent requests cannot double-apply.',
      },
      {
        id: 'be-2',
        prompt: 'When does adding a B-Tree index actually hurt write performance, and how do you verify?',
        companyTag: 'NexaPay · Database Deep Dive',
        timeMinutes: 8,
        keySignals: [
          'Every INSERT/UPDATE/DELETE must maintain extra index pages and WAL logs',
          'Low-cardinality columns (booleans) rarely benefit unless paired in partial/composite indexes',
          'Use EXPLAIN (ANALYZE, BUFFERS) to compare planner choices',
        ],
        sampleOutline:
          'Explain index write amplification, composite column ordering (equality predicates before range predicates), and checking pg_stat_user_indexes for unused indexes.',
      },
    ],
  },
  {
    id: 'behavioral',
    label: 'Behavioral (STAR)',
    description: 'Structure concise 90-second stories: Situation, Task, Action, Measurable Result.',
    questions: [
      {
        id: 'bh-1',
        prompt: 'Tell me about a technical bug or project failure you uncovered close to a deadline.',
        companyTag: 'All Campus & Startup Rounds',
        timeMinutes: 5,
        keySignals: [
          'Own the mistake directly without blaming teammates',
          'Describe the concrete root-cause isolation step you took',
          'Close with the safeguard or test you added afterward',
        ],
        sampleOutline:
          'Situation: Demo crashed 3 hrs before hackathon judging under concurrent uploads. Action: Isolated unclosed DB connections via logs, pooled connections, added graceful fallback. Result: Demo ran cleanly and ranked Top 5.',
      },
      {
        id: 'bh-2',
        prompt: 'Describe a time you disagreed with a teammate on an engineering or design choice.',
        companyTag: 'Hiring Manager Round',
        timeMinutes: 5,
        keySignals: [
          'Show empathy for the teammate’s constraint (timeline vs perfection)',
          'Use evidence or a quick prototype rather than opinion to align',
        ],
        sampleOutline:
          'Frame the trade-off objectively (e.g., NoSQL flexibility vs SQL consistency for split bills), sketch both schemas in 20 minutes, and align on data integrity.',
      },
    ],
  },
];

export const ABOUT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How are jobs and internships verified for 2025–2027 batches?',
    answer:
      'Every listing includes explicit batch eligibility, work mode, compensation band, and hiring source check. We exclude unverified unpaid marketing gigs, MLM traps, and vague "stipend based on performance" postings.',
  },
  {
    id: 'faq-2',
    question: 'How does the ATS Resume Analyzer calculate my readiness?',
    answer:
      'It runs transparent client-side checks mirroring real applicant tracking parsers: contact & section structure, measurable action-verb density, role-specific keyword coverage, and formatting pitfalls like multi-column tables.',
  },
  {
    id: 'faq-3',
    question: 'Can I submit my own college project to the Student Projects showcase?',
    answer:
      'Yes. Open the Projects page and click "Submit Project" to add your build along with its problem statement, tech stack, and metrics. Your submission saves immediately to your local workspace catalog.',
  },
  {
    id: 'faq-4',
    question: 'Are the College Survival Kit calculators aligned with Indian university scales?',
    answer:
      'Yes. The Marks & Percentage converter supports standard x9.5 multipliers as well as common 10-point university rules, and the In-Hand Salary Estimator reflects standard PF deductions and current New Tax Regime slabs.',
  },
  {
    id: 'faq-5',
    question: 'Do placement cells or student clubs need an account to use templates and tools?',
    answer:
      'No signup barrier is required to browse projects, copy ATS LaTeX/Markdown templates, or run any calculator. Saved jobs, applied statuses, and submitted projects persist cleanly in your browser.',
  },
];
