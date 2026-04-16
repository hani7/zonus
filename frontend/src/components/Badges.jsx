const STATUS_MAP = {
  RECEIVED:   { label: 'Reçu',                  cls: 'badge-received',   dot: '●' },
  DIAGNOSING: { label: 'En diagnostic',          cls: 'badge-diagnosing', dot: '●' },
  REPAIRING:  { label: 'En réparation',          cls: 'badge-repairing',  dot: '●' },
  WAITING_PARTS: { label: 'Attente pièces',      cls: 'badge-waiting',    dot: '●' },
  READY:      { label: 'Prêt à récupérer',       cls: 'badge-ready',      dot: '●' },
  DELIVERED:  { label: 'Livré',                  cls: 'badge-delivered',  dot: '●' },
  CANCELLED:  { label: 'Annulé',                 cls: 'badge-cancelled',  dot: '●' },
};

const PRIORITY_MAP = {
  NORMAL: { label: 'Normal', cls: 'badge-normal' },
  URGENT: { label: '⚡ Urgent', cls: 'badge-urgent' },
};

export function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || { label: status, cls: 'badge-received', dot: '●' };
  return (
    <span className={`badge ${info.cls}`}>
      <span style={{ fontSize: 8 }}>{info.dot}</span>
      {info.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const info = PRIORITY_MAP[priority] || PRIORITY_MAP.NORMAL;
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}

export function DeviceIcon({ type }) {
  const icons = {
    IPHONE: '📱',
    MACBOOK: '💻',
    IPAD: '📟',
    APPLE_WATCH: '⌚',
    OTHER: '🔧',
  };
  return <span style={{ fontSize: 20 }}>{icons[type] || '🔧'}</span>;
}
