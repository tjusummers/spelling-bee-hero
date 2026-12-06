export default function Meter({ value, total, label }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <span className="meter-wrap">
      <span className="meter" role="img" aria-label={`${value} of ${total} ${label ?? ''}`.trim()}>
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="meter-text">
        {value} / {total}
      </span>
    </span>
  );
}
