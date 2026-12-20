import Image from "next/image";
import { useState } from "react";
import styles from "./Projects.module.css";

export default function ProjectCover({ project, sizes }) {
  const [failed, setFailed] = useState(false);
  if (project.coverImage && !failed) {
    return (
      <Image
        fill
        sizes={sizes}
        src={project.coverImage}
        alt={project.coverAlt || project.title}
        quality={85}
        className={styles.cover}
        onError={() => setFailed(true)}
      />
    );
  }

  const initials = project.title.split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return <span className={styles.monogram} aria-hidden="true">{initials}</span>;
}
