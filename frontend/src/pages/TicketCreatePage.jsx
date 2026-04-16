import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketsAPI, techniciansAPI } from '../api';
import toast from 'react-hot-toast';
import { ArrowLeft, Send, Search, ChevronDown } from 'lucide-react';

// ── Device Models Database — Mise à jour complète avril 2026 ──
const DEVICE_MODELS = {

  // ══════════════ iPhone ══════════════
  IPHONE: [
    // iPhone 5/5s/5c
    'iPhone 5', 'iPhone 5c', 'iPhone 5s',
    // iPhone 6
    'iPhone 6', 'iPhone 6 Plus',
    'iPhone 6s', 'iPhone 6s Plus',
    // iPhone SE
    'iPhone SE (1ère gen — 2016)',
    'iPhone SE (2ème gen — 2020)',
    'iPhone SE (3ème gen — 2022)',
    'iPhone 16e (2025)',
    // iPhone 7
    'iPhone 7', 'iPhone 7 Plus',
    // iPhone 8
    'iPhone 8', 'iPhone 8 Plus',
    // iPhone X
    'iPhone X',
    // iPhone XS/XR
    'iPhone XR', 'iPhone XS', 'iPhone XS Max',
    // iPhone 11
    'iPhone 11', 'iPhone 11 Pro', 'iPhone 11 Pro Max',
    // iPhone 12
    'iPhone 12 mini', 'iPhone 12', 'iPhone 12 Pro', 'iPhone 12 Pro Max',
    // iPhone 13
    'iPhone 13 mini', 'iPhone 13', 'iPhone 13 Pro', 'iPhone 13 Pro Max',
    // iPhone 14
    'iPhone 14', 'iPhone 14 Plus', 'iPhone 14 Pro', 'iPhone 14 Pro Max',
    // iPhone 15
    'iPhone 15', 'iPhone 15 Plus', 'iPhone 15 Pro', 'iPhone 15 Pro Max',
    // iPhone 16
    'iPhone 16', 'iPhone 16 Plus', 'iPhone 16 Pro', 'iPhone 16 Pro Max',
    // iPhone 17
    'iPhone 17', 'iPhone 17 Air', 'iPhone 17 Pro', 'iPhone 17 Pro Max',
  ],

  // ══════════════ MacBook / Mac ══════════════
  MACBOOK: [
    'MacBook Air 15" M2 (2023)', 'MacBook Air 13" M3 (2024)',
    'MacBook Air 15" M3 (2024)',
    'MacBook Pro 13" (2015)', 'MacBook Pro 13" (2016)',
    'MacBook Pro 13" (2017)', 'MacBook Pro 13" (2018)',
    'MacBook Pro 13" (2019)', 'MacBook Pro 13" (2020)',
    'MacBook Pro 13" M1 (2020)', 'MacBook Pro 13" M2 (2022)',
    'MacBook Pro 14" M1 Pro (2021)', 'MacBook Pro 14" M3 (2023)',
    'MacBook Pro 16" M1 Pro (2021)', 'MacBook Pro 16" M3 (2023)',
    'MacBook 12" (Retina)',
    'iMac 21.5" (2017)', 'iMac 21.5" (2019)',
    'iMac 24" M1 (2021)', 'iMac 24" M3 (2023)',
    'iMac 27" (2017)', 'iMac 27" (2019)', 'iMac 27" (2020)',
    'Mac mini M1', 'Mac mini M2', 'Mac mini M4',
    'Mac Pro (2019)', 'Mac Studio M1 Max', 'Mac Studio M2 Ultra',
  ],
  IPAD: [
    'iPad mini 4', 'iPad mini 5', 'iPad mini 6',
    'iPad Air 2', 'iPad Air 3', 'iPad Air 4', 'iPad Air 5',
    'iPad Air 11" M2 (2024)', 'iPad Air 13" M2 (2024)',
    'iPad (6ème gen)', 'iPad (7ème gen)', 'iPad (8ème gen)',
    'iPad (9ème gen)', 'iPad (10ème gen)',
    'iPad Pro 9.7"', 'iPad Pro 10.5"',
    'iPad Pro 11" (1ère gen)', 'iPad Pro 11" (2ème gen)',
    'iPad Pro 11" (3ème gen)', 'iPad Pro 11" M4 (2024)',
    'iPad Pro 12.9" (3ème gen)', 'iPad Pro 12.9" (4ème gen)',
    'iPad Pro 12.9" (5ème gen)', 'iPad Pro 12.9" (6ème gen)',
    'iPad Pro 13" M4 (2024)',
  ],
  APPLE_WATCH: [
    'Apple Watch Series 3', 'Apple Watch Series 4',
    'Apple Watch Series 5', 'Apple Watch Series 6',
    'Apple Watch Series 7', 'Apple Watch Series 8',
    'Apple Watch Series 9', 'Apple Watch Series 10',
    'Apple Watch SE (1ère gen)', 'Apple Watch SE (2ème gen)',
    'Apple Watch Ultra', 'Apple Watch Ultra 2',
  ],
  OTHER: [],
};

// ── Searchable Model Dropdown Component ───────────────────────
function SearchableModelSelect({ deviceType, value, onChange }) {
  const models = DEVICE_MODELS[deviceType] || [];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  const filtered = models.filter(m =>
    m.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Reset when device type changes
  useEffect(() => {
    onChange('');
    setQuery('');
  }, [deviceType]);

  if (deviceType === 'OTHER') {
    return (
      <input
        className="form-control"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Entrez le modèle manuellement"
        required
      />
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Trigger */}
      <div
        className="form-control"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer', userSelect: 'none',
          color: value ? 'var(--text-primary)' : 'var(--text-muted)',
        }}
        onClick={() => setOpen(o => !o)}
      >
        <span>{value || 'Sélectionner le modèle...'}</span>
        <ChevronDown size={16} style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none', flexShrink: 0 }} />
      </div>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)', zIndex: 200,
          boxShadow: 'var(--shadow-lg)', overflow: 'hidden',
        }}>
          {/* Search */}
          <div style={{ padding: '10px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={`Rechercher un modèle...`}
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                color: 'var(--text-primary)', fontSize: 13, fontFamily: 'inherit',
              }}
            />
          </div>
          {/* List */}
          <div style={{ maxHeight: 220, overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
                Aucun modèle trouvé
              </div>
            ) : (
              filtered.map(model => (
                <div
                  key={model}
                  onClick={() => { onChange(model); setOpen(false); setQuery(''); }}
                  style={{
                    padding: '10px 14px', fontSize: 13, cursor: 'pointer',
                    color: value === model ? 'var(--accent)' : 'var(--text-primary)',
                    background: value === model ? 'var(--accent-light)' : 'transparent',
                    transition: 'background 0.15s',
                    fontWeight: value === model ? 600 : 400,
                  }}
                  onMouseEnter={e => { if (value !== model) e.currentTarget.style.background = 'var(--bg-secondary)'; }}
                  onMouseLeave={e => { if (value !== model) e.currentTarget.style.background = 'transparent'; }}
                >
                  {model}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Hidden required input */}
      <input
        type="text" value={value} required readOnly
        style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 0, height: 0 }}
        tabIndex={-1}
      />
    </div>
  );
}

const DEVICE_TYPES = [
  { value: 'IPHONE', label: '📱 iPhone' },
  { value: 'MACBOOK', label: '💻 MacBook / iMac' },
  { value: 'IPAD', label: '📟 iPad' },
  { value: 'APPLE_WATCH', label: '⌚ Apple Watch' },
  { value: 'OTHER', label: '🔧 Autre' },
];

const REPAIR_TYPES = [
  { value: 'SCREEN', label: 'Remplacement écran' },
  { value: 'BATTERY', label: 'Changement batterie' },
  { value: 'CHARGE_PORT', label: 'Connecteur de charge' },
  { value: 'MOTHERBOARD', label: 'Réparation carte mère' },
  { value: 'CAMERA', label: 'Caméra / Face ID' },
  { value: 'WATER', label: 'Désoxydation (eau)' },
  { value: 'SOFTWARE', label: 'Problème logiciel' },
  { value: 'UPGRADE', label: 'Mise à niveau SSD/RAM' },
  { value: 'OTHER_REPAIR', label: 'Autre' },
];

export default function TicketCreatePage() {
  const navigate = useNavigate();
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    device_type: 'IPHONE',
    device_model: '',
    serial_number: '',
    problem_desc: '',
    repair_type: 'SCREEN',
    priority: 'NORMAL',
    cost_estimate: '',
    notes: '',
    technician: '',
  });

  useEffect(() => {
    techniciansAPI.list()
      .then(r => setTechnicians(r.data))
      .catch(() => {});
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.cost_estimate) delete payload.cost_estimate;
      if (!payload.technician) delete payload.technician;
      const { data } = await ticketsAPI.create(payload);
      toast.success(`Ticket ${data.ticket_number} créé avec succès !`);
      navigate('/admin/tickets');
    } catch (err) {
      const msg = err.response?.data;
      toast.error(typeof msg === 'object' ? JSON.stringify(msg) : 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
          <ArrowLeft size={14} /> Retour
        </button>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Nouveau ticket de réparation</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
          Enregistrer un appareil reçu pour réparation
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Client Info */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">👤 Informations client</span>
            </div>
            <div className="form-group">
              <label className="form-label">Nom complet *</label>
              <input name="customer_name" className="form-control" value={form.customer_name} onChange={handleChange} placeholder="Mohammed Amine" required />
            </div>
            <div className="form-group">
              <label className="form-label">Téléphone *</label>
              <input name="customer_phone" className="form-control" value={form.customer_phone} onChange={handleChange} placeholder="0560 989 890" required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Email (optionnel)</label>
              <input name="customer_email" type="email" className="form-control" value={form.customer_email} onChange={handleChange} placeholder="client@email.com" />
            </div>
          </div>

          {/* Device Info */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📱 Appareil</span>
            </div>
            <div className="form-group">
              <label className="form-label">Type d'appareil *</label>
              <select name="device_type" className="form-control" value={form.device_type} onChange={handleChange} required>
                {DEVICE_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Modèle *</label>
              <SearchableModelSelect
                deviceType={form.device_type}
                value={form.device_model}
                onChange={val => setForm(prev => ({ ...prev, device_model: val }))}
              />
            </div>
            <div className="form-group mb-0">
              <label className="form-label">N° de série (optionnel)</label>
              <input name="serial_number" className="form-control" value={form.serial_number} onChange={handleChange} placeholder="DNPXXX..." />
            </div>
          </div>

          {/* Repair Info */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🔧 Réparation</span>
            </div>
            <div className="form-group">
              <label className="form-label">Type de réparation *</label>
              <select name="repair_type" className="form-control" value={form.repair_type} onChange={handleChange} required>
                {REPAIR_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Description du problème *</label>
              <textarea name="problem_desc" className="form-control" rows={4} value={form.problem_desc} onChange={handleChange} placeholder="Décrivez le problème en détail..." required />
            </div>
          </div>

          {/* Admin Options */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">⚙ Options avancées</span>
            </div>
            <div className="form-group">
              <label className="form-label">Priorité</label>
              <select name="priority" className="form-control" value={form.priority} onChange={handleChange}>
                <option value="NORMAL">Normal</option>
                <option value="URGENT">⚡ Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Devis estimatif (DA)</label>
              <input name="cost_estimate" type="number" min="0" className="form-control" value={form.cost_estimate} onChange={handleChange} placeholder="15000" />
            </div>
            <div className="form-group">
              <label className="form-label">Technicien assigné</label>
              <select name="technician" className="form-control" value={form.technician} onChange={handleChange}>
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
              <textarea name="notes" className="form-control" rows={3} value={form.notes} onChange={handleChange} placeholder="Notes visibles uniquement par l'équipe..." />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            <Send size={16} />
            {loading ? 'Création...' : 'Créer le ticket'}
          </button>
        </div>
      </form>
    </div>
  );
}
