export default function StatusTimeline({ updates }) {
  if (!updates || updates.length === 0) {
    return (
      <div className="empty-state" style={{ padding: '20px' }}>
        <p>Aucun historique disponible.</p>
      </div>
    );
  }

  return (
    <div className="timeline">
      {updates.map((update, i) => (
        <div key={update.id || i} className="timeline-item">
          <div
            className="timeline-dot"
            style={{
              background: i === updates.length - 1 ? 'var(--accent)' : 'var(--border-light)',
            }}
          />
          <div className="timeline-content">
            <div className="flex-center gap-8">
              <span className="timeline-title">{update.new_status_display || update.new_status}</span>
              {update.old_status_display && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  ← {update.old_status_display}
                </span>
              )}
            </div>
            <div className="timeline-meta">
              {update.updated_by?.username && (
                <span>Par {update.updated_by.first_name || update.updated_by.username} • </span>
              )}
              {new Date(update.timestamp).toLocaleString('fr-FR', {
                day: '2-digit', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </div>
            {update.comment && (
              <div className="timeline-comment">💬 {update.comment}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
