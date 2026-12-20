import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProjectCover from "./ProjectCover";
import styles from "./Projects.module.css";

function Presentation({ project }) {
  const showDevices = project.coverImage && project.mobileImage;
  return (
    <div className={styles.stage}>
      <div className={showDevices ? styles.monitor : styles.poster}>
        <ProjectCover project={project} sizes="(min-width: 1024px) 45vw, 80vw" />
      </div>
      {showDevices && (
        <div className={styles.phone}>
          <Image
            src={project.mobileImage}
            alt={project.mobileAlt || project.title + " on mobile"}
            width={430}
            height={970}
            sizes="(min-width: 1024px) 10vw, 16vw"
            quality={85}
          />
        </div>
      )}
    </div>
  );
}

export default function FeaturedProject({ project, onOpen }) {
  return (
    <article
      data-featured={project.slug}
      data-reveal
      className={styles.feature}
      style={{ "--accent": project.accentColor }}
    >
      <Presentation project={project} />
      <div className={styles.summary}>
        <h3>{project.title}</h3>
        {(Boolean(project.year) || project.technologies.length > 0) && (
          <p className={styles.stack}>
            {[project.year, ...project.technologies.slice(0, 3)].filter(Boolean).join(" / ")}
          </p>
        )}
        {(project.shortDescription || project.description) && (
          <p className={styles.lead}>{project.shortDescription || project.description}</p>
        )}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.read}
            aria-haspopup="dialog"
            aria-label={"View case study for " + project.title}
            onClick={(event) => onOpen(project, event.currentTarget)}
          >
            View case study <ArrowRight size={18} aria-hidden="true" />
          </button>
          {project.liveUrl && (
            <a className={styles.demo} href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              Live demo <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
        </div>
        {project.imageNote && <p className={styles.note}>{project.imageNote}</p>}
      </div>
    </article>
  );
}
