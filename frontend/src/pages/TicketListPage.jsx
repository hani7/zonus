import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketsAPI } from '../api';
import { StatusBadge, PriorityBadge, DeviceIcon } from '../components/Badges';
import { Search, Plus, RefreshCw, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: '', label: 'Tous les statuts' },
  { value: 'RECEIVED', label: 'Reçu' },
  { value: 'DIAGNOSING', label: 'En diagnostic' },
  { value: 'REPAIRING', label: 'En réparation' },
  { value: 'WAITING_PARTS', label: 'Attente pièces' },
  { value: 'READY', label: 'Prêt' },
  { value: 'DELIVERED', label: 'Livré' },
  { value: 'CANCELLED', label: 'Annulé' },
];

const DEVICE_OPTIONS = [
  { value: '', label: 'Tous les appareils' },
  { value: 'IPHONE', label: '📱 iPhone' },
  { value: 'MACBOOK', label: '💻 MacBook' },
  { value: 'IPAD', label: '📟 iPad' },
  { value: 'APPLE_WATCH', label: '⌚ Apple Watch' },
  { value: 'OTHER', label: '🔧 Autre' },
];

export default function TicketListPage() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deviceFilter, setDeviceFilter] = useState('');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (deviceFilter) params.device_type = deviceFilter;
      const { data } = await ticketsAPI.list(params);
      setTickets(data.results || data);
      setCount(data.count || (data.results || data).length);
    } catch {
      toast.error('Erreur lors du chargement des tickets');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, deviceFilter, page]);

  useEffect(() => {
    const timer = setTimeout(fetchTickets, 300);
    return () => clearTimeout(timer);
  }, [fetchTickets]);

  function formatDate(dt) {
    return new Date(dt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="card-header" style={{ marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Tickets de réparation</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
            {count} ticket{count !== 1 ? 's' : ''} au total
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/tickets/new')}>
          <Plus size={16} /> Nouveau ticket
        </button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-input-wrap">
          <Search className="search-icon" />
          <input
            type="text"
            className="form-control search-input"
            placeholder="Rechercher ticket, client, modèle..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="form-control filter-select"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
        >
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select
          className="form-control filter-select"
          value={deviceFilter}
          onChange={e => { setDeviceFilter(e.target.value); setPage(1); }}
        >
          {DEVICE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button className="btn btn-secondary btn-sm" onClick={fetchTickets}>
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎫</div>
            <h3>Aucun ticket trouvé</h3>
            <p>Créez votre premier ticket de réparation.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>N° Ticket</th>
                <th>Client</th>
                <th>Appareil</th>
                <th>Réparation</th>
                <th>Statut</th>
                <th>Priorité</th>
                <th>Devis</th>
                <th>Créé le</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => (
                <tr key={ticket.id} onClick={() => navigate(`/admin/tickets/${ticket.id}`)}>
                  <td>
                    <span style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace', fontSize: 13 }}>
                      {ticket.ticket_number}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{ticket.customer_name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ticket.customer_phone}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <DeviceIcon type={ticket.device_type} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{ticket.device_model}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ticket.device_type_label}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{ticket.repair_type}</td>
                  <td><StatusBadge status={ticket.status} /></td>
                  <td><PriorityBadge priority={ticket.priority} /></td>
                  <td style={{ fontSize: 13, fontWeight: 600 }}>
                    {ticket.cost_estimate ? `${Number(ticket.cost_estimate).toLocaleString()} DA` : '—'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(ticket.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {count > 20 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
            ← Précédent
          </button>
          <span style={{ padding: '6px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
            Page {page} • {count} tickets
          </span>
          <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={page * 20 >= count}>
            Suivant →
          </button>
        </div>
      )}
    </div>
  );
}
