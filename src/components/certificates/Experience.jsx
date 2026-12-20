import { certificates } from "@/data/certificates";
import { experience } from "@/data/experience";
import { CertificateButton } from "./CertificateViewer";
import styles from "./Experience.module.css";

export default function Experience() {
  if (!experience.length) return null;

  return (
    <section className="section" id="experience" aria-labelledby="experience-heading">
      <div className="wrap">
        <h2 className="display" id="experience-heading" data-reveal>Internships</h2>
        <ol className={styles.timeline}>
          {experience.map((entry, index) => {
            const certificate = certificates.find((item) => item.id === entry.certificateId);
            return (
              <li key={entry.id} className={styles.entry}>
                {index < experience.length - 1 && (
                  <span className={styles.track} aria-hidden="true">
                    <span data-trace />
                  </span>
                )}
                <div className={styles.date}>
                  <p>{entry.period}</p>
                  {(entry.length || entry.status) && (
                    <p>{[entry.length, entry.status].filter(Boolean).join(" · ")}</p>
                  )}
                </div>
                <article className={styles.role} data-reveal>
                  <h3>{entry.role}</h3>
                  <p className={styles.program}>{entry.program}</p>
                  {entry.partners && <p className={styles.partners}>{entry.partners}</p>}
                  <p className={styles.summary}>{entry.summary}</p>
                  {certificate && (
                    <CertificateButton certificate={certificate} className={styles.view} />
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
