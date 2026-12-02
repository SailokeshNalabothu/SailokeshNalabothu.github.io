export interface SocialLink {
  name: string;
  url: string;
  handle: string;
  icon: 'github' | 'linkedin' | 'leetcode' | 'mail' | 'resume';
}

export interface ThreatNode {
  id: string;
  label: string;
  zone: 'surface' | 'control' | 'data';
  attackSurface: string;
  mitigation: string;
  implementation: string;
}

export interface ArchitectureLayer {
  step: string;
  component: string;
  detail: string;
}

export interface ProjectCaseStudy {
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  timeline: string;
  role: string;
  oneLineProblem: string;
  stack: string[];
  outcomeBadge: string;
  repoUrl: string;
  liveUrl?: string;
  demoVideo?: {
    webm?: string;
    mp4?: string;
    poster: string;
    alt: string;
  };
  ogImage: string;
  problem: string;
  constraints: string[];
  architecture: ArchitectureLayer[];
  threatModel: ThreatNode[];
  results: string[];
}

export interface CapabilityGroup {
  id: string;
  title: string;
  summary: string;
  technologies: string[];
  tiedProjects: { name: string; slug: string }[];
}

export interface EducationEntry {
  institution: string;
  credential: string;
  location: string;
  period: string;
  grade: string;
}

export const portfolioData = {
  site: {
    domain: 'https://SailokeshNalabothu.github.io',
    title: 'Sai Lokesh Nalabothu — Secure Web & Full-Stack Engineering',
    description:
      'Sai Lokesh Nalabothu builds web apps that are secure by default. Computer Science (Cyber Security) undergrad shipping React, Node.js, Docker, and AI systems.',
    ogImage: '/og-default.png',
  },

  personal: {
    name: 'Sai Lokesh Nalabothu',
    shortName: 'Sai Lokesh',
    monogram: 'SL',
    location: 'Guntur, Andhra Pradesh, India',
    studyLocation: 'Chennai, India',
    email: 'sailokeshnalabothu@gmail.com',
    phone: '+91-9908520174',
    resumePath: '/Sai_Lokesh_Nalabothu_Resume.pdf',
    resumeFileName: 'Sai_Lokesh_Nalabothu_Resume.pdf',
  },

  hero: {
    availability: 'Open · 2026–27 internships & new-grad',
    headlineLine1: 'I build web apps',
    headlineAccent: 'secure',
    headlineLine2: 'by default.',
    supporting:
      'Sai Lokesh Nalabothu — CS Cyber Security undergrad building full-stack APIs and AI tools.',
    proof: 'AuthX: 31 Jest & Supertest security suites automated via CI/CD.',
    primaryCta: { label: 'View work', href: '#work' },
    secondaryCta: { label: 'Email me', href: 'mailto:sailokeshnalabothu@gmail.com' },
  },

  about: {
    heading: 'Security is architecture, not a post-launch patch.',
    paragraphs: [
      'I’m Sai Lokesh, a Computer Science student specializing in Cyber Security at Saveetha School of Engineering in Chennai, originally from Guntur.',
      'I enjoy understanding how software works from end to end and making sure web applications are simple, fast, and safe to use. Whether I am designing a clean interface or writing backend logic, I care about clear, dependable code.',
      'Over time, I have gained hands-on experience working with JavaScript, Python, Java, SQL, React, Node.js, databases like MongoDB and PostgreSQL, as well as Docker, AWS, and modern AI tools.',
      'Right now, I am looking for software engineering and security internships or entry-level roles where I can contribute to real products, learn from experienced engineers, and keep growing every day.',
    ],
    portrait: {
      avif360: '/images/sai-cutout-360.avif',
      avif240: '/images/sai-cutout-240.avif',
      webp360: '/images/sai-cutout-360.webp',
      webp240: '/images/sai-cutout-240.webp',
      pngFallback: '/images/sai-cutout.png',
      width: 360,
      height: 480,
      alt: 'Transparent cutout portrait of Sai Lokesh Nalabothu, Computer Science Cyber Security engineering student',
    },
  },

  projects: [
    {
      slug: 'authx',
      index: '01',
      name: 'AuthX',
      subtitle: 'Enterprise Authentication & Session Security Platform',
      timeline: 'Jan 2026 – Mar 2026',
      role: 'Full-Stack & Security Engineer',
      oneLineProblem:
        'Stateless web APIs struggle to enforce instant session revocation, MFA, and granular access control across multiple user devices.',
      stack: [
        'React.js',
        'Node.js',
        'Express.js',
        'MongoDB',
        'JWT',
        'OAuth 2.0',
        'TOTP',
        'Docker',
        'GitHub Actions',
        'Jest',
        'Supertest',
      ],
      outcomeBadge: '31 automated Jest & Supertest suites',
      repoUrl: 'https://github.com/SailokeshNalabothu/AuthX',
      liveUrl: undefined,
      demoVideo: undefined,
      ogImage: '/og-authx.png',
      problem:
        'Many web applications bolt authentication onto existing endpoints using long-lived bearer tokens. Without active session state, stolen tokens remain valid until expiration, password-only logins fall to credential stuffing, and multi-device access cannot be audited or revoked cleanly.',
      constraints: [
        'Enforce instant per-device session revocation without degrading normal API throughput.',
        'Support both federated Google OAuth 2.0 login and local Time-Based One-Time Password (TOTP) 2FA.',
        'Validate every security boundary automatically in CI before code merges.',
      ],
      architecture: [
        {
          step: '01',
          component: 'React.js Client',
          detail: 'Handles OAuth 2.0 consent, TOTP enrollment QR codes, and active device management.',
        },
        {
          step: '02',
          component: 'Rate Limiter & Express Gateway',
          detail: 'Enforces IP/endpoint throttling on auth routes and validates signed JWT headers.',
        },
        {
          step: '03',
          component: 'Auth & RBAC Core',
          detail: 'Issues rotating token pairs, checks TOTP windows, and enforces role-based route policies.',
        },
        {
          step: '04',
          component: 'MongoDB + Docker CI',
          detail: 'Tracks device sessions for instant revocation; 31 Jest/Supertest suites run in Docker Compose.',
        },
      ],
      threatModel: [
        {
          id: 'brute-force',
          label: 'Brute Force / Credential Stuffing',
          zone: 'surface',
          attackSurface: 'Public /login and /totp endpoints exposed to automated request floods.',
          mitigation: 'Endpoint-scoped API rate limiting drops abusive bursts before password/TOTP hashing.',
          implementation: 'Express rate-limiting middleware + strict HTTP 429 handling tested in Supertest.',
        },
        {
          id: 'token-theft',
          label: 'Stolen Token Replay',
          zone: 'control',
          attackSurface: 'Intercepted session tokens reused from an unrecognized device or after user logout.',
          mitigation: 'Short-lived JWTs paired with refresh rotation and instant server-side session revocation.',
          implementation: 'Multi-device session registry in MongoDB checked on refresh and revocation actions.',
        },
        {
          id: 'account-takeover',
          label: 'Single-Factor Compromise',
          zone: 'control',
          attackSurface: 'Leaked user passwords granting immediate access to privileged account actions.',
          mitigation: 'Time-Based One-Time Password (TOTP) 2FA and federated Google OAuth 2.0 checks.',
          implementation: 'TOTP secret enrollment + Google OAuth 2.0 identity assertions.',
        },
        {
          id: 'priv-esc',
          label: 'Privilege Escalation',
          zone: 'data',
          attackSurface: 'Standard users invoking administrative or cross-tenant API routes.',
          mitigation: 'Role-Based Access Control (RBAC) guards validated against signed token claims.',
          implementation: 'Composable Express RBAC middleware tested across negative access cases.',
        },
      ],
      results: [
        '31 backend test suites automated with Jest and Supertest covering auth flows, RBAC, and edge failures.',
        'Automated CI/CD pipeline via GitHub Actions and Docker Compose validating every backend build.',
      ],
    },
    {
      slug: 'devprep-ai',
      index: '02',
      name: 'DevPrep AI',
      subtitle: 'AI-Powered Technical Interview Platform',
      timeline: 'Mar 2025 – Jul 2025',
      role: 'Backend & Real-Time Systems Developer',
      oneLineProblem:
        'Static coding drills miss real-time technical probing, while naive server-side code evaluation risks arbitrary code execution.',
      stack: [
        'React.js',
        'Node.js',
        'Express.js',
        'MongoDB',
        'Redis',
        'Socket.IO',
        'Docker',
        'Gemini API',
        'Judge0',
      ],
      outcomeBadge: 'Gemini voice + Judge0 sandboxed execution',
      repoUrl: 'https://github.com/SailokeshNalabothu/devprep-ai',
      liveUrl: undefined,
      demoVideo: undefined,
      ogImage: '/og-devprep-ai.png',
      problem:
        'Candidates preparing for technical interviews struggle to practice interactive voice follow-ups alongside live coding. At the same time, compiling and executing arbitrary candidate code directly on the application host introduces severe remote code execution and denial-of-service risks.',
      constraints: [
        'Keep bidirectional voice and interview state synchronized over low-latency WebSockets.',
        'Isolate untrusted user code completely from the primary Node.js backend and database network.',
        'Maintain reproducible multi-service startup across development and container deployments.',
      ],
      architecture: [
        {
          step: '01',
          component: 'React.js + Socket.IO Client',
          detail: 'Streams interview voice turns, displays prompts, and submits candidate source code.',
        },
        {
          step: '02',
          component: 'Node.js / Express + Socket.IO',
          detail: 'Orchestrates low-latency WebSocket rooms, prompt routing, and evaluation pipelines.',
        },
        {
          step: '03',
          component: 'Google Gemini API + Redis',
          detail: 'Generates conversational questions and feedback while Redis caches active session context.',
        },
        {
          step: '04',
          component: 'Judge0 API + MongoDB + Docker',
          detail: 'Executes untrusted code inside isolated Judge0 sandboxes; persists transcripts in MongoDB.',
        },
      ],
      threatModel: [
        {
          id: 'rce',
          label: 'Untrusted Code Execution',
          zone: 'surface',
          attackSurface: 'Candidate-submitted code containing filesystem, network, or process syscalls.',
          mitigation: 'Zero host execution: all submissions route to isolated Judge0 execution sandboxes.',
          implementation: 'Dedicated Judge0 API integration with constrained language runtimes.',
        },
        {
          id: 'dos-loop',
          label: 'Infinite Loops / Fork Bombs',
          zone: 'control',
          attackSurface: 'Malicious or buggy submissions attempting CPU or memory exhaustion.',
          mitigation: 'Strict sandbox execution timeouts and resource limits enforced per submission.',
          implementation: 'Judge0 timeout policies + containerized Docker service boundaries.',
        },
        {
          id: 'latency-state',
          label: 'WebSocket State Desync',
          zone: 'data',
          attackSurface: 'High-frequency interview turns overloading primary database reads.',
          mitigation: 'Active interview context cached in Redis while final transcripts persist to MongoDB.',
          implementation: 'Redis in-memory cache + scoped Socket.IO room events.',
        },
        {
          id: 'env-drift',
          label: 'Environment Drift',
          zone: 'control',
          attackSurface: 'Inconsistent dependencies or misconfigured ports between local and cloud hosts.',
          mitigation: 'All backend services containerized via Docker for deterministic builds.',
          implementation: 'Containerized service definitions isolating Node, Redis, and MongoDB.',
        },
      ],
      results: [
        'Delivered real-time voice mock interviews and automated feedback powered by the Google Gemini API.',
        'Combined Socket.IO, Redis caching, MongoDB persistence, and sandboxed Judge0 execution inside Docker.',
      ],
    },
    {
      slug: 'orvix',
      index: '03',
      name: 'Orvix',
      subtitle: 'AI Control Plane, Security Firewall & FinOps Billing Engine',
      timeline: '2026',
      role: 'Distributed Systems & Security Engineer',
      oneLineProblem:
        'Multi-tenant LLM gateways struggle to enforce sub-millisecond quotas, prompt-injection defense, semantic caching, and drift-free financial accounting simultaneously.',
      stack: [
        'Java 21',
        'Spring Boot 3.3',
        'PostgreSQL',
        'pgvector',
        'Redis',
        'Kafka',
        'Resilience4j',
        'Docker',
        'Kubernetes',
        'OpenTelemetry',
      ],
      outcomeBadge: '1,880/1,880 k6 checks · <1ms Lua · F1 1.0000 (370 samples)',
      repoUrl: 'https://github.com/SailokeshNalabothu/Orvix',
      liveUrl: undefined,
      demoVideo: undefined,
      ogImage: '/og-orvix.png',
      problem:
        'Client applications calling upstream LLMs (Google Gemini, OpenAI, Anthropic) face prompt-injection and PII leakage risks, floating-point billing drift, duplicate charges during HTTP or Kafka retries, and cascading failures when providers throttle or drop traffic.',
      constraints: [
        'Evaluate per-tenant RPM and TPM token buckets atomically in under 1 ms via Redis Lua.',
        'Enforce Fail-Closed security on the Guardrail firewall (HTTP 503) and Fail-Open on Semantic Cache (HTTP 200 bypass).',
        'Guarantee zero financial drift and zero lost events across broker crashes, DB partitions, and retries.',
      ],
      architecture: [
        {
          step: '01',
          component: 'API Gateway (:8080)',
          detail: 'Java 21 virtual threads, SHA-256 Redis key auth, atomic Lua rate limiting (<1 ms), and Resilience4j failover (<200 ms).',
        },
        {
          step: '02',
          component: 'Guardrail Firewall (:8081)',
          detail: 'Unicode NFKC/Base64/Hex de-obfuscation, PII & secret scrubbing, and prompt-injection blocking (<15 ms).',
        },
        {
          step: '03',
          component: 'Semantic Cache & Router (:8082)',
          detail: '768-dim pgvector HNSW search (<=0.06 distance), contextual/temporal guard, and adaptive complexity routing.',
        },
        {
          step: '04',
          component: 'FinOps Billing (:8083) & Kafka',
          detail: 'Integer micro-dollar double-entry ledger, WAL spillway, transactional outbox, and 4-tier reconciliation.',
        },
      ],
      threatModel: [
        {
          id: 'prompt-injection',
          label: 'Obfuscated Prompt Injection',
          zone: 'surface',
          attackSurface: 'Direct overrides, DAN/STAN jailbreaks, delimiter hijacking (</system>, [INST]), Cyrillic homoglyphs, and Base64/Hex payloads.',
          mitigation: 'Multi-stage NFKC de-obfuscation and adversarial classifier (<15 ms) rejecting threats with RFC 7807 HTTP 400 and 0 tokens billed.',
          implementation: 'Guardrail Service (:8081) benchmarked on 370 samples: 100% recall, 0.00% FPR, F1=1.0000.',
        },
        {
          id: 'pii-leakage',
          label: 'PII & Secret Exfiltration',
          zone: 'control',
          attackSurface: 'User prompts containing emails, JWTs, API keys, US SSNs, Indian Aadhaar numbers, or Luhn credit card numbers.',
          mitigation: 'Pre-dispatch PII redaction scrubs sensitive values before upstream LLM calls and writes tamper-proof audit records.',
          implementation: 'guardrail_db.security_audit_logs + SHA-256 hashed API keys (auth:apikey:{sha256}).',
        },
        {
          id: 'cache-poison',
          label: 'Cross-Tenant & Temporal Cache Hits',
          zone: 'data',
          attackSurface: 'Semantic vector similarity returning another tenant’s reply, polarity inversions ("enable" vs "disable"), or outdated facts.',
          mitigation: 'Strict tenant_id + model namespace isolation paired with a post-vector contextual and temporal disambiguator.',
          implementation: 'pgvector HNSW index (similarity >= 0.94) resolving paraphrases in <20 ms with 0 tokens.',
        },
        {
          id: 'billing-storm',
          label: 'Retry Storms & Ledger Drift',
          zone: 'data',
          attackSurface: 'IEEE-754 float rounding drift, duplicate Kafka events, Kafka/Redis outages, or double-refund retries.',
          mitigation: '64-bit micro-dollars, Transactional Outbox, L1 Redis + L2 WAL idempotency, and Fail-Closed Redis partition checks.',
          implementation: 'SUM(DEBIT) == SUM(CREDIT) (2,745,516,727 µ$, 2,346 rows, Δ=0) across 19/19 balanced tenants.',
        },
      ],
      results: [
        '1,880 / 1,880 k6 checks passed (0.00% error rate) at 76.37 sustained RPS (100+ peak); Redis Lua limiter p50=0.399 ms, p99=0.539 ms.',
        'Security classifier reached 1.0000 F1 across 370 samples (100% recall, 0.00% clean & hard-negative FPR).',
        'Adaptive routing cut median latency by 48.5% (173.8 ms to 89.5 ms) and model cost by 45.2% with 100% quality retention; 84.46% cache hit rate.',
        'Double-entry ledger confirmed balanced (Δ=0 across 2,346 rows, 19/19 tenants) with Resilience4j failover in p95=145.68 ms.',
      ],
    },
  ] as ProjectCaseStudy[],

  capabilities: [
    {
      id: 'auth-sessions',
      title: 'Auth and sessions',
      summary:
        'JWT access/refresh rotation, Google OAuth 2.0 federation, TOTP two-factor authentication, role-based access control, multi-device tracking, and instant session revocation.',
      technologies: ['JWT', 'OAuth 2.0', 'TOTP 2FA', 'RBAC', 'Rate Limiting'],
      tiedProjects: [
        { name: 'AuthX', slug: 'authx' },
        { name: 'Orvix', slug: 'orvix' },
      ],
    },
    {
      id: 'apis-data',
      title: 'APIs and data',
      summary:
        'RESTful backends with Node.js and Express.js, low-latency bidirectional Socket.IO channels, Redis in-memory caching, MongoDB document stores, and PostgreSQL / SQL schema design.',
      technologies: ['Node.js', 'Express.js', 'Socket.IO', 'MongoDB', 'PostgreSQL', 'Redis', 'Python'],
      tiedProjects: [
        { name: 'AuthX', slug: 'authx' },
        { name: 'DevPrep AI', slug: 'devprep-ai' },
        { name: 'Orvix', slug: 'orvix' },
      ],
    },
    {
      id: 'infra-deployment',
      title: 'Infra and deployment',
      summary:
        'Containerized multi-service environments with Docker and Docker Compose, Linux tooling, AWS cloud familiarity, and automated GitHub Actions CI pipelines running 31 Jest & Supertest suites.',
      technologies: ['Docker', 'GitHub Actions', 'AWS', 'Linux', 'Jest', 'Supertest', 'Postman'],
      tiedProjects: [
        { name: 'AuthX', slug: 'authx' },
        { name: 'DevPrep AI', slug: 'devprep-ai' },
        { name: 'Orvix', slug: 'orvix' },
      ],
    },
    {
      id: 'ai-integration',
      title: 'AI integration',
      summary:
        'Real-time voice interactions, structured prompt pipelines, and automated candidate evaluation powered by the Google Gemini API alongside sandboxed Judge0 code execution.',
      technologies: ['Google Gemini API', 'Judge0', 'React.js', 'JavaScript'],
      tiedProjects: [
        { name: 'DevPrep AI', slug: 'devprep-ai' },
        { name: 'Orvix', slug: 'orvix' },
      ],
    },
  ] as CapabilityGroup[],

  education: [
    {
      institution: 'Saveetha School of Engineering',
      credential: 'B.Tech CSE (Cyber Security)',
      location: 'Chennai, India',
      period: 'Aug 2023 – Jun 2027',
      grade: 'CGPA 8.33/10',
    },
    {
      institution: 'Sri Chaitanya Junior College',
      credential: 'Intermediate (APBIE)',
      location: 'Guntur, Andhra Pradesh',
      period: '2021',
      grade: '88.7%',
    },
    {
      institution: 'Loyola Public School',
      credential: 'ICSE (Class X)',
      location: 'Guntur, Andhra Pradesh',
      period: '2021',
      grade: '73.93%',
    },
  ] as EducationEntry[],

  socials: [
    {
      name: 'GitHub',
      url: 'https://github.com/SailokeshNalabothu',
      handle: 'SailokeshNalabothu',
      icon: 'github',
    },
    {
      name: 'LinkedIn',
      url: 'https://linkedin.com/in/sailokeshnalabothu',
      handle: 'in/sailokeshnalabothu',
      icon: 'linkedin',
    },
    {
      name: 'LeetCode',
      url: 'https://leetcode.com/u/sailokeshnalabothu',
      handle: 'u/sailokeshnalabothu',
      icon: 'leetcode',
    },
    {
      name: 'Email',
      url: 'mailto:sailokeshnalabothu@gmail.com',
      handle: 'sailokeshnalabothu@gmail.com',
      icon: 'mail',
    },
    {
      name: 'Resume',
      url: '/Sai_Lokesh_Nalabothu_Resume.pdf',
      handle: 'PDF',
      icon: 'resume',
    },
  ] as SocialLink[],
};
