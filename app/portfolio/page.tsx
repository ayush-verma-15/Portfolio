import type { Metadata } from "next";
import Link from "next/link";
import { ownerProfile, projects, skillGroups } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Portfolio overview — Ayush Verma",
  description: "An accessible, crawlable overview of Ayush Verma's education, projects, skills, and contact links.",
};

export default function PortfolioOverviewPage() {
  return <main className="portfolio-overview">
    <header className="portfolio-overview-header">
      <Link className="portfolio-back" href="/">← Open AyushOS desktop</Link>
      <span className="portfolio-overview-kicker">ACCESSIBLE PORTFOLIO VIEW</span>
      <h1>{ownerProfile.name}</h1>
      <p className="portfolio-overview-role">{ownerProfile.headline}</p>
      <p>{ownerProfile.intro}</p>
      <p className="portfolio-overview-education">{ownerProfile.education.degree} · {ownerProfile.education.school} · Expected {ownerProfile.education.expectedGraduation}</p>
      <nav className="portfolio-overview-actions" aria-label="Quick links">
        <a href="#projects">Projects</a>
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/resume.pdf`}>Resume PDF</a>
        <a href={`mailto:${ownerProfile.contact.email}`}>Contact</a>
      </nav>
    </header>
    <section id="projects" className="portfolio-overview-section"><p className="portfolio-overview-kicker">SELECTED WORK</p><h2>Projects</h2><div className="portfolio-project-list">{projects.map((project) => <article key={project.id}><div><h3>{project.name}</h3><p>{project.problem}</p></div><p><strong>Role:</strong> {project.role}</p><p><strong>Stack:</strong> {project.stack.join(" · ")}</p><ul>{project.features.slice(0, 3).map((feature) => <li key={feature}>{feature}</li>)}</ul><div className="portfolio-overview-links">{project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">Source repository ↗</a>}{project.demo && project.demoVerified && <a href={project.demo} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}</div></article>)}</div></section>
    <section className="portfolio-overview-section"><p className="portfolio-overview-kicker">EDUCATION</p><h2>GLA University, Mathura</h2><p>{ownerProfile.education.degree} · {ownerProfile.education.start}–{ownerProfile.education.expectedGraduation}</p><p>Training: Python, Machine Learning, and Deep Learning value-added course, June–August 2025.</p></section>
    <section className="portfolio-overview-section"><p className="portfolio-overview-kicker">SKILLS</p><h2>Tools and learning areas</h2><div className="portfolio-skill-list">{skillGroups.map((group) => <p key={group.name}><strong>{group.name}:</strong> {group.items.map((item) => item.name).join(", ")}</p>)}</div></section>
    <footer className="portfolio-overview-footer"><p>{ownerProfile.contact.email}</p><a href={ownerProfile.contact.github} target="_blank" rel="noopener noreferrer">GitHub</a><a href={ownerProfile.contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={ownerProfile.contact.leetcode} target="_blank" rel="noopener noreferrer">LeetCode</a><p>Phone number intentionally omitted.</p></footer>
  </main>;
}
