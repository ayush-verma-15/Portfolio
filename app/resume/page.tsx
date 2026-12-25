import type { Metadata } from "next";
import Link from "next/link";
import { ownerProfile, projects, resumeFacts } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Resume — Ayush Verma",
  description: "ATS-friendly resume for Ayush Verma, Computer Science and Engineering student at GLA University.",
  robots: { index: true, follow: true },
};

export default function ResumePage() {
  const newsly = projects.find((project) => project.id === "newsly");
  const rail = projects.find((project) => project.id === "railpulse");
  return <main className="resume-route">
    <nav className="resume-route-actions" aria-label="Resume actions">
      <Link href="/">← AyushOS desktop</Link>
      <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/resume.pdf`} download>Download PDF</a>
    </nav>
    <article className="resume-sheet">
      <header className="resume-header">
        <h1>{ownerProfile.name}</h1>
        <p className="resume-headline">{ownerProfile.headline}</p>
        <p className="resume-contact"><a href={`mailto:${ownerProfile.contact.email}`}>{ownerProfile.contact.email}</a><span>·</span><a href={ownerProfile.contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><span>·</span><a href={ownerProfile.contact.github} target="_blank" rel="noopener noreferrer">GitHub</a><span>·</span><a href={ownerProfile.contact.leetcode} target="_blank" rel="noopener noreferrer">LeetCode</a></p>
      </header>
      <section><h2>SUMMARY</h2><p>{resumeFacts.summary}</p></section>
      <section><h2>EDUCATION</h2><div className="resume-row"><strong>{ownerProfile.education.school}, Mathura</strong><span>{ownerProfile.education.start}–{ownerProfile.education.expectedGraduation}</span></div><p>{ownerProfile.education.degree}</p></section>
      <section><h2>TECHNICAL SKILLS</h2><p><strong>Languages:</strong> JavaScript, TypeScript, Python, Java, SQL</p><p><strong>Frontend:</strong> React, Next.js, Tailwind CSS</p><p><strong>Backend:</strong> Node.js, Express, REST APIs</p><p><strong>Data and tools:</strong> MongoDB, PostgreSQL, Git, GitHub, VS Code, Vercel</p><p><strong>Learning interests:</strong> Machine learning, deep learning, NLP, speech interfaces, generative AI</p></section>
      <section><h2>PROJECTS</h2>
        {newsly && <div className="resume-project"><div className="resume-row"><strong>Newsly — Collaborative news application</strong><span>React · Express · MongoDB</span></div><p>{newsly.problem} Repository review found a React/Vite client, Express news and auth routes, a NewsAPI server integration, JWT-based authentication, and MongoDB saved articles. Individual contribution has not been confirmed.</p><p className="resume-links"><a href={newsly.repo} target="_blank" rel="noopener noreferrer">Source repository</a>{newsly.demoVerified && newsly.demo && <a href={newsly.demo} target="_blank" rel="noopener noreferrer">Live demo</a>}</p></div>}
        {rail && <div className="resume-project"><div className="resume-row"><strong>RailPulseAI / RailGaadi — Railway information interface</strong><span>Next.js · TypeScript · Prisma · MongoDB</span></div><p>{rail.problem} The inspected code includes train lookup with a local fallback and threshold-based delay risk scoring. It does not establish trained-ML predictions or continuously live telemetry. Specific personal feature ownership has not been confirmed.</p><p className="resume-links"><a href={rail.repo} target="_blank" rel="noopener noreferrer">Source repository</a>{rail.demoVerified && rail.demo && <a href={rail.demo} target="_blank" rel="noopener noreferrer">Live demo</a>}</p></div>}
      </section>
      <section><h2>TRAINING</h2><div className="resume-row"><strong>Job-oriented value-added course — Python, Machine Learning, and Deep Learning</strong><span>Jun–Aug 2025</span></div><p>{ownerProfile.education.school}, Mathura. Completed structured training, as listed in the supplied resume.</p></section>
      <footer className="resume-footer">Portfolio details and project evidence: <Link href="/portfolio">View portfolio</Link></footer>
    </article>
  </main>;
}
