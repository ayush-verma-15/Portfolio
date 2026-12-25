export const ownerProfile = {
  name: "Ayush Verma",
  shortName: "Ayush",
  headline: "Full-Stack Developer & AI/ML Enthusiast",
  intro: "I build full-stack web apps and design backend systems that can grow with them. I’m exploring how machine learning and generative AI can make everyday tasks easier.",
  location: "Mathura, Uttar Pradesh, India",
  timezone: "Asia/Kolkata",
  education: {
    degree: "B.Tech Computer Science and Engineering",
    school: "GLA University, Mathura",
    start: "2023",
    expectedGraduation: "2027",
  },
  targetRoles: [
    "Software Development Engineer",
    "Full-Stack Developer",
    "Backend Developer",
    "Frontend Developer",
    "Associate Software Engineer",
    "AI/ML Intern",
  ],
  contact: {
    email: "ayush.verma2_cs23@gla.ac.in",
    github: "https://github.com/ayush-verma-15",
    linkedin: "https://www.linkedin.com/in/ayush-verma-58990928b/",
    leetcode: "https://leetcode.com/u/ayush_raghav_15/",
  },
} as const;

export type Project = {
  id: "newsly" | "railpulse" | "zora";
  name: string;
  subtitle: string;
  category: "Full stack" | "Data and systems" | "AI exploration";
  stack: string[];
  repo?: string;
  demo?: string;
  demoVerified: boolean;
  role: string;
  problem: string;
  features: string[];
  architecture: string[];
  dataFlow: string[];
  decision: string;
  limitation: string;
  evidence: string;
  tags: string[];
  accent: "cyan" | "violet" | "amber";
};

export const projects: Project[] = [
  {
    id: "newsly",
    name: "Newsly",
    subtitle: "A team-built news browsing app",
    category: "Full stack",
    stack: ["React", "Vite", "Node.js", "Express", "MongoDB", "JWT", "NewsAPI"],
    repo: "https://github.com/AnujShahdeo2204/News_Portal_G7",
    demo: "https://newsly-beta.vercel.app/",
    demoVerified: true,
    role: "Collaborative team project. Ayush's individual contribution is not confirmed yet.",
    problem: "Newsly brings category browsing, keyword search, accounts, and saved articles into one responsive news interface.",
    features: [
      "The Vite frontend requests headline and search results from an Express API.",
      "The API sends NewsAPI requests using a server environment variable.",
      "The backend has register and login routes that issue JWTs after credential checks.",
      "Saved articles are stored in MongoDB and associated with the signed-in user.",
    ],
    architecture: [
      "React and Vite frontend",
      "Express API with separate auth, news, and saved-article routes",
      "NewsAPI for headline and search data",
      "MongoDB with Mongoose models for users and saved articles",
    ],
    dataFlow: [
      "A category or query is sent from the frontend to the Express news route.",
      "The server calls NewsAPI with NEWS_API_KEY and returns filtered article fields.",
      "Auth routes compare a bcrypt password hash and return a signed JWT.",
      "Saved-article routes use the JWT middleware to associate an article with a user.",
    ],
    decision: "NewsAPI credentials stay in the backend environment and the frontend talks to the app API.",
    limitation: "The live demo URL returned an HTTP 200 response during the link check; this does not verify every route, current news freshness, or all production failure states.",
    evidence: "Read-only repository review: frontend/src, backend/routes, backend/controllers, backend/models, and README.md. Individual ownership remains unverified.",
    tags: ["Team project", "REST API", "Authentication"],
    accent: "cyan",
  },
  {
    id: "railpulse",
    name: "RailPulseAI",
    subtitle: "RailGaadi telemetry and route intelligence",
    category: "Data and systems",
    stack: ["Next.js", "React", "TypeScript", "Prisma", "MongoDB", "RailRadar API"],
    repo: "https://github.com/ayush-verma-15/RailGaadi",
    demo: "https://rail-gaadi-cyan.vercel.app/",
    demoVerified: true,
    role: "Repository owner. Specific personal contributions and AI assistance are not confirmed.",
    problem: "The repository combines train lookup, journey telemetry, route views, and delay-risk summaries in a railway information interface.",
    features: [
      "Train lookup can request RailRadar and falls back to a local curated train list.",
      "The telemetry service requests live data and can return generated sample journeys when a request fails.",
      "Delay risk is calculated from explicit thresholds over delay, speed, and upcoming stations.",
      "Prisma is configured with MongoDB; the repository also includes route, map, and analytics screens.",
    ],
    architecture: [
      "Next.js App Router pages and route handlers",
      "RailRadar adapter with a four-second request timeout",
      "Local train data and generated fallback telemetry",
      "Rule-based delay risk service; no trained model is present in the inspected implementation",
    ],
    dataFlow: [
      "A train lookup route calls the RailRadar adapter.",
      "The adapter maps a successful response into the app's result types.",
      "A network failure falls back to locally stored train entries; telemetry may use generated sample data.",
      "The delay service adds hand-written score increments and maps the result to a risk label.",
    ],
    decision: "Short timeouts and local fallbacks keep the interface usable when an external lookup is unavailable.",
    limitation: "The fallback is synthetic and the delay score is rule-based. The inspected code does not establish live data availability, prediction accuracy, or a trained ML model.",
    evidence: "Read-only review: README.md, core/services/DelayPredictorEngine.ts, core/infrastructure/adapters/railRadarAdapter.ts, lib/railradar.ts, hooks/useLiveTelemetry.ts, and prisma/schema.prisma.",
    tags: ["Rule-based scoring", "External API", "Sample fallback"],
    accent: "violet",
  },
  {
    id: "zora",
    name: "ZORA",
    subtitle: "A Python voice assistant project",
    category: "AI exploration",
    stack: ["Python", "Speech interfaces"],
    demoVerified: false,
    role: "Project details and individual contribution are not confirmed yet.",
    problem: "The supplied description is for a voice assistant that is intended to connect spoken input with command handling and spoken output.",
    features: [
      "Speech-to-text, command processing, and text-to-speech are owner-described intended components.",
      "The source code and a demo recording have not been supplied for verification.",
    ],
    architecture: ["Python project; internal modules and provider choices have not been verified."],
    dataFlow: ["The intended flow is speech input, command handling, then spoken output; working behavior is unverified."],
    decision: "The portfolio keeps intended behavior separate from verified implementation details.",
    limitation: "No source code or recording is available, so NLP, ML, deep learning, generative AI, and failure handling claims are withheld.",
    evidence: "Owner-provided project description in the AyushOS intake. Implementation evidence is pending.",
    tags: ["Evidence pending", "Voice interface"],
    accent: "amber",
  },
];

export const skillGroups = [
  {
    name: "Languages",
    items: [
      { name: "Java", evidence: "Object-oriented programming and algorithm practice." },
      { name: "Python", evidence: "Scripts, backend logic and machine learning experiments." },
      { name: "JavaScript", evidence: "Browser interactions and server logic in Newsly." },
      { name: "TypeScript", evidence: "Type-safe components and API responses in RailGaadi and AyushOS." },
    ],
  },
  {
    name: "Frontend",
    items: [
      { name: "HTML5", evidence: "Semantic page structure and accessible forms." },
      { name: "CSS3", evidence: "Responsive layouts and animations for the AyushOS desktop." },
      { name: "React.js", evidence: "Components and hooks for interactive interfaces like Newsly." },
      { name: "Next.js", evidence: "Routing and rendering in RailGaadi and AyushOS." },
      { name: "Tailwind CSS", evidence: "Utility classes for consistent spacing, typography and layouts." },
    ],
  },
  {
    name: "Backend",
    items: [
      { name: "Node.js", evidence: "Server-side JavaScript for services like the Newsly API." },
      { name: "Express.js", evidence: "Routes and middleware for accounts and saved articles in Newsly." },
      { name: "REST APIs", evidence: "Designing endpoints, validating requests and connecting external services." },
    ],
  },
  {
    name: "Databases",
    items: [
      { name: "MongoDB", evidence: "Document storage for accounts and saved articles in Newsly." },
      { name: "MySQL", evidence: "Relational schemas, joins and SQL queries." },
    ],
  },
  {
    name: "AI & ML",
    items: [
      { name: "Machine Learning", evidence: "Exploring how models learn patterns from data in Python." },
      { name: "Generative AI", evidence: "Experimenting with prompts and large language models." },
      { name: "AI App Development", evidence: "Learning to connect web apps to AI services through APIs." },
    ],
  },
  {
    name: "Tools",
    items: [
      { name: "Git", evidence: "Tracking changes and working on features in separate branches." },
      { name: "GitHub", evidence: "Sharing repositories and reviewing changes with teammates." },
      { name: "VS Code", evidence: "My main editor for writing and debugging code." },
      { name: "Postman", evidence: "Testing API requests and inspecting responses." },
    ],
  },
] as const;

export const learningNotes = [
  { title: "React state", text: "State is the data a component uses to render. Updating it asks React to render the component again." },
  { title: "REST request flow", text: "A client sends a method, URL, and data. The server validates the request, performs work, and returns a status plus a response body." },
  { title: "Local storage", text: "localStorage belongs to one browser on one device. It is not a shared database and it is not a safe place for secrets." },
  { title: "Rule-based versus trained models", text: "A rule-based score follows explicit conditions. A trained model learns parameters from data. They should not be described as the same thing." },
];

export const milestones = [
  { year: "2023", title: "Started B.Tech CSE", detail: "GLA University, Mathura" },
  { year: "2025", title: "Python, ML and deep learning training", detail: "GLA University value-added course, June to August" },
  { year: "2027", title: "Expected graduation", detail: "B.Tech Computer Science and Engineering" },
];

export const resumeFacts = {
  title: "Ayush Verma",
  summary: "Computer Science and Engineering student at GLA University, graduating in 2027. Building full-stack projects and learning about applied AI and data-driven systems.",
  skills: [
    "JavaScript", "TypeScript", "Python", "Java", "SQL",
    "React", "Next.js", "Tailwind CSS", "Node.js", "Express", "REST APIs",
    "MongoDB", "PostgreSQL", "Git", "GitHub", "VS Code", "Vercel",
  ],
  training: "Job-oriented value-added course in Python, Machine Learning, and Deep Learning, GLA University, June-August 2025.",
};

export const faqItems = [
  { question: "What does Ayush study?", answer: "Ayush is pursuing a B.Tech in Computer Science and Engineering at GLA University, Mathura, with expected graduation in 2027.", keywords: ["education", "degree", "university", "college"] },
  { question: "What roles is Ayush targeting?", answer: "The intake lists SDE, full-stack, backend, frontend, associate software engineer, and AI/ML intern roles.", keywords: ["job", "role", "career", "sde", "intern"] },
  { question: "What is Newsly?", answer: "Newsly is a collaborative news app. Its repository includes a React/Vite client, Express API, NewsAPI requests, JWT authentication, and MongoDB saved articles. Ayush's individual contribution is not confirmed.", keywords: ["newsly", "news", "team", "react", "jwt"] },
  { question: "Does RailPulseAI use machine learning?", answer: "The inspected DelayPredictorEngine uses explicit score thresholds. I did not find a trained model in the files reviewed, so it is described as rule-based.", keywords: ["railpulse", "railgaadi", "prediction", "ml", "delay"] },
  { question: "What is ZORA?", answer: "ZORA is described as a Python voice assistant. Its source code and demo are not available in this portfolio build, so the implementation details remain unverified.", keywords: ["zora", "voice", "speech", "python"] },
  { question: "How can I contact Ayush?", answer: `Email ${ownerProfile.contact.email}, or use the GitHub, LinkedIn, and LeetCode links in the Contact app.`, keywords: ["contact", "email", "linkedin", "github", "leetcode"] },
  { question: "Does AyushOS use an AI API?", answer: "No. Portfolio search is local keyword matching against approved public content; this build does not send questions to an AI service.", keywords: ["ayushos", "search", "ai", "privacy"] },
];
