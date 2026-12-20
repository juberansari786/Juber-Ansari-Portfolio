"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, Expand } from "lucide-react";
import { certificates } from "@/data/certificates";
import { adjacentCertificate, CertificateButton, CertificateControls } from "./CertificateViewer";
import styles from "./Certificates.module.css";

function verificationLink(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    // Omit incomplete URLs while an entry is being edited.
  }
  return null;
}

function CertificateDetails({ certificate, selected }) {
  const facts = [
    ["Program", certificate.program],
    ["Duration", certificate.duration],
    ["Completed", certificate.completed],
    ["Issued", certificate.issued],
    ["Tasks", certificate.tasks],
    ["Credential ID", certificate.credentialId],
  ].filter(([, value]) => value);

  return (
    <div className={styles.description} aria-hidden={!selected}>
      <h3>{certificate.title}</h3>
      <p>{certificate.organization}</p>
      {facts.length > 0 && (
        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function Thumbnails({ selected, onSelect }) {
  const thumbnails = useRef(null);
  function handleKey(event) {
    const index = Number(event.target.dataset.index);
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = adjacentCertificate(index, event.key === "ArrowLeft" ? -1 : 1);
    onSelect(next);
    thumbnails.current.children[next].focus({ preventScroll: true });
  }

  return (
    <div className={styles.thumbnails} ref={thumbnails}
      role="group" aria-label="Choose a certificate" onKeyDown={handleKey}>
      {certificates.map((item, index) => (
        <button
          type="button"
          key={item.id}
          data-index={index}
          aria-pressed={index === selected}
          aria-label={`Show ${item.title}`}
          title={item.title}
          onClick={() => onSelect(index)}
        >
          <Image src={item.image} width={item.width} height={item.height}
            alt="" sizes="96px" />
        </button>
      ))}
    </div>
  );
}

export default function Certificates() {
  const [index, setIndex] = useState(0);
  const certificate = certificates[index];
  if (!certificate) return null;
  const verification = verificationLink(certificate.verificationUrl);

  return (
    <section className="section" id="credentials" aria-labelledby="credentials-heading">
      <div className="wrap">
        <div className={styles.heading} data-reveal>
          <h2 className="display" id="credentials-heading">Credentials</h2>
          {certificates.length > 1 && (
            <CertificateControls index={index} onSelect={setIndex}>
              <span className={styles.counter}>
                {String(index + 1).padStart(2, "0")}
                <span> / {String(certificates.length).padStart(2, "0")}</span>
              </span>
            </CertificateControls>
          )}
        </div>
        <div className={styles.gallery} data-reveal>
          <div>
            <CertificateButton certificate={certificate} className={styles.frame} onSelect={setIndex}>
              <Image
                unoptimized
                key={certificate.id}
                src={certificate.image}
                width={certificate.width}
                height={certificate.height}
                alt={`${certificate.title} certificate from ${certificate.organization}`}
              />
              <Expand size={18} aria-hidden="true" />
            </CertificateButton>
            {certificates.length > 1 && <Thumbnails selected={index} onSelect={setIndex} />}
          </div>
          <div className={styles.details}>
            <div className={styles.captions} aria-live="polite" aria-atomic="true">
              {certificates.map((item, position) => (
                <CertificateDetails key={item.id} certificate={item} selected={position === index} />
              ))}
            </div>
            <div className={styles.actions}>
              <CertificateButton certificate={certificate} className="btn primary" onSelect={setIndex} />
              {verification && (
                <a href={verification} className="btn" target="_blank" rel="noopener noreferrer">
                  Verify <ArrowUpRight aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
