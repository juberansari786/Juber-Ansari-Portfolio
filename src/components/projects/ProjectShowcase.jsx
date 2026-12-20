import { ArrowDownRight } from "lucide-react";
import { projects } from "@/data/projects";
import { prepareProjects } from "./prepareProjects";
import ProjectBrowser from "./ProjectBrowser";
import styles from "./Projects.module.css";

export default function ProjectShowcase() {
  const published = prepareProjects(projects);
  if (!published.length) return null;

  return (
    <section id="work" className="section" aria-labelledby="work-heading">
      <div className="wrap">
        <div className={styles.heading} data-reveal>
          <h2 className="display" id="work-heading">Selected work</h2>
          {published.some((project) => project.featured) && (
            <a className={styles.jump} href="#project-explorer">
              Explore all projects <ArrowDownRight size={20} aria-hidden="true" />
            </a>
          )}
        </div>
        <ProjectBrowser projects={published} />
      </div>
    </section>
  );
}
