import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import ProjectCover from "./ProjectCover";
import styles from "./Projects.module.css";

function ProjectGallery({ project }) {
  const [current, setCurrent] = useState(0);
  const { screenshots } = project;
  const count = screenshots.length;
  const sizes = "(max-width: 960px) 92vw, 880px";

  if (!count) {
    return (
      <div className={styles.art}>
        <ProjectCover project={project} sizes={sizes} />
      </div>
    );
  }

  const { src, alt } = screenshots[current];
  const changeSlide = (direction) => setCurrent((index) => (index + direction + count) % count);

  return (
    <figure className={styles.gallery}>
      <div className={styles.picture}>
        <Image key={src} src={src} alt={alt || project.title + " screenshot " + (current + 1)}
          fill sizes={sizes} quality={90} />
      </div>
      <figcaption>
        <div className={styles.slideControls}>
          {count > 1 && (
            <>
              <button type="button" aria-label="Previous screenshot" onClick={() => changeSlide(-1)}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <span aria-live="polite" aria-atomic="true">
                {current + 1} / {count}
                <span className="sr-only">{alt}</span>
              </span>
              <button type="button" aria-label="Next screenshot" onClick={() => changeSlide(1)}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </>
          )}
          <a href={src} target="_blank" rel="noopener noreferrer"
            aria-label="Open full-size screenshot in a new tab">
            <Expand size={18} aria-hidden="true" />
          </a>
        </div>
        {alt && <p>{alt}</p>}
      </figcaption>
    </figure>
  );
}

function ProjectOverview({ project }) {
  const facts = [
    ["Role", project.role],
    ["Year", project.year],
    ["Status", project.status],
    ["Category", project.category.join(", ")],
    ["Technologies", project.technologies.join(", ")],
  ].filter(([, value]) => value);
  const overview = project.description || project.shortDescription;
  return (
    <>
      <h2 id="project-title" className={styles.title}>{project.title}</h2>
      {project.subtitle && <p className={styles.subtitle}>{project.subtitle}</p>}
      {overview && <p className={styles.overview}>{overview}</p>}
      {(project.liveUrl || project.githubUrl) && (
        <div className={styles.actions}>
          {project.liveUrl && (
            <a className={styles.read} href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              View Live Project <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
          {project.githubUrl && (
            <a className={styles.demo} href={project.githubUrl} target="_blank" rel="noopener noreferrer">
              View Source Code <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
      {project.imageNote && <p className={styles.note}>{project.imageNote}</p>}
      <ProjectGallery project={project} />
      {facts.length > 0 && (
        <dl className={styles.facts}>
          {facts.map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      )}
    </>
  );
}

function ProjectArchitecture({ project }) {
  const tableCount = project.database.reduce((total, row) => total + row.tables.length, 0);
  return (
    <>
      {project.architecture && (
        <section>
          <h3>Architecture</h3>
          <p>{project.architecture}</p>
        </section>
      )}
      {tableCount > 0 && (
        <section>
          <h3>Database</h3>
          <dl className={styles.schema}>
            {project.database.map(({ tables, relationship }) => (
              <div key={tables.join()}>
                <dt>{tables.map((table) => <code key={table}>{table}</code>)}</dt>
                <dd>{relationship}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {project.rules.length > 0 && (
        <section>
          <h3>How recommendations work</h3>
          {project.ruleSummary && <p>{project.ruleSummary}</p>}
          <dl className={styles.rules}>
            {project.rules.map(({ name, explanation }) => (
              <div key={name}><dt>{name}</dt><dd>{explanation}</dd></div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}

export default function ProjectDetails({ project, onClose }) {
  const panel = useRef(null);
  useEffect(() => {
    if (!panel.current.open) panel.current.showModal();
  }, []);

  function cycleFocus(event) {
    if (event.key !== "Tab") return;
    const controls = panel.current.querySelectorAll("button, a[href]");
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  return (
    <dialog
      ref={panel}
      className={styles.dialog}
      style={{ "--accent": project.accentColor }}
      aria-labelledby="project-title"
      onKeyDown={cycleFocus}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) panel.current.close();
      }}
    >
      <div className={styles.bar}>
        <span>Case study</span>
        <button type="button" aria-label="Close case study" onClick={() => panel.current.close()}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.content}>
        <ProjectOverview project={project} />
        {project.problem && <section><h3>The problem</h3><p>{project.problem}</p></section>}
        {project.solution && <section><h3>The solution</h3><p>{project.solution}</p></section>}
        {project.features.length > 0 && (
          <section>
            <h3>Key features</h3>
            <ul className={styles.features}>
              {project.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
          </section>
        )}
        <ProjectArchitecture project={project} />
      </div>
    </dialog>
  );
}
