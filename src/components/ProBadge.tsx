/** Small, low-key "Pro" badge for features gated behind the Pro tier. */
export function ProBadge({ style }: { style?: React.CSSProperties }) {
  return (
    <span
      title="Available in Pro"
      style={{
        display: "inline-flex",
        alignItems: "center",
        fontFamily: "var(--font-ui)",
        fontSize: "0.6rem",
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "var(--accent)",
        background: "rgba(94,127,255,0.1)",
        border: "1px solid rgba(94,127,255,0.22)",
        borderRadius: 5,
        padding: "0.12em 0.42em",
        lineHeight: 1.4,
        verticalAlign: "middle",
        ...style,
      }}
    >
      Pro
    </span>
  );
}
