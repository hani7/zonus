import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ticketsAPI, techniciansAPI } from '../api';
import { StatusBadge, PriorityBadge, DeviceIcon } from '../components/Badges';
import StatusTimeline from '../components/StatusTimeline';
import toast from 'react-hot-toast';
import { ArrowLeft, Download, RefreshCw, Save } from 'lucide-react';

const STATUS_CHOICES = [
  { value: 'RECEIVED', label: 'Reçu' },
  { value: 'DIAGNOSING', label: 'En diagnostic' },
  { value: 'REPAIRING', label: 'En réparation' },
  { value: 'WAITING_PARTS', label: 'Attente pièces' },
  { value: 'READY', label: 'Prêt à récupérer' },
  { value: 'DELIVERED', label: 'Livré' },
  { value: 'CANCELLED', label: 'Annulé' },
];

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [editFields, setEditFields] = useState({});

  useEffect(() => {
    Promise.all([
      ticketsAPI.get(id),
      techniciansAPI.list(),
    ]).then(([tRes, techRes]) => {
      setTicket(tRes.data);
      setTechnicians(techRes.data);
      setEditFields({
        diagnosis: tRes.data.diagnosis || '',
        final_cost: tRes.data.final_cost || '',
        cost_estimate: tRes.data.cost_estimate || '',
        notes: tRes.data.notes || '',
        technician_id: tRes.data.technician?.id || '',
      });
    }).catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [id]);

  function formatDate(dt) {
    if (!dt) return '—';
    return new Date(dt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  async function handleSaveEdit() {
    setSaving(true);
    try {
      const { data } = await ticketsAPI.update(id, {
        diagnosis: editFields.diagnosis,
        final_cost: editFields.final_cost || null,
        cost_estimate: editFields.cost_estimate || null,
        notes: editFields.notes,
        technician_id: editFields.technician_id || null,
      });
      setTicket(data);
      toast.success('Ticket mis à jour');
    } catch {
      toast.error('Erreur de mise à jour');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange() {
    if (!newStatus) return;
    try {
      const { data } = await ticketsAPI.updateStatus(id, newStatus, statusComment);
      setTicket(data);
      setStatusModal(false);
      setNewStatus('');
      setStatusComment('');
      toast.success('Statut mis à jour');
    } catch {
      toast.error('Erreur de mise à jour du statut');
    }
  }

  async function handleQuickStatusChange(statusValue) {
    try {
      const { data } = await ticketsAPI.updateStatus(id, statusValue, '');
      setTicket(data);
      toast.success('Statut mis à jour');
    } catch {
      toast.error('Erreur de mise à jour du statut');
    }
  }

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!ticket) return <div className="page-content"><p>Ticket introuvable.</p></div>;

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/tickets')} style={{ marginBottom: 16 }}>
          <ArrowLeft size={14} /> Retour aux tickets
        </button>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, fontFamily: 'monospace' }}>{ticket.ticket_number}</h1>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              Reçu le {formatDate(ticket.created_at)}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <a
              href={ticketsAPI.pdfUrl(id)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <Download size={14} /> PDF
            </a>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => { setNewStatus(ticket.status); setStatusModal(true); }}
            >
              <RefreshCw size={14} /> Changer statut
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Client & Device */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">👤 Client & Appareil</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>CLIENT</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{ticket.customer?.name}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>{ticket.customer?.phone}</div>
                {ticket.customer?.email && <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>{ticket.customer.email}</div>}
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>APPAREIL</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <DeviceIcon type={ticket.device_type} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{ticket.device_model}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{ticket.device_type_label}</div>
                  </div>
                </div>
                {ticket.serial_number && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, fontFamily: 'monospace' }}>
                    S/N: {ticket.serial_number}
                  </div>
                )}
              </div>
            </div>

            <div className="divider" />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>PROBLÈME DÉCRIT</div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{ticket.problem_desc}</p>
            </div>
          </div>

          {/* Quick Status Change */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🔄 Changer le statut (Action rapide)</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {STATUS_CHOICES.map(s => (
                <button
                  key={s.value}
                  className={`btn btn-sm ${ticket.status === s.value ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleQuickStatusChange(s.value)}
                  disabled={ticket.status === s.value}
                  style={ticket.status === s.value ? { opacity: 0.7, cursor: 'default' } : {}}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Editable fields */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🔧 Diagnostic & Suivi</span>
              <button className="btn btn-primary btn-sm" onClick={handleSaveEdit} disabled={saving}>
                <Save size={13} /> {saving ? 'Sauvegarde...' : 'Enregistrer'}
              </button>
            </div>
            <div className="form-group">
              <label className="form-label">Diagnostic technicien</label>
              <textarea
                className="form-control"
                rows={3}
                value={editFields.diagnosis}
                onChange={e => setEditFields(p => ({ ...p, diagnosis: e.target.value }))}
                placeholder="Résultat du diagnostic..."
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Devis (DA)</label>
                <input
                  type="number"
                  className="form-control"
                  value={editFields.cost_estimate}
                  onChange={e => setEditFields(p => ({ ...p, cost_estimate: e.target.value }))}
                  placeholder="15000"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Coût final (DA)</label>
                <input
                  type="number"
                  className="form-control"
                  value={editFields.final_cost}
                  onChange={e => setEditFields(p => ({ ...p, final_cost: e.target.value }))}
                  placeholder="12000"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Technicien</label>
              <select
                className="form-control"
                value={editFields.technician_id}
                onChange={e => setEditFields(p => ({ ...p, technician_id: e.target.value }))}
              >
                <option value="">Non assigné</option>
                {technicians.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.first_name ? `${t.first_name} ${t.last_name}` : t.username}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Notes internes</label>
              <textarea
                className="form-control"
                rows={2}
                value={editFields.notes}
                onChange={e => setEditFields(p => ({ ...p, notes: e.target.value }))}
                placeholder="Notes visibles uniquement par l'équipe..."
              />
            </div>
          </div>
        </div>

        {/* Right column — Timeline */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📋 Historique</span>
          </div>
          <StatusTimeline updates={ticket.status_updates} />
        </div>
      </div>

      {/* Status Change Modal */}
      {statusModal && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(4px)',
        }}>
          <div className="card" style={{ width: 420, maxWidth: '90vw' }}>
            <h3 style={{ marginBottom: 20, fontSize: 17, fontWeight: 700 }}>Changer le statut</h3>
            <div className="form-group">
              <label className="form-label">Nouveau statut</label>
              <select className="form-control" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                {STATUS_CHOICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Commentaire (optionnel)</label>
              <textarea
                className="form-control"
                rows={3}
                value={statusComment}
                onChange={e => setStatusComment(e.target.value)}
                placeholder="Ex: Pièce reçue, assemblage en cours..."
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setStatusModal(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={handleStatusChange}>Confirmer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
