export default function Home() {
  return (
    <main
      id="main-content"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
      }}
    >
      <section style={{ maxWidth: 720 }}>
        <p style={{ color: "var(--accent)", fontWeight: 800, letterSpacing: "0.08em" }}>
          SAFEROOM · AGENT EVIDENCE &amp; REVIEW
        </p>
        <h1 style={{ fontSize: "clamp(3rem, 9vw, 6.5rem)", lineHeight: 0.93, margin: "1rem 0" }}>
          See what your coding agents actually did.
        </h1>
        <p style={{ color: "var(--ink-muted)", fontSize: "1.2rem", lineHeight: 1.65 }}>
          Remote scaffold established. The evidence workspace is being assembled through GitHub Actions.
        </p>
      </section>
    </main>
  );
}
