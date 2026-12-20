"use client";

import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, Minus, Plus, X } from "lucide-react";
import { certificates } from "@/data/certificates";
import styles from "./CertificateViewer.module.css";

const zoomStep = 0.5;
const maxZoom = 4;

export function adjacentCertificate(index, direction) {
  return (index + direction + certificates.length) % certificates.length;
}

export function CertificateControls({ index, onSelect, children }) {
  const multiple = certificates.length > 1;
  return (
    <div className={styles.controls}>
      {multiple && (
        <button type="button" aria-label="Previous certificate" title="Previous certificate"
          onClick={() => onSelect(adjacentCertificate(index, -1))}>
          <ArrowLeft aria-hidden="true" />
        </button>
      )}
      {children}
      {multiple && (
        <button type="button" aria-label="Next certificate" title="Next certificate"
          onClick={() => onSelect(adjacentCertificate(index, 1))}>
          <ArrowRight aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function CertificateButton({ certificate, className, children, onSelect }) {
  const trigger = useRef(null);
  const [isOpen, setOpen] = useState(false);

  function close(index) {
    onSelect?.(index);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button
        type="button"
        ref={trigger}
        className={className}
        aria-haspopup="dialog"
        aria-label={`${children ? "Enlarge" : "View Certificate"} — ${certificate.title}`}
        onClick={() => setOpen(true)}
      >
        {children ?? <>View Certificate <Expand size={17} aria-hidden="true" /></>}
      </button>
      {isOpen && <CertificateViewer initialCertificate={certificate} onDismiss={close} />}
    </>
  );
}

export default function CertificateViewer({ initialCertificate, onDismiss }) {
  const heading = useId();
  const dialog = useRef(null);
  const viewport = useRef(null);
  const drag = useRef(null);
  const [index, setIndex] = useState(() =>
    certificates.findIndex((item) => item.id === initialCertificate.id)
  );
  const [zoom, setZoom] = useState(1);
  const certificate = certificates[index];

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  // Keep the point being read in view as the document changes size.
  const center = useRef({ x: 0.5, y: 0.5 });
  useLayoutEffect(() => {
    const area = viewport.current;
    area.scrollLeft = area.scrollWidth * center.current.x - area.clientWidth / 2;
    area.scrollTop = area.scrollHeight * center.current.y - area.clientHeight / 2;
  }, [zoom, index]);

  function changeZoom(next) {
    const bounded = Math.max(1, Math.min(maxZoom, next));
    if (bounded === zoom) return;
    drag.current = null;
    const area = viewport.current;
    center.current = {
      x: (area.scrollLeft + area.clientWidth / 2) / area.scrollWidth,
      y: (area.scrollTop + area.clientHeight / 2) / area.scrollHeight,
    };
    setZoom(bounded);
  }

  function select(next) {
    drag.current = null;
    setIndex(next);
    setZoom(1);
    center.current = { x: 0.5, y: 0.5 };
  }

  function handleKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Tab") {
      const buttons = dialog.current.querySelectorAll("button");
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const boundary = event.shiftKey ? first : last;
      if (event.target === boundary) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
      return;
    }
    if (event.key === "+" || event.key === "=") changeZoom(zoom + zoomStep);
    else if (event.key === "-") changeZoom(zoom - zoomStep);
    else if (event.key === "0") changeZoom(1);
    else if (event.target === viewport.current && zoom > 1) return; // Native keyboard panning
    else if (event.key === "ArrowLeft") select(adjacentCertificate(index, -1));
    else if (event.key === "ArrowRight") select(adjacentCertificate(index, 1));
    else return; // Escape is handled by the native dialog.
    event.preventDefault();
  }

  function beginDrag(event) {
    if (!event.isPrimary) {
      drag.current = null; // Leave multi-touch gestures to the browser.
      return;
    }
    const swipe = zoom === 1 && event.pointerType === "touch" && certificates.length > 1;
    const mousePan = zoom > 1 && event.button === 0 && event.pointerType === "mouse";
    if (!swipe && !mousePan) return;
    const area = event.currentTarget;
    area.setPointerCapture(event.pointerId);
    drag.current = {
      swipe, x: event.clientX, y: event.clientY, left: area.scrollLeft, top: area.scrollTop,
    };
  }

  function pan(event) {
    const start = drag.current;
    if (!start || start.swipe) return;
    event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
    event.currentTarget.scrollTop = start.top + start.y - event.clientY;
  }

  function endDrag(event) {
    const start = drag.current;
    drag.current = null;
    if (!start?.swipe) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      select(adjacentCertificate(index, dx < 0 ? 1 : -1));
    }
  }

  return (
    <dialog
      aria-labelledby={heading}
      ref={dialog}
      className={styles.viewer}
      data-lenis-prevent
      onKeyDown={handleKey}
      onClose={(event) => {
        if (!event.currentTarget.open) onDismiss(index);
      }}
    >
      <div className={styles.header}>
        <div aria-live="polite" aria-atomic="true">
          <h3 id={heading}>{certificate.title}</h3>
          <p>
            {[
              certificate.organization,
              certificate.completed || certificate.issued || certificate.duration,
              certificate.credentialId,
            ].filter(Boolean).join(" · ")}
          </p>
        </div>
        <button type="button" aria-label="Close viewer" title="Close viewer (Esc)"
          onClick={() => dialog.current.close()}>
          <X aria-hidden="true" />
        </button>
      </div>
      <div
        ref={viewport}
        className={styles.viewport}
        tabIndex={zoom > 1 ? 0 : -1}
        role="region"
        aria-label={`Certificate ${index + 1} of ${certificates.length}. Use plus and minus to zoom, then arrow keys to pan.`}
        onPointerDown={beginDrag}
        onPointerMove={pan}
        onPointerUp={endDrag}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        <Image
          unoptimized
          key={certificate.id}
          src={certificate.image}
          alt={`${certificate.title}, ${certificate.organization}`}
          width={certificate.width}
          height={certificate.height}
          style={{ "--ratio": certificate.width / certificate.height, "--zoom": zoom }}
          draggable={false}
          loading="eager"
        />
      </div>
      <CertificateControls index={index} onSelect={select}>
        <div className={styles.zoom}>
          <button type="button" aria-label="Zoom out" title="Zoom out (−)" aria-disabled={zoom === 1}
            onClick={() => changeZoom(zoom - zoomStep)}>
            <Minus aria-hidden="true" />
          </button>
          <button type="button" aria-label={`Reset zoom, currently ${zoom * 100}%`} title="Reset zoom (0)" aria-disabled={zoom === 1}
            onClick={() => changeZoom(1)}>
            <span aria-live="polite">{zoom * 100}%</span>
          </button>
          <button type="button" aria-label="Zoom in" title="Zoom in (+)" aria-disabled={zoom === maxZoom}
            onClick={() => changeZoom(zoom + zoomStep)}>
            <Plus aria-hidden="true" />
          </button>
        </div>
      </CertificateControls>
    </dialog>
  );
}
