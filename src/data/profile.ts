/**
 * Single source of truth for the whole site and the "Ask Rahul" assistant.
 * Every fact here comes from Rahul's resume. Do not add metrics, roles or links that
 * have not been verified. This file has no imports so the serverless function can use it.
 * Never add a phone number: everything in this file is shipped to the browser.
 */

export type Evidence = 'Used in projects' | 'Certified' | 'Trained' | 'Working knowledge';
export type Domain = 'Generative AI' | 'Machine Learning' | 'NLP' | 'Backend & Cloud';

export const profile = {
  name: 'Rahul Garikipati',
  initials: 'RG',
  headline: 'AI/ML & Generative AI Developer',
  heroHeading: ['Building Intelligent Systems.', 'Transforming Data into Intelligence.'],
  intro:
    'Computer Science and Engineering student passionate about building intelligent AI systems, autonomous agents, machine learning pipelines and scalable cloud-native applications.',
  typing: ['AI/ML', 'Generative AI', 'Multi-Agent Systems', 'Backend Development'],
  email: 'raahu235@gmail.com',
  github: 'https://github.com/GarikipatiRahul',
  linkedin: 'https://www.linkedin.com/in/rahul-garikipati',
  resume: '/Rahul-Garikipati-Resume.pdf',
  photo: { src: '/images/rahul-600.webp', small: '/images/rahul-400.webp', fallback: '/images/rahul-600.jpg' },
  /** Set to true to show the academic scores in the education timeline. */
  showScores: false,
  about: [
    'I am a Computer Science and Engineering student at Lovely Professional University, focused on artificial intelligence that does useful work: systems that retrieve the right evidence, reason over it and say where an answer came from.',
    'My projects span Retrieval-Augmented Generation and autonomous multi-agent systems, time-series predictive analytics, and NLP-based conversational support, each taken beyond a notebook into APIs, containers and deployment.',
  ],
};

export const focusAreas = [
  { title: 'AI & Machine Learning', text: 'Training and comparing models with PyTorch, Scikit-learn and XGBoost.' },
  { title: 'Retrieval-Augmented Generation', text: 'Hybrid retrieval, reranking and grounded answers with citations.' },
  { title: 'Multi-Agent Systems', text: 'Stateful agent orchestration with LangGraph.' },
  { title: 'Natural Language Processing', text: 'Transformer-based intent classification and context-aware dialogue.' },
  { title: 'Predictive Analytics', text: 'Anomaly detection and failure prediction on sensor time series.' },
  { title: 'Backend APIs', text: 'REST services with FastAPI for batch and real-time inference.' },
  { title: 'Cloud & Deployment', text: 'Docker, AWS EC2, CI/CD and Oracle Cloud Generative AI.' },
];

export interface FlowNode {
  id: string;
  label: string;
  summary: string;
  detail: string;
  chips: string[];
}

export interface Project {
  slug: string;
  title: string;
  short: string;
  date: string;
  domains: Domain[];
  tagline: string;
  tech: string[];
  highlights: string[];
  problem: string;
  solution: string;
  workflow: FlowNode[];
  /** Alternative paths through the workflow, shown as a toggle above the diagram. */
  paths?: { label: string; note: string }[];
  layers: { name: string; purpose: string; details: string[] }[];
  implementation: { title: string; text: string }[];
  applications: string[];
  disclaimer?: string;
  /** Add only genuine URLs. Buttons stay hidden while these are empty. */
  repoUrl: string;
  demoUrl: string;
}

export const projects: Project[] = [
  {
    slug: 'enterprise-rag-assistant',
    title: 'Autonomous Multi-Agent Enterprise RAG Assistant',
    short: 'Enterprise RAG Assistant',
    date: 'Oct 2026',
    domains: ['Generative AI', 'Backend & Cloud'],
    tagline: 'A stateful multi-agent system that answers complex multi-document questions with grounded citations.',
    tech: ['Python', 'LangGraph', 'OCI GenAI', 'LLMs', 'FAISS', 'FastAPI', 'Docker', 'AWS'],
    highlights: [
      'Stateful multi-agent architecture',
      'Hybrid retrieval using dense embeddings and BM25',
      'Semantic document chunking',
      'Cross-encoder reranking',
      'Grounded responses with citations',
      'Hallucination guardrails',
      'AWS EC2 deployment and CI/CD',
      'Token usage logging',
    ],
    problem:
      'Questions that span several documents are hard to answer reliably. Plain keyword search misses meaning, plain vector search can miss exact terms, and a language model without evidence may state things the sources never said.',
    solution:
      'A LangGraph-orchestrated RAG system that combines dense and BM25 retrieval, reranks the candidates with a cross-encoder, generates an answer from that evidence with citations, and runs automated hallucination guardrails before replying.',
    workflow: [
      { id: 'query', label: 'User Query', summary: 'A question arrives at the API.', detail: 'The FastAPI service accepts the question and starts a stateful run, so later steps can read what earlier steps produced.', chips: ['FastAPI'] },
      { id: 'agents', label: 'Agent Orchestration', summary: 'LangGraph coordinates the agents.', detail: 'A stateful graph routes the question through the agents involved and carries shared state between them.', chips: ['LangGraph', 'State'] },
      { id: 'retrieval', label: 'Hybrid Retrieval', summary: 'Dense and keyword search together.', detail: 'Dense vector search finds passages with similar meaning, while BM25 catches exact terms such as names and codes. The documents are split by semantic chunking beforehand.', chips: ['FAISS', 'BM25', 'Semantic chunks'] },
      { id: 'rerank', label: 'Reranking', summary: 'A cross-encoder reorders candidates.', detail: 'The cross-encoder reads the question and each passage together and keeps the most relevant evidence.', chips: ['Cross-encoder'] },
      { id: 'generate', label: 'LLM Generation', summary: 'The model writes from evidence.', detail: 'An LLM served through OCI Generative AI composes the answer from the reranked passages. Token usage is logged.', chips: ['OCI GenAI', 'Token logs'] },
      { id: 'guard', label: 'Guardrails', summary: 'The draft is checked.', detail: 'Automated hallucination guardrails check the answer against the retrieved evidence before it is released.', chips: ['Faithfulness'] },
      { id: 'answer', label: 'Grounded Response', summary: 'Answer plus citations.', detail: 'The user receives the answer with citations pointing back to the supporting documents.', chips: ['Citations'] },
    ],
    layers: [
      { name: 'Interface layer', purpose: 'Accepts questions and returns cited answers.', details: ['FastAPI inference service', 'REST request and response contract'] },
      { name: 'Orchestration layer', purpose: 'Controls which agent acts and what state it sees.', details: ['Stateful multi-agent graph built with LangGraph', 'Shared state across the steps of a run'] },
      { name: 'Retrieval layer', purpose: 'Finds the evidence.', details: ['Semantic document chunking', 'Dense embeddings stored in FAISS', 'BM25 keyword retrieval', 'Cross-encoder reranking'] },
      { name: 'Generation and safety layer', purpose: 'Writes and verifies the answer.', details: ['LLM generation with OCI Generative AI', 'Citations tied to retrieved passages', 'Automated hallucination guardrails'] },
      { name: 'Deployment and operations layer', purpose: 'Ships and observes the service.', details: ['Docker containers', 'AWS EC2 hosting', 'CI/CD pipelines', 'Token-usage logging'] },
    ],
    implementation: [
      { title: 'Agent graph', text: 'Designed a stateful multi-agent workflow in LangGraph.' },
      { title: 'Retrieval quality', text: 'Implemented semantic chunking, hybrid dense and BM25 search, and cross-encoder reranking.' },
      { title: 'Trust', text: 'Added grounded citations and automated hallucination guardrails.' },
      { title: 'Delivery', text: 'Containerized the FastAPI service with Docker and deployed it on AWS EC2 with CI/CD and token-usage logging.' },
    ],
    applications: ['Internal knowledge-base assistants', 'Policy and compliance document Q&A', 'Technical documentation support', 'Research across large document sets'],
    repoUrl: '',
    demoUrl: '',
  },
  {
    slug: 'predictive-maintenance',
    title: 'End-to-End Predictive Maintenance & Anomaly Detection Pipeline',
    short: 'Predictive Maintenance Pipeline',
    date: 'Jun 2026',
    domains: ['Machine Learning', 'Backend & Cloud'],
    tagline: 'Time-series anomaly detection and failure prediction on high-frequency sensor logs.',
    tech: ['Python', 'Scikit-learn', 'XGBoost', 'PyTorch', 'MLflow', 'Docker', 'MySQL'],
    highlights: [
      'Time-series sensor data processing',
      'Feature engineering',
      'Anomaly detection',
      'Isolation Forest, XGBoost and LSTM comparison',
      'Experiment tracking',
      'Model drift monitoring',
      'Real-time and batch prediction APIs',
    ],
    problem:
      'Equipment failures are rare compared with normal readings, so the data is heavily imbalanced. A useful system has to spot trouble early without flooding maintenance teams with false alarms.',
    solution:
      'A pipeline that turns raw sensor logs into features, compares Isolation Forest, XGBoost and LSTM models, tracks every experiment in MLflow, and serves predictions through batch and real-time REST endpoints with drift metrics stored in MySQL.',
    workflow: [
      { id: 'sensor', label: 'Sensor Data', summary: 'High-frequency logs arrive.', detail: 'Time-stamped sensor logs from monitored equipment are the input to the pipeline.', chips: ['Time series'] },
      { id: 'prep', label: 'Preprocessing', summary: 'Logs are prepared.', detail: 'Readings are cleaned and ordered in time so that models see a consistent sequence.', chips: ['Python'] },
      { id: 'features', label: 'Feature Engineering', summary: 'Signals become features.', detail: 'Automated feature-engineering pipelines turn raw readings into model inputs.', chips: ['Automated'] },
      { id: 'models', label: 'ML Models', summary: 'Three approaches compared.', detail: 'Isolation Forest flags unusual behaviour, XGBoost predicts failures from engineered features and an LSTM learns patterns across the sequence. Runs are tracked in MLflow.', chips: ['Isolation Forest', 'XGBoost', 'LSTM', 'MLflow'] },
      { id: 'api', label: 'Prediction API', summary: 'Batch and real-time scoring.', detail: 'Dockerized REST endpoints score single events in real time or larger sets in batches.', chips: ['REST', 'Docker'] },
      { id: 'monitor', label: 'Monitoring', summary: 'Predictions and drift are stored.', detail: 'Predictions and drift metrics are written to MySQL so that changes in model behaviour can be reviewed.', chips: ['MySQL', 'Drift'] },
    ],
    paths: [
      { label: 'Real-time', note: 'A single event is scored as it arrives and the result is recorded.' },
      { label: 'Batch', note: 'A collection of historical readings is scored together.' },
    ],
    layers: [
      { name: 'Data layer', purpose: 'Takes in and prepares sensor logs.', details: ['Time-series preprocessing', 'Automated feature engineering'] },
      { name: 'Modelling layer', purpose: 'Detects anomalies and predicts failures.', details: ['Isolation Forest (Scikit-learn)', 'XGBoost classifier', 'LSTM (PyTorch)', 'Comparison on imbalanced failure events'] },
      { name: 'Experiment layer', purpose: 'Keeps model work reproducible.', details: ['MLflow experiment tracking'] },
      { name: 'Serving layer', purpose: 'Delivers predictions.', details: ['Real-time scoring endpoint', 'Batch scoring endpoint', 'Docker containers'] },
      { name: 'Monitoring layer', purpose: 'Watches behaviour over time.', details: ['Predictions stored in MySQL', 'Model drift metrics'] },
    ],
    implementation: [
      { title: 'Pipeline', text: 'Engineered a time-series anomaly detection and failure-prediction pipeline.' },
      { title: 'Model comparison', text: 'Compared Isolation Forest, XGBoost and LSTM models on imbalanced failure events.' },
      { title: 'MLOps', text: 'Built automated feature engineering and MLflow tracking, storing predictions and drift metrics in MySQL.' },
      { title: 'Serving', text: 'Exposed batch and real-time REST endpoints in Docker, aimed at reducing false-positive maintenance alerts.' },
    ],
    applications: ['Manufacturing equipment monitoring', 'Energy and utility assets', 'Fleet maintenance planning', 'IoT anomaly alerting'],
    repoUrl: '',
    demoUrl: '',
  },
  {
    slug: 'mental-health-support-agent',
    title: 'AI Mental Health Triage & Conversational Support Agent',
    short: 'Mental Health Support Agent',
    date: 'Jan 2025 – Present',
    domains: ['NLP', 'Generative AI'],
    tagline: 'A context-aware conversational support prototype with intent classification and crisis-escalation safeguards.',
    tech: ['Python', 'NLP', 'Transformers', 'Guardrails', 'REST APIs'],
    highlights: [
      'Transformer-based intent classification',
      'Context-aware conversational responses',
      'Dynamic mood-tracking memory',
      'Structured prompt routing',
      'Crisis-escalation safeguards',
      'Safety filters',
    ],
    problem:
      'A simple emotional-state simulator cannot follow a conversation. Support-oriented chat needs to keep context and, above all, notice high-risk messages and point people to human help.',
    solution:
      'An upgrade from an NLP emotional-state simulator to a conversational assistant with fine-tuned transformer intent classification, mood-tracking memory, structured prompt routing and safety filters that escalate high-risk inputs to verified helpline resources.',
    workflow: [
      { id: 'input', label: 'User Input', summary: 'A message arrives.', detail: 'The user writes a message, received through a REST API.', chips: ['REST API'] },
      { id: 'intent', label: 'Intent Classification', summary: 'What is the user asking for?', detail: 'A fine-tuned transformer classifies the intent of the message.', chips: ['Transformers'] },
      { id: 'context', label: 'Context Processing', summary: 'Mood and history are considered.', detail: 'Dynamic mood-tracking memory keeps the conversation context so replies are not judged in isolation.', chips: ['Mood memory'] },
      { id: 'safety', label: 'Safety Assessment', summary: 'High-risk inputs are detected.', detail: 'Automated safety filters screen the input in real time for signs of high risk.', chips: ['Guardrails', 'Filters'] },
      { id: 'respond', label: 'Response or Escalation', summary: 'Reply, or direct to help.', detail: 'Structured prompt routing produces a supportive reply. High-risk inputs are escalated instead, surfacing verified helpline resources.', chips: ['Prompt routing', 'Helplines'] },
    ],
    paths: [
      { label: 'Supportive reply', note: 'No high-risk signal: the message is routed to a context-aware supportive response.' },
      { label: 'Crisis escalation', note: 'High-risk signal: normal chat is set aside and verified helpline resources are surfaced.' },
    ],
    layers: [
      { name: 'Interface layer', purpose: 'Carries the conversation.', details: ['REST API'] },
      { name: 'Understanding layer', purpose: 'Interprets each message.', details: ['Fine-tuned transformer intent classification', 'NLP processing'] },
      { name: 'Memory layer', purpose: 'Keeps context across turns.', details: ['Dynamic mood-tracking memory'] },
      { name: 'Safety layer', purpose: 'Takes priority over conversation.', details: ['Real-time high-risk detection', 'Automated safety filters', 'Crisis escalation with verified helpline resources'] },
      { name: 'Response layer', purpose: 'Chooses how to answer.', details: ['Structured prompt routing', 'Context-aware replies'] },
    ],
    implementation: [
      { title: 'Upgrade', text: 'Evolved an NLP emotional-state simulator into a context-aware conversational assistant.' },
      { title: 'Understanding', text: 'Used fine-tuned transformer intent classification with mood-tracking memory.' },
      { title: 'Safety', text: 'Designed structured prompt routing, safety filters and crisis-escalation guardrails.' },
    ],
    applications: ['Student wellbeing check-in prototypes', 'First-line routing to human support', 'Research on safe conversational design'],
    disclaimer:
      'This is a supportive prototype. It is not a medical device and does not diagnose or treat any condition. Anyone in crisis should contact local emergency services or a qualified helpline.',
    repoUrl: '',
    demoUrl: '',
  },
];

export interface Skill {
  name: string;
  evidence: Evidence[];
  note: string;
}

const used = 'Used in projects';
const cert = 'Certified';
const trained = 'Trained';
const working = 'Working knowledge';

export const skillCategories: { title: string; skills: Skill[] }[] = [
  {
    title: 'Programming Languages',
    skills: [
      { name: 'Python', evidence: [used], note: 'The language of all three featured projects.' },
      { name: 'Java', evidence: [cert], note: 'Java Programming certification, January 2024.' },
      { name: 'C++', evidence: [cert, trained], note: 'DSA Using C++ training and certification.' },
      { name: 'C', evidence: [working], note: 'Listed on the resume.' },
      { name: 'SQL', evidence: [working], note: 'Listed on the resume.' },
    ],
  },
  {
    title: 'AI, ML & Generative AI',
    skills: [
      { name: 'PyTorch', evidence: [used], note: 'LSTM modelling in the predictive maintenance pipeline.' },
      { name: 'Scikit-learn', evidence: [used], note: 'Predictive maintenance pipeline.' },
      { name: 'XGBoost', evidence: [used], note: 'Failure prediction in the maintenance pipeline.' },
      { name: 'LangChain', evidence: [working], note: 'Listed on the resume.' },
      { name: 'LangGraph', evidence: [used], note: 'Orchestration for the multi-agent RAG assistant.' },
      { name: 'RAG', evidence: [used], note: 'Core of the enterprise RAG assistant.' },
      { name: 'Hugging Face Transformers', evidence: [used], note: 'Transformer intent classification in the support agent.' },
      { name: 'FAISS', evidence: [used], note: 'Dense retrieval in the RAG assistant.' },
      { name: 'Chroma', evidence: [working], note: 'Listed on the resume as a vector database.' },
      { name: 'MLflow', evidence: [used], note: 'Experiment tracking in the maintenance pipeline.' },
    ],
  },
  {
    title: 'Backend & Development',
    skills: [
      { name: 'FastAPI', evidence: [used], note: 'Inference service for the RAG assistant.' },
      { name: 'Spring Boot', evidence: [working], note: 'Listed on the resume.' },
      { name: 'REST APIs', evidence: [used], note: 'Scoring endpoints and the support agent API.' },
      { name: 'Postman', evidence: [working], note: 'Listed on the resume.' },
      { name: 'HTML', evidence: [working], note: 'Listed on the resume.' },
      { name: 'CSS', evidence: [working], note: 'Listed on the resume.' },
    ],
  },
  {
    title: 'Cloud, DevOps & Databases',
    skills: [
      { name: 'AWS', evidence: [used], note: 'EC2 deployment of the RAG assistant.' },
      { name: 'Oracle Cloud Infrastructure', evidence: [used, cert], note: 'OCI GenAI in the RAG assistant; OCI Generative AI Certified Professional.' },
      { name: 'Docker', evidence: [used], note: 'Containerized RAG and maintenance services.' },
      { name: 'Git', evidence: [working], note: 'Listed on the resume.' },
      { name: 'GitHub', evidence: [working], note: 'Listed on the resume.' },
      { name: 'CI/CD', evidence: [used], note: 'Deployment pipelines for the RAG assistant.' },
      { name: 'MySQL', evidence: [used], note: 'Predictions and drift metrics storage.' },
    ],
  },
];

export const professionalSkills = ['Leadership', 'Problem-solving', 'Communication', 'Project management', 'Adaptability'];

export const domainExplorer = [
  { id: 'genai', title: 'Generative AI & Agents', text: 'Retrieval, orchestration and grounded generation.', skills: ['Python', 'LangGraph', 'LangChain', 'RAG', 'FAISS', 'Chroma', 'Oracle Cloud Infrastructure'], projects: ['enterprise-rag-assistant'] },
  { id: 'ml', title: 'Machine Learning & MLOps', text: 'Models, experiments and monitoring.', skills: ['Python', 'PyTorch', 'Scikit-learn', 'XGBoost', 'MLflow', 'MySQL', 'Docker'], projects: ['predictive-maintenance'] },
  { id: 'nlp', title: 'NLP & Conversational AI', text: 'Understanding language and replying safely.', skills: ['Python', 'Hugging Face Transformers', 'REST APIs'], projects: ['mental-health-support-agent'] },
  { id: 'backend', title: 'Backend Engineering', text: 'APIs that put models to work.', skills: ['Python', 'Java', 'FastAPI', 'Spring Boot', 'REST APIs', 'Postman', 'SQL', 'MySQL'], projects: ['enterprise-rag-assistant', 'predictive-maintenance', 'mental-health-support-agent'] },
  { id: 'cloud', title: 'Cloud & DevOps', text: 'Containers, pipelines and hosting.', skills: ['AWS', 'Oracle Cloud Infrastructure', 'Docker', 'CI/CD', 'Git', 'GitHub'], projects: ['enterprise-rag-assistant', 'predictive-maintenance'] },
];

export const training = {
  title: 'Data Structures and Algorithms Using C++',
  period: 'October 2024 – November 2024',
  topics: [
    { name: 'Data structures', text: 'Arrays, linked lists, stacks, queues, trees, heaps, hash maps and graphs.' },
    { name: 'Searching', text: 'Optimized search algorithms over linear and hierarchical structures.' },
    { name: 'Sorting', text: 'Implementing and comparing sorting algorithms.' },
    { name: 'Recursion', text: 'Breaking problems into smaller instances of themselves.' },
    { name: 'Dynamic programming', text: 'Reusing solutions to overlapping subproblems.' },
    { name: 'Graph traversal', text: 'DFS, BFS and Dijkstra’s shortest-path algorithm.' },
    { name: 'Complexity analysis', text: 'Analysing time and space complexity to build modular, scalable solutions.' },
  ],
};

export const certifications = [
  { title: 'OCI Generative AI Certified Professional', issuer: 'Oracle', date: 'November 2025' },
  { title: 'DSA Using C++', issuer: '', date: 'July 2024' },
  { title: 'Java Programming', issuer: '', date: 'January 2024' },
];

export const education = [
  { school: 'Lovely Professional University', degree: 'B.Tech — Computer Science and Engineering', period: 'August 2022 – Present', place: 'Punjab, India', score: 'CGPA: 5.04' },
  { school: 'Sanskruti Global', degree: 'Intermediate — PCM', period: 'April 2020 – March 2022', place: 'Visakhapatnam, Andhra Pradesh', score: 'Percentage: 84%' },
];
