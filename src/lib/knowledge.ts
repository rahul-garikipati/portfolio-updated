import {
  certifications, education, professionalSkills, profile, projects, skillCategories, training,
} from '../data/profile.js';

const allSkills = skillCategories.flatMap((c) => c.skills);

/** Plain-text facts handed to the LLM. Contains nothing that is not on the site. */
export function buildContext(): string {
  return [
    `Name: ${profile.name}. ${profile.headline}.`,
    profile.intro,
    ...profile.about,
    `Contact: email ${profile.email}; GitHub ${profile.github}; LinkedIn ${profile.linkedin}. A resume is downloadable from the site.`,
    'Skills (with evidence):',
    ...skillCategories.map((c) => `- ${c.title}: ${c.skills.map((s) => `${s.name} [${s.evidence.join(', ')}]`).join('; ')}`),
    `- Professional skills: ${professionalSkills.join(', ')}`,
    'Projects:',
    ...projects.map((p) =>
      [
        `## ${p.title} (${p.date})`,
        p.tagline,
        `Technologies: ${p.tech.join(', ')}`,
        `Problem: ${p.problem}`,
        `Solution: ${p.solution}`,
        `Highlights: ${p.highlights.join('; ')}`,
        `Workflow: ${p.workflow.map((n) => n.label).join(' -> ')}`,
        p.disclaimer ?? '',
      ].join('\n'),
    ),
    `Training: ${training.title}, ${training.period}. Topics: ${training.topics.map((t) => t.name).join(', ')}.`,
    'Certifications:',
    ...certifications.map((c) => `- ${c.title}${c.issuer ? `, ${c.issuer}` : ''}, ${c.date}`),
    'Education:',
    ...education.map((e) => `- ${e.school}, ${e.degree}, ${e.period}, ${e.place}${profile.showScores ? `, ${e.score}` : ''}`),
    'No employment or internship experience is listed. No performance metrics have been published. No phone number is published.',
  ].join('\n');
}

const projectAnswer = (slug: string) => {
  const p = projects.find((x) => x.slug === slug)!;
  return [
    `${p.title} (${p.date})`,
    p.solution,
    `Workflow: ${p.workflow.map((n) => n.label).join(' → ')}`,
    `Built with: ${p.tech.join(', ')}.`,
    p.disclaimer ?? '',
  ].filter(Boolean).join('\n\n');
};

const skillAliases: Record<string, string[]> = {
  'Oracle Cloud Infrastructure': ['oracle', 'oci'],
  'Hugging Face Transformers': ['hugging face', 'huggingface', 'transformers'],
  'Scikit-learn': ['scikit', 'sklearn'],
  'REST APIs': ['rest api', 'restful'],
  AWS: ['aws', 'amazon web services', 'ec2'],
  'C++': ['c++', 'cpp'],
  C: [' c language', ' in c?', ' know c?', ' c programming'],
  RAG: [],
};

/** Offline answers, used when no API key is configured or the API is unreachable. */
export function localAnswer(question: string): string {
  const q = ` ${question.toLowerCase().replace(/\s+/g, ' ').trim()} `;
  const has = (re: RegExp) => re.test(q);

  if (has(/\b(phone|mobile|call him|whatsapp|(contact|his) number)\b/))
    return `A phone number isn't published here. You can reach Rahul at ${profile.email} or through LinkedIn: ${profile.linkedin}`;
  if (has(/\b(contact|email|e-mail|reach (him|out|rahul)|hire|linkedin|github|connect)\b/))
    return `You can contact Rahul here:\n\nEmail: ${profile.email}\nLinkedIn: ${profile.linkedin}\nGitHub: ${profile.github}`;
  if (has(/\b(resume|cv)\b/)) return 'Use the "Download Resume" button at the top of the page to get Rahul\'s resume.';
  if (has(/\b(experience|intern|internship|work(ed)? at|job|company|employ(?!ee))/))
    return "The portfolio doesn't list any employment or internship experience. It does show three projects and a DSA training course.";
  if (has(/\b(accuracy|metric|latency|f1|performance|results?)\b/))
    return 'No verified performance measurements have been published for these projects, so I can only describe them qualitatively.';
  if (has(/\b(rag|retrieval|multi-?agent|enterprise)\b/)) return projectAnswer('enterprise-rag-assistant');
  if (has(/\b(predictive|maintenance|anomaly|sensor|lstm)\b/)) return projectAnswer('predictive-maintenance');
  if (has(/\b(mental|health|triage|conversational|crisis)\b/)) return projectAnswer('mental-health-support-agent');
  if (has(/\b(cloud|devops|deploy\w*)\b/))
    return 'Cloud and DevOps: AWS (EC2 deployment), Oracle Cloud Infrastructure (OCI GenAI, with a Generative AI Professional certification), Docker and CI/CD, plus Git and GitHub.';
  if (has(/\b(educat\w*|stud\w*|university|college|degree|school|b\.?tech|qualification)/))
    return education.map((e) => `${e.degree}\n${e.school}, ${e.place} (${e.period})${profile.showScores ? `\n${e.score}` : ''}`).join('\n\n');
  if (has(/\b(cgpa|gpa|percentage|marks|score)\b/))
    return 'Academic scores are not displayed on this portfolio.';
  if (has(/\b(certif\w*)/))
    return certifications.map((c) => `${c.title}${c.issuer ? ` (${c.issuer})` : ''}, ${c.date}`).join('\n');
  if (has(/\b(training|dsa|data structures?|algorithms?)\b/))
    return `${training.title} (${training.period}): ${training.topics.map((t) => t.name.toLowerCase()).join(', ')}.`;

  const skill = allSkills.find((s) => {
    const aliases = skillAliases[s.name] ?? [];
    const names = s.name === 'C' || s.name === 'RAG' ? aliases : [s.name.toLowerCase(), ...aliases];
    return names.some((n) => {
      const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9+])`).test(q);
    });
  });
  if (skill) return `Yes, ${skill.name} is on Rahul's profile (${skill.evidence.join(', ').toLowerCase()}). ${skill.note}`;

  if (has(/\b(skills?|technolog\w*|tech stack|stack|languages?|tools?|frameworks?)\b/))
    return skillCategories.map((c) => `${c.title}: ${c.skills.map((s) => s.name).join(', ')}`).join('\n\n');
  if (has(/\b(projects?|built|build|portfolio)\b/))
    return `Rahul has three featured projects:\n\n${projects.map((p) => `• ${p.title}: ${p.tagline}`).join('\n')}`;
  if (has(/\b(who|about|introduce|yourself|rahul)\b/) && has(/\b(who|about|introduce|tell)\b/))
    return `${profile.name} is an ${profile.headline}. ${profile.intro}`;
  if (has(/^ (hi|hello|hey)\b/)) return "Hello! Ask me about Rahul's skills, projects, education, certifications or how to contact him.";

  return "I don't have verified information about that. I can answer questions about Rahul's skills, projects, education, training, certifications and contact details.";
}
