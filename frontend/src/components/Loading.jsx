/** Small centered spinner used while pages load. */
export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" />
      <span className="muted">{label}</span>
    </div>
  );
}
