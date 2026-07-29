import { useEffect, useRef, useState } from "react";

interface PressurePoint {
  number: string;
  body: string;
}

const POINTS: PressurePoint[] = [
  {
    number: "1",
    body: "By chapter forty, you can't remember which minor character you named in chapter nine.",
  },
  {
    number: "2",
    body: "The image you planted as foreshadowing in chapter twelve is supposed to pay off in chapter eighty-nine. You hope you'll remember.",
  },
  {
    number: "3",
    body: "Your timeline assumes the war started in autumn. Three chapters in book two assume it started in spring.",
  },
  {
    number: "4",
    body: "A scene from chapter six contradicts a scene from chapter ninety-three. Neither of you knew until a beta reader pointed it out.",
  },
];

export function ProblemSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="section-tone-deep section-edge-fade"
      style={{
        position: "relative",
        padding: "7rem clamp(1.25rem, 4vw, 3rem)",
      }}
    >
      <div style={{ position: "relative", zIndex: 1, maxWidth: 980, margin: "0 auto" }}>
      <div style={{
        textAlign: "center", marginBottom: "4rem",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 0.7s cubic-bezier(0.23, 1, 0.32, 1), transform 0.7s cubic-bezier(0.23, 1, 0.32, 1)",
      }}>
        <span style={{
          fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em",
          textTransform: "uppercase", color: "var(--text-tertiary)",
        }}>The problem</span>
        <h2 style={{
          fontFamily: "var(--font-ui)",
          fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
          fontWeight: 200, color: "var(--text)",
          marginTop: "0.75rem", letterSpacing: "-0.025em", lineHeight: 1.15,
        }}>
          A long novel outruns the writer who started it.
        </h2>
        <p style={{
          fontFamily: "var(--font-body)",
          fontSize: "clamp(0.95rem, 1.5vw, 1.05rem)",
          color: "var(--text-secondary)",
          maxWidth: 580, margin: "1.25rem auto 0", lineHeight: 1.7,
        }}>
          Every editor on the market is built for the paragraph in front of you.
          But long-form fiction is held together by everything you can't see at
          once — the names, the timeline, the throughlines, the implicit
          contract with the reader on page one that you still have to honor on
          page nine hundred.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "clamp(1rem, 2vw, 1.5rem)",
      }}>
        {POINTS.map((p, i) => (
          <div
            key={p.number}
            style={{
              padding: "1.5rem 1.5rem 1.5rem 0",
              borderLeft: "1px solid var(--border)",
              paddingLeft: "1.5rem",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(16px)",
              transition: `opacity 0.6s cubic-bezier(0.23, 1, 0.32, 1) ${0.15 + i * 0.08}s, transform 0.6s cubic-bezier(0.23, 1, 0.32, 1) ${0.15 + i * 0.08}s`,
            }}
          >
            <div style={{
              fontFamily: "var(--font-ui)",
              fontSize: "0.7rem", fontWeight: 500,
              color: "var(--text-tertiary)",
              letterSpacing: "0.15em", marginBottom: "0.75rem",
            }}>SCENARIO {p.number}</div>
            <p style={{
              fontFamily: "var(--font-body)",
              fontSize: "0.95rem", lineHeight: 1.7,
              color: "var(--text)",
              fontStyle: "italic",
              margin: 0,
            }}>{p.body}</p>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: "4rem", textAlign: "center",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.7s cubic-bezier(0.23, 1, 0.32, 1) 0.5s",
      }}>
        <p style={{
          fontFamily: "var(--font-body)",
          fontSize: "clamp(1rem, 1.8vw, 1.15rem)",
          color: "var(--text)",
          maxWidth: 620, margin: "0 auto", lineHeight: 1.6,
          letterSpacing: "-0.005em",
        }}>
          A novel needs an editor that knows the whole novel.
        </p>
      </div>
      </div>
    </section>
  );
}
