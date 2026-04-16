import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { trackingAPI } from '../api';
import { StatusBadge, DeviceIcon } from '../components/Badges';
import StatusTimeline from '../components/StatusTimeline';
import { Search, ArrowLeft, Phone, Mail } from 'lucide-react';

export default function TrackingPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    setSearched(true);
    try {
      const { data } = await trackingAPI.track(code.trim());
      setResult(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError(`Aucun ticket trouvé pour la recherche "${code}".`);
      } else {
        setError('Erreur de connexion. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dt) {
    if (!dt) return '—';
    return new Date(dt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  const REPAIR_LABELS = {
    SCREEN: 'Remplacement écran',
    BATTERY: 'Changement batterie',
    CHARGE_PORT: 'Connecteur de charge',
    MOTHERBOARD: 'Réparation carte mère',
    CAMERA: 'Caméra / Face ID',
    WATER: 'Désoxydation',
    SOFTWARE: 'Problème logiciel',
    UPGRADE: 'Mise à niveau SSD/RAM',
    OTHER_REPAIR: 'Autre',
  };

  return (
    <div className="public-page">
      {/* Header */}
      <header className="public-header">
        <div>
          <div className="logo">⚙ ZONETECHPRO</div>
          <div className="logo-sub">Expert en réparation Apple — Kouba, Alger</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, alignItems: 'center' }}>
          <a href="tel:+2130560989890" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>
            <Phone size={14} /> 0560 989 890
          </a>
          <a href="/admin/login" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}>
            Admin →
          </a>
        </div>
      </header>

      {/* Search Section — Dark hero like website */}
      <div style={{ background: 'linear-gradient(135deg, #0F0F0F 0%, #1a0a00 100%)', borderBottom: '1px solid #2A2A2A', padding: '60px 20px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8, color: '#FFFFFF' }}>
            Suivre ma réparation
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', marginBottom: 28, fontSize: 15 }}>
            Entrez votre numéro de ticket ou de téléphone pour connaître l'état de votre appareil
          </p>
          <form onSubmit={handleSearch}>
            <div className="track-input-group">
              <input
                type="text"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1.5px solid rgba(255,255,255,0.15)',
                  borderRadius: 8,
                  color: '#FFFFFF',
                  padding: '10px 14px',
                  fontSize: 16,
                  fontFamily: 'inherit',
                  fontWeight: 600,
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                  outline: 'none',
                }}
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="ZTP-2026-0001 ou Téléphone"
                autoFocus
                onFocus={e => e.target.style.borderColor = '#FF6B00'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
              />
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '10px 24px' }}>
                {loading ? '...' : <><Search size={16} /> Rechercher</>}
              </button>
            </div>
          </form>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 12 }}>
            Le code se trouve sur votre reçu ou a été communiqué par notre équipe
          </p>
        </div>
      </div>

      {/* Result */}
      <div style={{ flex: 1, padding: '40px 20px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 24 }}>
              <span>⚠</span> {error}
            </div>
          )}

          {result && (
            <div>
              {/* Ticket header */}
              <div className="track-ticket-header" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div className="ticket-number-display">{result.ticket_number}</div>
                    <div className="ticket-device-title">
                      <DeviceIcon type={result.device_type} /> {result.device_model}
                    </div>
                    <div className="ticket-customer" style={{ marginTop: 6 }}>
                      Client : <strong>{result.customer_name}</strong>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <StatusBadge status={result.status} />
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
                      {REPAIR_LABELS[result.repair_type] || result.repair_type}
                    </div>
                  </div>
                </div>
              </div>

              {/* Info grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 24 }}>
                {[
                  { label: 'Reçu le', value: formatDate(result.created_at) },
                  { label: 'Dernière mise à jour', value: formatDate(result.updated_at) },
                  { label: 'Devis', value: result.cost_estimate ? `${Number(result.cost_estimate).toLocaleString()} DA` : 'En attente' },
                  { label: 'Coût final', value: result.final_cost ? `${Number(result.final_cost).toLocaleString()} DA` : '—' },
                  { label: 'Livré le', value: formatDate(result.delivered_at) },
                ].map(info => (
                  <div key={info.label} style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: '14px 16px',
                  }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>
                      {info.label}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {info.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Timeline */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">📋 Historique des étapes</span>
                </div>
                <StatusTimeline updates={result.status_updates} />
              </div>

              <div style={{ marginTop: 24, padding: 20, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 12, textAlign: 'center' }}>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Une question sur votre réparation ?
                </p>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <a href="tel:+2130560989890" className="btn btn-secondary btn-sm">
                    <Phone size={13} /> 0560 989 890
                  </a>
                  <a href="tel:+213023789050" className="btn btn-secondary btn-sm">
                    <Phone size={13} /> 023 789 050
                  </a>
                </div>
              </div>
            </div>
          )}

          {!result && !error && !searched && (
            <div className="empty-state">
              <div style={{ fontSize: 60, marginBottom: 16 }}>📦</div>
              <h3>Entrez votre numéro de ticket ou de téléphone</h3>
              <p>Vous pouvez utiliser le numéro de ticket (sur votre reçu) ou votre numéro de téléphone</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '20px 40px', background: 'var(--bg-secondary)', textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          © 2026 ZONETECHPRO — 44 Parc Benomar Local N°5 Kouba, Alger
        </p>
      </footer>
    </div>
  );
}
