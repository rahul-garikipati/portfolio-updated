import { Cloud, Database, Network, Repeat, Sigma, Braces, Server } from 'lucide-react';
import {
  siC, siCplusplus, siCss, siDocker, siFastapi, siGit, siGithub, siHtml5, siHuggingface, siLangchain,
  siLanggraph, siMlflow, siMysql, siOpenjdk, siPostman, siPython, siPytorch, siScikitlearn, siSpringboot,
} from 'simple-icons';

const brands: Record<string, { path: string }> = {
  Python: siPython, Java: siOpenjdk, 'C++': siCplusplus, C: siC, PyTorch: siPytorch, 'Scikit-learn': siScikitlearn,
  LangChain: siLangchain, LangGraph: siLanggraph, 'Hugging Face Transformers': siHuggingface, 'Hugging Face': siHuggingface,
  MLflow: siMlflow, FastAPI: siFastapi, 'Spring Boot': siSpringboot, Postman: siPostman, HTML: siHtml5, CSS: siCss,
  Docker: siDocker, Git: siGit, GitHub: siGithub, MySQL: siMysql,
};
const generic: Record<string, typeof Cloud> = {
  AWS: Cloud, 'Oracle Cloud': Cloud, 'Oracle Cloud Infrastructure': Cloud, SQL: Database, FAISS: Database, Chroma: Database,
  RAG: Network, 'CI/CD': Repeat, XGBoost: Sigma, 'REST APIs': Server,
};

export function TechIcon({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) {
  const brand = brands[name];
  if (brand)
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={`flex-none ${className}`} aria-hidden="true">
        <path d={brand.path} />
      </svg>
    );
  const Icon = generic[name] ?? Braces;
  return <Icon size={size} className={`flex-none ${className}`} aria-hidden="true" />;
}

export function GithubIcon({ size = 18 }: { size?: number }) {
  return <TechIcon name="GitHub" size={size} />;
}

export function LinkedinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
