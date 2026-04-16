import { useState, useEffect } from 'react';
import { statsAPI } from '../api';
import { AlertTriangle, CheckCircle, Clipboard, Clock, Wrench, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_LABELS = {
  RECEIVED: 'Reçu',
  DIAGNOSING: 'En diagnostic',
  REPAIRING: 'En réparation',
  WAITING_PARTS: 'Attente pièces',
  READY: 'Prêt',
  DELIVERED: 'Livré',
  CANCELLED: 'Annulé',
};

const DEVICE_LABELS = {
  IPHONE: '📱 iPhone',
  MACBOOK: '💻 MacBook',
  IPAD: '📟 iPad',
  APPLE_WATCH: '⌚ Apple Watch',
  OTHER: '🔧 Autre',
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsAPI.get()
      .then(r => setStats(r.data))
      .catch(() => toast.error('Impossible de charger les statistiques'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const statCards = [
    {
      label: 'Total tickets',
      value: stats?.total || 0,
      icon: <Clipboard size={20} />,
      color: '#FF6B00',
      bg: 'rgba(255,107,0,0.12)',
    },
    {
      label: 'En cours',
      value: (stats?.by_status?.DIAGNOSING || 0) + (stats?.by_status?.REPAIRING || 0),
      icon: <Wrench size={20} />,
      color: '#F59E0B',
      bg: 'rgba(245,158,11,0.12)',
    },
    {
      label: 'Prêt à récupérer',
      value: stats?.ready_to_pickup || 0,
      icon: <CheckCircle size={20} />,
      color: '#10B981',
      bg: 'rgba(16,185,129,0.12)',
    },
    {
      label: 'Urgents actifs',
      value: stats?.urgent || 0,
      icon: <Zap size={20} />,
      color: '#EF4444',
      bg: 'rgba(239,68,68,0.12)',
    },
  ];

  return (
    <div className="page-content">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
          Vue d'ensemble des réparations en cours
        </p>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        {statCards.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
              {s.icon}
            </div>
            <div className="stat-body">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* By Status */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Par statut</span>
          </div>
          {stats?.by_status && Object.entries(stats.by_status).map(([key, count]) => {
            const total = stats.total || 1;
            const pct = Math.round((count / total) * 100);
            return (
              <div key={key} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {STATUS_LABELS[key] || key}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {count}
                  </span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-card)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: 'var(--accent)',
                    borderRadius: 4,
                    transition: 'width 0.6s ease',
                  }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* By Device */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Par appareil</span>
          </div>
          {stats?.by_device && Object.entries(stats.by_device).map(([key, count]) => (
            <div key={key} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 0',
              borderBottom: '1px solid var(--border)',
            }}>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                {DEVICE_LABELS[key] || key}
              </span>
              <span style={{
                background: 'var(--accent-light)',
                color: 'var(--accent)',
                padding: '2px 10px',
                borderRadius: 20,
                fontSize: 13,
                fontWeight: 600,
              }}>
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
