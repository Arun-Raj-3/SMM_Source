/**
 * A small corner label shown while the app runs on mocked data, so made-up data
 * is never mistaken for real data.
 */
export default function SampleDataBadge() {
  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        right: 12,
        bottom: 12,
        zIndex: 1000,
        padding: '4px 10px',
        border: '1px solid var(--accent-border)',
        borderRadius: 999,
        background: 'var(--accent-bg)',
        color: 'var(--text-h)',
        fontSize: 13,
        lineHeight: '20px',
        pointerEvents: 'none',
      }}
    >
      Sample data
    </div>
  );
}
