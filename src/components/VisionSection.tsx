import { useEffect, useRef, useState } from "react";

export function VisionSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      style={{
        maxWidth: 640,
        margin: "0 auto",
        padding: "6rem clamp(1.25rem, 4vw, 3rem)",
        textAlign: "center",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.8s cubic-bezier(0.23, 1, 0.32, 1), transform 0.8s cubic-bezier(0.23, 1, 0.32, 1)",
      }}
    >
      <div style={{
        width: "3rem", height: 1,
        background: "linear-gradient(to right, transparent, var(--text-tertiary), transparent)",
        margin: "0 auto 2rem",
      }} />
      <blockquote style={{
        fontFamily: "var(--font-body)",
        fontSize: "clamp(1.05rem, 2.2vw, 1.35rem)",
        lineHeight: 1.7,
        color: "var(--text)",
        fontStyle: "italic",
        margin: 0,
        letterSpacing: "-0.005em",
      }}>
        Most editors hold the paragraph you're in.
        <span style={{ display: "block", marginTop: "0.6rem", color: "var(--text-secondary)" }}>
          Latent Write holds the rest of the novel — the two-hundred characters,
          the timeline that bends across six months, the image you planted in
          chapter twelve that finally pays off in chapter eighty-nine.
        </span>
      </blockquote>
      <p style={{
        marginTop: "2rem",
        fontFamily: "var(--font-ui)",
        fontSize: "clamp(0.78rem, 1.3vw, 0.88rem)",
        fontWeight: 500,
        color: "var(--text-tertiary)",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }}>
        Eight systems · One surface · Everything connected
      </p>
      <div style={{
        width: "3rem", height: 1,
        background: "linear-gradient(to right, transparent, var(--text-tertiary), transparent)",
        margin: "2rem auto 0",
      }} />
    </section>
  );
}
