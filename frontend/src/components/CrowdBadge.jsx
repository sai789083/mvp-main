export default function CrowdBadge({ crowdLevel }) {
  const config = {
    low: { label: 'Low', color: 'var(--green)', bg: 'var(--green-light)' },
    medium: { label: 'Medium', color: 'var(--yellow)', bg: 'var(--yellow-light)' },
    full: { label: 'Full', color: 'var(--red)', bg: 'var(--red-light)' },
  };
  const { label, color, bg } = config[crowdLevel] || config.medium;
  return (
    <span
      style={{
        fontSize: '0.75rem',
        fontWeight: 600,
        padding: '4px 10px',
        borderRadius: 20,
        color,
        background: bg,
      }}
    >
      {label}
    </span>
  );
}
