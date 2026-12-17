import { useEffect, useMemo, useState } from "react";

const API = "/api";
const emptyForm = {
  customer: "", email: "", subject: "", description: "",
  category: "General", priority: "Medium"
};

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
}

function App() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);

  async function loadTickets() {
    try {
      setError("");
      const response = await fetch(`${API}/tickets`);
      if (!response.ok) throw new Error("Could not load tickets.");
      setTickets(await response.json());
    } catch {
      setError("Unable to connect to the API. Make sure the backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTickets(); }, []);

  const counts = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => t.status === "Open").length,
    progress: tickets.filter(t => t.status === "In Progress").length,
    resolved: tickets.filter(t => t.status === "Resolved").length
  }), [tickets]);

  const visibleTickets = useMemo(() => tickets.filter(ticket => {
    const q = search.toLowerCase();
    const matchesSearch = [ticket.id, ticket.customer, ticket.subject, ticket.email]
      .some(value => String(value || "").toLowerCase().includes(q));
    return matchesSearch
      && (statusFilter === "All" || ticket.status === statusFilter)
      && (priorityFilter === "All" || ticket.priority === priorityFilter);
  }), [tickets, search, statusFilter, priorityFilter]);

  async function createTicket(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(`${API}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not create ticket.");
      setTickets(current => [data, ...current]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateTicket(id, updates) {
    try {
      const response = await fetch(`${API}/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Update failed.");
      setTickets(current => current.map(ticket => ticket.id === id ? data : ticket));
      setSelected(current => current?.id === id ? data : current);
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTicket(id) {
    if (!window.confirm(`Delete ticket ${id}? This cannot be undone.`)) return;
    try {
      const response = await fetch(`${API}/tickets/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete ticket.");
      setTickets(current => current.filter(ticket => ticket.id !== id));
      setSelected(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">S</span><span>supportflow</span></div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="nav-item active"><span>▦</span> Overview</div>
        <div className="nav-item"><span>◷</span> All tickets <span className="nav-count">{tickets.length}</span></div>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Need a hand?</strong>
            <p>Keep every customer conversation moving.</p>
          </div>
          <div className="profile">
            <div className="avatar">KP</div>
            <div><strong>Support Admin</strong><small>Workspace owner</small></div>
            <span className="profile-dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div>
          <div className="topbar-right"><span className="live-dot"></span> All systems operational <span className="top-avatar">KP</span></div>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">MONDAY, YOUR SUPPORT OVERVIEW</div>
            <h1>Good to see you <span>✦</span></h1>
            <p>Here’s what’s happening with your customer support today.</p>
          </div>
          <button className="primary-btn" onClick={() => setShowForm(true)}>＋ Create ticket</button>
        </section>

        {error && <div className="error-banner">{error}<button onClick={() => setError("")}>×</button></div>}

        <section className="stats-grid">
          <StatCard label="Total tickets" value={counts.total} note="Across all conversations" icon="▤" tone="purple" />
          <StatCard label="Open tickets" value={counts.open} note="Waiting for a response" icon="◷" tone="orange" />
          <StatCard label="In progress" value={counts.progress} note="Currently being handled" icon="↗" tone="blue" />
          <StatCard label="Resolved" value={counts.resolved} note="Successfully closed" icon="✓" tone="green" />
        </section>

        <section className="ticket-panel">
          <div className="panel-heading">
            <div><h2>Recent tickets</h2><p>Track and manage customer requests.</p></div>
            <span className="ticket-total">{visibleTickets.length} tickets</span>
          </div>
          <div className="toolbar">
            <div className="search-box"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tickets..." /></div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="All">All statuses</option><option>Open</option><option>In Progress</option><option>Resolved</option>
            </select>
            <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
              <option value="All">All priorities</option><option>High</option><option>Medium</option><option>Low</option>
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead><tr><th>TICKET</th><th>CUSTOMER</th><th>SUBJECT</th><th>PRIORITY</th><th>STATUS</th><th>UPDATED</th><th></th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan="7" className="empty-state">Loading tickets...</td></tr> :
                  visibleTickets.length === 0 ? <tr><td colSpan="7" className="empty-state">No tickets match your filters.</td></tr> :
                  visibleTickets.map(ticket => (
                    <tr key={ticket.id} onClick={() => setSelected(ticket)} className="ticket-row">
                      <td className="ticket-id">{ticket.id}</td>
                      <td><div className="customer-cell"><span className="customer-avatar">{ticket.customer.split(" ").map(x => x[0]).slice(0,2).join("").toUpperCase()}</span><span><strong>{ticket.customer}</strong><small>{ticket.email}</small></span></div></td>
                      <td><span className="subject">{ticket.subject}</span><small className="category">{ticket.category}</small></td>
                      <td><span className={`priority ${ticket.priority.toLowerCase()}`}><i></i>{ticket.priority}</span></td>
                      <td><span className={`status ${ticket.status.toLowerCase().replace(" ", "-")}`}>{ticket.status}</span></td>
                      <td className="date-cell">{formatDate(ticket.updatedAt)}</td>
                      <td><button className="more-btn" title="View ticket" onClick={e => { e.stopPropagation(); setSelected(ticket); }}>···</button></td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
          <div className="panel-footer"><span>Showing {visibleTickets.length} of {tickets.length} tickets</span><button onClick={loadTickets}>↻ Refresh</button></div>
        </section>
        <footer className="footer">SupportFlow <span>•</span> Support, made simple.</footer>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowForm(false)}>
        <form className="modal" onSubmit={createTicket}>
          <div className="modal-head"><div><span className="eyebrow">NEW REQUEST</span><h2>Create a ticket</h2></div><button type="button" className="close-btn" onClick={() => setShowForm(false)}>×</button></div>
          <div className="form-grid">
            <label>Customer name<input required value={form.customer} onChange={e => setForm({...form, customer:e.target.value})} placeholder="e.g. Priya Sharma" /></label>
            <label>Email address<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="customer@email.com" /></label>
            <label className="full">Subject<input required value={form.subject} onChange={e => setForm({...form, subject:e.target.value})} placeholder="Briefly describe the issue" /></label>
            <label>Category<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}><option>General</option><option>Account</option><option>Billing</option><option>Technical</option><option>Feature Request</option></select></label>
            <label>Priority<select value={form.priority} onChange={e => setForm({...form, priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label className="full">Description<textarea required rows="4" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Add details about the customer's request..." /></label>
          </div>
          <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving ? "Creating..." : "Create ticket"}</button></div>
        </form>
      </div>}

      {selected && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setSelected(null)}>
        <div className="modal detail-modal">
          <div className="modal-head"><div><span className="eyebrow">{selected.id}</span><h2>{selected.subject}</h2></div><button className="close-btn" onClick={() => setSelected(null)}>×</button></div>
          <div className="detail-customer"><div className="customer-avatar large">{selected.customer.split(" ").map(x => x[0]).slice(0,2).join("").toUpperCase()}</div><div><strong>{selected.customer}</strong><small>{selected.email}</small></div></div>
          <p className="detail-description">{selected.description}</p>
          <div className="detail-meta"><div><small>Priority</small><strong>{selected.priority}</strong></div><div><small>Category</small><strong>{selected.category}</strong></div><div><small>Created</small><strong>{formatDate(selected.createdAt)}</strong></div></div>
          <label className="status-control">Update status<select value={selected.status} onChange={e => updateTicket(selected.id, {status:e.target.value})}><option>Open</option><option>In Progress</option><option>Resolved</option></select></label>
          <div className="modal-actions"><button className="danger-btn" onClick={() => deleteTicket(selected.id)}>Delete ticket</button><button className="primary-btn" onClick={() => setSelected(null)}>Done</button></div>
        </div>
      </div>}
    </div>
  );
}

function StatCard({label, value, note, icon, tone}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}

export default App;
