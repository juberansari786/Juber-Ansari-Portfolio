import { useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import ProjectCover from "./ProjectCover";
import styles from "./Projects.module.css";

function ProjectCard({ project, onOpen }) {
  return (
    <article
      className={styles.row}
      data-project={project.slug}
      style={{ "--accent": project.accentColor }}
    >
      <div className={styles.thumbnail}>
        <ProjectCover project={project} sizes="(min-width: 768px) 220px, 80px" />
      </div>
      <div className={styles.name}>
        <h4>
          <button
            type="button"
            onClick={(event) => onOpen(project, event.currentTarget)}
            aria-haspopup="dialog"
            aria-label={"View case study for " + project.title}
          >
            {project.title}
          </button>
        </h4>
        {project.category.length > 0 && <p>{project.category.join(", ")}</p>}
      </div>
      {project.technologies.length > 0 && (
        <p className={styles.rowTech}>{project.technologies.slice(0, 4).join(", ")}</p>
      )}
      <ArrowUpRight size={25} strokeWidth={1.6} className={styles.arrow} aria-hidden="true" />
    </article>
  );
}

export default function ProjectExplorer({ projects, onOpen }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const input = useRef(null);
  const categories = [...new Set(projects.flatMap((project) => project.category))].sort();
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = projects.filter((project) => {
    if (category && !project.category.includes(category)) return false;
    const content = [
      project.title, project.subtitle, project.year, project.shortDescription, project.description,
      ...project.category, ...project.technologies, ...project.features,
    ].join(" ").toLowerCase();
    return words.every((word) => content.includes(word));
  });

  function reset() {
    setQuery("");
    setCategory("");
    input.current?.focus();
  }

  return (
    <section id="project-explorer" className={styles.explorer} aria-labelledby="explorer-heading">
      <div className={styles.controls}>
        <div className={styles.results}>
          <h3 id="explorer-heading">Project explorer</h3>
          <span role="status" aria-atomic="true">
            {results.length}<span className="sr-only">{results.length === 1 ? " matching project" : " matching projects"}</span>
          </span>
        </div>
        <div className={styles.fields}>
          <label className={styles.field}>
            <Search size={18} aria-hidden="true" />
            <input
              ref={input}
              type="search"
              name="project"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search projects…"
              aria-label="Search projects"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {categories.length > 0 && (
            <label className={styles.field}>
              <select
                name="category"
                aria-label="Project category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </label>
          )}
        </div>
      </div>
      {results.length ? (
        results.map((project) => <ProjectCard key={project.id} project={project} onOpen={onOpen} />)
      ) : (
        <div className={styles.empty}>
          <p>No projects match these filters.</p>
          <button type="button" className="btn" onClick={reset}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
