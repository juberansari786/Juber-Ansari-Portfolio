"use client";

import { useRef, useState } from "react";
import FeaturedProject from "./FeaturedProject";
import ProjectExplorer from "./ProjectExplorer";
import ProjectDetails from "./ProjectDetails";

export default function ProjectBrowser({ projects }) {
  const opener = useRef(null);
  const [selected, setSelected] = useState(null);

  function openProject(project, button) {
    opener.current = button;
    setSelected(project);
  }

  function closeProject() {
    setSelected(null);
    opener.current?.focus({ preventScroll: true });
  }

  return (
    <>
      {projects.filter((project) => project.featured).map((project) => (
        <FeaturedProject key={project.id} project={project} onOpen={openProject} />
      ))}
      <ProjectExplorer projects={projects} onOpen={openProject} />
      {selected && <ProjectDetails project={selected} onClose={closeProject} />}
    </>
  );
}
