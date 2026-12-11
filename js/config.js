/* Single configuration object: all content + visual settings live here. */
window.PORTFOLIO_CONFIG = {
  site: {
    name: "Avinash Rajput",
    studio: "AVI · AI KITCHEN",
    role: "AI Engineer",
    tagline: "Agentic LLM systems, RAG pipelines and production GPU deployments.",
    location: "Mumbai, India",
    language: "en",
    audience: "Recruiters and hiring teams",
    goal: "Get hired",
    description:
      "Portfolio of Avinash Rajput, AI Engineer: agentic LLM systems, RAG, multimodal workflows and vLLM deployments. Explore a small 3D noodle-bar kiosk where each object opens a part of the portfolio.",
    subdomain: "avinash-rajput"
  },
  visual: {
    palette: { bg: "#07060d", cyan: "#19e6ff", magenta: "#ff3dbb", warm: "#ffb35a", paper: "#e9fbff" },
    sign: { line1: "AVINASH RAJPUT", line2: "AI ENGINEER" },
    camera: { azimuth: 0.5, elevation: 0.3, azimuthRange: 0.55, polarRange: 0.22, zoomIn: 0.72, zoomOut: 1.12 },
    mobile: { maxPixelRatio: 1.5, desktopMaxPixelRatio: 2, shadowMap: 512, desktopShadowMap: 1024, steamPerBowl: 5, desktopSteamPerBowl: 9 },
    loadTimeoutMs: 9000
  },
  contact: {
    email: "avinashr2105@gmail.com",
    booking: null,
    note: "Open to AI / LLM engineering roles. Email is the fastest way to reach me."
  },
  socials: [
    { label: "GitHub", url: "https://github.com/avir2105" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/avinashsinghrajput21052003" },
    { label: "Hugging Face", url: "https://huggingface.co/avi2135" }
  ],
  resume: "assets/Avinash_Rajput_Resume.pdf",
  about: {
    summary:
      "AI Engineer with strong foundations in mathematics, statistics and systems-level AI engineering. I build agentic LLM systems, RAG pipelines, multimodal workflows and scalable deployments with Python, PyTorch, LangChain/LangGraph, FastAPI and vLLM, and fine-tune LLMs with LoRA/QLoRA. I also do client requirement gathering, solution design and hardware cost estimation.",
    experience: [
      {
        org: "Datasmith.ai", role: "Associate AI Engineer", when: "Jan 2025 – Present", where: "Pune, then Mumbai",
        points: [
          "MHADA-Sathi: production, on-premise, multilingual (Marathi + English) agentic chatbot for the Maharashtra housing authority, publicly accessible at mhada.gov.in/en.",
          "GPU infrastructure planning for 13 enterprise AI use cases and 300+ concurrent users, including LLM/VLM token analysis; secured approval for a 4×A100 80GB cluster.",
          "Lease data extraction from 6000+ large PDFs with legacy handwritten scripts, with source linking back to paragraph and page.",
          "Case-law and petition management system for a state Legal Department (structured extraction + full-text search); automated finance reconciliation workflow."
        ]
      },
      {
        org: "Utrecht IT Consulting", role: "Associate Consultant Intern (AI Workflows)", when: "Oct 2024 – Jan 2025", where: "Remote, Utrecht NL",
        points: [
          "Support-email automation on Kissflow / Workato / Make.com: auto-translation, sentiment analysis and Llama 3 draft replies.",
          "Reported 60–70% reduction in average email response time."
        ]
      },
      {
        org: "Clairvoyant (an EXL company)", role: "Generative AI Intern", when: "Feb 2024 – Apr 2024", where: "Remote, Pune",
        points: ["Benchmarked open-source LLMs (Stable Vicuna, Llama 2, StarCoder) for capability, quality and production readiness."]
      }
    ],
    education: [{ org: "International Institute of Information Technology, Pune", role: "B.E. Computer Engineering", when: "2021 – 2025", where: "CGPA 9.17" }],
    skills: [
      { group: "LLM systems", items: ["LangChain / LangGraph", "vLLM", "RAG (hybrid dense + sparse)", "Multi-agent orchestration", "LoRA / QLoRA / PEFT", "Quantization", "Redis", "Celery"] },
      { group: "Languages", items: ["Python", "C", "C++", "Java", "JavaScript (beginner)", "TypeScript (beginner)"] },
      { group: "Platforms", items: ["Docker", "FastAPI", "Hugging Face", "Azure DevOps", "Linux", "Git", "Kubernetes (beginner)", "CUDA (beginner)"] },
      { group: "ML / DL", items: ["PyTorch", "TensorFlow", "Keras", "scikit-learn", "Transformers", "CNN / RNN / LSTM", "YOLO", "NLP"] }
    ],
    papers: ["Attention Is All You Need (implemented)"]
  },
  projects: [
    {
      id: "mhada-sathi", title: "MHADA-Sathi", kind: "Client work · Datasmith.ai",
      role: "Associate AI Engineer: architecture, deployment, infrastructure planning",
      summary: "Agentic, multilingual (Marathi + English) citizen-help chatbot for the Maharashtra Housing and Area Development Authority, running on-premise behind mhada.gov.in/en. Source code and media are private to the client, so there is no clip here.",
      results: ["8-tool agentic pipeline: hybrid dense+sparse RAG plus structured database tools", "Sub-4 s end-to-end latency over 3000+ government web pages", "Chat (Qwen3-14B-AWQ), vision (Qwen2-VL-7B), STT (Whisper Large-v3) and TTS (Indic-Parler-TTS) served via vLLM to 100+ concurrent users", "Celery async processing across modules for horizontal scalability"],
      tags: ["vLLM", "LangGraph", "RAG", "Celery", "CUDA", "FastAPI"],
      links: [{ label: "Live site (mhada.gov.in/en)", url: "https://mhada.gov.in/en" }],
      video: null, poster: null
    },
    {
      id: "avi-ai", title: "avi.ai", kind: "Personal project · open source",
      role: "Sole developer",
      summary: "A self-hosted, Claude-style agent assistant. One explicit agent loop (no framework) calls tools, loads skill files (pptx, docx, xlsx, flowchart, motion, ui) and runs generated code in a Docker sandbox. Models are configured in YAML (OpenAI-compatible servers, Gemini, OpenRouter).",
      results: ["FastAPI + SQLite backend, React/Vite frontend, live agent trace viewer", "Optional offline 1080p HD video export in Docker", "CI gate that blocks GPL/AGPL dependencies and CDN use", "The clip is a real recording of the app; no model keys were configured, so it shows the UI only"],
      tags: ["FastAPI", "React", "Docker", "Agents", "Skills"],
      links: [], private: true,
      video: "media/avi.mp4", poster: "media/avi.jpg"
    },
    {
      id: "avigpt", title: "AVIGPT", kind: "Personal project · open source",
      role: "Sole developer: data, training, serving, evals",
      summary: "A personal Q&A model about me: QLoRA fine-tune of Llama-2-7B-chat, 4-bit serving on a free Colab T4, TF-IDF RAG, a refusal filter and versioned evaluation runs. Failures are kept in the repo on purpose.",
      results: ["Token F1 0.407 → 0.526 and contains-gold 0.188 → 0.625 on 80 questions when RAG is added (v002 → v004)", "Red-team pass rate 0.16 → 0.96 after the serve + filter redeploy (25 prompts)", "Training loss 0.2878; peak serve VRAM about 4 GB (from the repo reports and resume)"],
      tags: ["Llama 2", "QLoRA", "RAG", "FastAPI", "Colab T4"],
      links: [{ label: "GitHub repo", url: "https://github.com/avir2105/avigpt" }, { label: "Model on Hugging Face", url: "https://huggingface.co/avi2135/avigpt2" }],
      video: "media/avigpt.mp4", poster: "media/avigpt.jpg"
    },
    {
      id: "ocr", title: "Scan → Digital Document", kind: "Personal project · PoC",
      role: "Sole developer",
      summary: "Turns any scanned PDF or image (printed, handwritten, tables, forms; English/Hindi/Marathi) into one master JSON, a searchable PDF, a DOCX and a viewer that links every line back to its box on the scan. PaddleOCR and Tesseract run locally; a Qwen VLM reads only the hard handwriting crops.",
      results: ["9-stage pipeline with per-line ids and polygons for click-to-source linking", "Tried on a real 24-page scanned lease: about 70 s/page on CPU", "Honest status in the repo: VLM/LLM endpoints and Devanagari pages were not tested in the dev sandbox"],
      tags: ["PaddleOCR", "Tesseract", "OpenCV", "VLM", "python-docx"],
      links: [], private: true,
      video: "media/ocr.mp4", poster: "media/ocr.jpg"
    },
    {
      id: "outfitbuddy", title: "OutfitBuddy", kind: "Personal project · open source",
      role: "Sole developer",
      summary: "A live video and voice fashion assistant. The browser streams camera frames and microphone audio to Gemini 2.0 Flash over a WebSocket and plays back the voice reply with a transcript, like a stylist on a video call.",
      results: ["Working end-to-end app (the screenshot and architecture diagram in the clip are from the repo)", "Custom AudioWorklet for PCM capture, plus a Gemini transcription step for the chat panel", "Needs your own Gemini API key to run"],
      tags: ["Next.js 15", "React 19", "TypeScript", "Gemini 2.0", "WebSocket", "Web Audio"],
      links: [{ label: "GitHub repo", url: "https://github.com/avir2105/OutfitBuddy" }],
      video: "media/outfit.mp4", poster: "media/outfit.jpg"
    },
    {
      id: "spect", title: "Spect", kind: "Personal project · in progress",
      role: "Sole developer",
      summary: "Speculative / assisted decoding benchmark: a Qwen2.5-0.5B draft model proposes tokens and a 4-bit Qwen2.5-3B target verifies them, compared against plain greedy decoding on a fixed prompt suite, with honest tokens/sec metrics.",
      results: ["Week 1 scaffold, YAML configs and fixed prompt suite are in the repo", "Benchmark results are NOT published yet, so no speedup is claimed; the target bar is 1.3× aggregate tok/s, or a documented reason why not"],
      tags: ["PyTorch", "Transformers", "bitsandbytes", "Qwen2.5"],
      links: [{ label: "GitHub repo", url: "https://github.com/avir2105/Spect" }],
      video: "media/spect.mp4", poster: "media/spect.jpg"
    }
  ],
  credits: [
    "Design, code and 3D scene built with Claude Code; all geometry and textures are procedural (no external models or images).",
    "3D rendering: Three.js (MIT licence).",
    "Layout idea inspired by the interactive 3D noodle-shop portfolio at jesse-zhou.com. Only the general idea was borrowed; no assets, identity or code.",
    "Project clips are screen recordings of the repos' own UIs plus caption cards built from each repo's README and reports."
  ]
};
