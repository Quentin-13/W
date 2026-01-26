import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Euro,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  Settings,
  CreditCard,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { partnersAPI, bookingsAPI } from '../services/api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, isPartner, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isPartner) {
      navigate('/login');
    }
  }, [authLoading, isPartner, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) return;

      try {
        const [statsData, bookingsData] = await Promise.all([
          partnersAPI.getStats(user.id),
          bookingsAPI.getPartnerBookings(),
        ]);
        setStats(statsData);
        setBookings(bookingsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchData();
    }
  }, [user?.id]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await bookingsAPI.updateStatus(bookingId, newStatus);
      setBookings(bookings.map(b =>
        b.id === bookingId ? { ...b, status: newStatus } : b
      ));
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="loading-container" style={{ minHeight: '80vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  const statusColors = {
    confirmed: { bg: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', label: 'Confirmée' },
    completed: { bg: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', label: 'Terminée' },
    cancelled: { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', label: 'Annulée' },
    'no-show': { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', label: 'Non-venue' },
  };

  const chartData = stats?.monthlyStats || [];

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="business-avatar">
            {user?.businessName?.charAt(0)}
          </div>
          <div className="business-info">
            <h3>{user?.businessName}</h3>
            <span className="plan-badge">{user?.subscriptionPlan}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={20} />
            Vue d'ensemble
          </button>
          <button
            className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <CalendarDays size={20} />
            Réservations
          </button>
          <button
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 size={20} />
            Analytics
          </button>
          <button
            className={`nav-item ${activeTab === 'billing' ? 'active' : ''}`}
            onClick={() => setActiveTab('billing')}
          >
            <CreditCard size={20} />
            Facturation
          </button>
          <button
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={20} />
            Paramètres
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {activeTab === 'overview' && (
          <div className="dashboard-content">
            <div className="content-header">
              <h1>Bonjour, {user?.businessName}</h1>
              <p>Voici un aperçu de votre activité</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
                  <CalendarDays size={24} />
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats?.totalBookings || 0}</span>
                  <span className="stat-label">Réservations totales</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)' }}>
                  <CheckCircle2 size={24} />
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats?.completedBookings || 0}</span>
                  <span className="stat-label">Terminées</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'rgba(249, 115, 22, 0.1)', color: 'var(--secondary)' }}>
                  <Euro size={24} />
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats?.totalRevenue?.toFixed(2) || '0.00'}€</span>
                  <span className="stat-label">Chiffre d'affaires</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
                  <TrendingDown size={24} />
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats?.totalCommission?.toFixed(2) || '0.00'}€</span>
                  <span className="stat-label">Commission à payer</span>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="chart-card">
              <h3>Évolution des réservations</h3>
              <div className="chart-container">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="bookings"
                        stroke="#6366f1"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorBookings)"
                        name="Réservations"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="chart-empty">
                    <p>Pas encore de données à afficher</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="recent-bookings">
              <div className="section-header">
                <h3>Réservations récentes</h3>
                <button className="btn btn-ghost" onClick={() => setActiveTab('bookings')}>
                  Voir tout <ChevronRight size={16} />
                </button>
              </div>
              <div className="bookings-list">
                {bookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="booking-item">
                    <div className="booking-info">
                      <span className="booking-service">{booking.service?.name}</span>
                      <span className="booking-date">
                        {new Date(booking.date).toLocaleDateString('fr-FR')} à {booking.time}
                      </span>
                    </div>
                    <span
                      className="booking-status"
                      style={{
                        background: statusColors[booking.status]?.bg,
                        color: statusColors[booking.status]?.color,
                      }}
                    >
                      {statusColors[booking.status]?.label}
                    </span>
                  </div>
                ))}
                {bookings.length === 0 && (
                  <p className="no-data">Aucune réservation pour le moment</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="dashboard-content">
            <div className="content-header">
              <h1>Réservations</h1>
              <p>Gérez toutes vos réservations</p>
            </div>

            <div className="bookings-table-container">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Date & Heure</th>
                    <th>Personnes</th>
                    <th>Montant</th>
                    <th>Commission</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <strong>{booking.service?.name}</strong>
                      </td>
                      <td>
                        {new Date(booking.date).toLocaleDateString('fr-FR')}
                        <br />
                        <span className="text-muted">{booking.time}</span>
                      </td>
                      <td>{booking.guests}</td>
                      <td>{booking.totalPrice}€</td>
                      <td className="commission-cell">{booking.commissionAmount.toFixed(2)}€</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{
                            background: statusColors[booking.status]?.bg,
                            color: statusColors[booking.status]?.color,
                          }}
                        >
                          {statusColors[booking.status]?.label}
                        </span>
                      </td>
                      <td>
                        {booking.status === 'confirmed' && (
                          <div className="action-buttons">
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => handleStatusChange(booking.id, 'completed')}
                            >
                              <CheckCircle2 size={14} />
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleStatusChange(booking.id, 'no-show')}
                            >
                              <XCircle size={14} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {bookings.length === 0 && (
                <div className="table-empty">
                  <CalendarDays size={48} />
                  <h3>Aucune réservation</h3>
                  <p>Les réservations de vos clients apparaîtront ici</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'billing' && (
          <div className="dashboard-content">
            <div className="content-header">
              <h1>Facturation & Commissions</h1>
              <p>Suivez vos commissions et paiements</p>
            </div>

            <div className="billing-summary">
              <div className="billing-card">
                <div className="billing-header">
                  <h3>Résumé du mois</h3>
                  <span className="billing-period">
                    {new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
                <div className="billing-stats">
                  <div className="billing-stat">
                    <span className="billing-label">Chiffre d'affaires</span>
                    <span className="billing-value">{stats?.totalRevenue?.toFixed(2) || '0.00'}€</span>
                  </div>
                  <div className="billing-stat">
                    <span className="billing-label">Commission ({user?.commissionRate || 5}%)</span>
                    <span className="billing-value commission">-{stats?.totalCommission?.toFixed(2) || '0.00'}€</span>
                  </div>
                  <div className="billing-stat total">
                    <span className="billing-label">Net à percevoir</span>
                    <span className="billing-value">
                      {((stats?.totalRevenue || 0) - (stats?.totalCommission || 0)).toFixed(2)}€
                    </span>
                  </div>
                </div>
              </div>

              <div className="billing-card">
                <div className="billing-header">
                  <h3>Commission en attente</h3>
                </div>
                <div className="pending-commission">
                  <span className="pending-value">{stats?.pendingCommission?.toFixed(2) || '0.00'}€</span>
                  <span className="pending-label">À régler à la fin du mois</span>
                </div>
              </div>
            </div>

            <div className="commission-chart-card">
              <h3>Commission par mois</h3>
              <div className="chart-container">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                        formatter={(value) => [`${value.toFixed(2)}€`, 'Commission']}
                      />
                      <Bar dataKey="commission" fill="#ef4444" radius={[4, 4, 0, 0]} name="Commission" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="chart-empty">
                    <p>Pas encore de données à afficher</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="dashboard-content">
            <div className="content-header">
              <h1>Analytics</h1>
              <p>Analysez les performances de votre établissement</p>
            </div>

            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Taux de conversion</h3>
                <div className="analytics-value">
                  {stats?.completedBookings && stats?.totalBookings
                    ? ((stats.completedBookings / stats.totalBookings) * 100).toFixed(1)
                    : 0}%
                </div>
                <p className="analytics-desc">Réservations terminées / Total</p>
              </div>

              <div className="analytics-card">
                <h3>Panier moyen</h3>
                <div className="analytics-value">
                  {stats?.averageBookingValue?.toFixed(2) || '0.00'}€
                </div>
                <p className="analytics-desc">Par réservation</p>
              </div>

              <div className="analytics-card">
                <h3>Annulations</h3>
                <div className="analytics-value">
                  {stats?.cancelledBookings || 0}
                </div>
                <p className="analytics-desc">Ce mois-ci</p>
              </div>

              <div className="analytics-card">
                <h3>À venir</h3>
                <div className="analytics-value">
                  {stats?.upcomingBookings || 0}
                </div>
                <p className="analytics-desc">Réservations confirmées</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="dashboard-content">
            <div className="content-header">
              <h1>Paramètres</h1>
              <p>Gérez les paramètres de votre établissement</p>
            </div>

            <div className="settings-section">
              <h3>Informations générales</h3>
              <div className="settings-form">
                <div className="form-group">
                  <label>Nom de l'établissement</label>
                  <input
                    type="text"
                    className="form-input"
                    value={user?.businessName || ''}
                    readOnly
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={user?.email || ''}
                    readOnly
                  />
                </div>
                <div className="form-group">
                  <label>Téléphone</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={user?.phone || ''}
                    readOnly
                  />
                </div>
                <div className="form-group">
                  <label>Adresse</label>
                  <input
                    type="text"
                    className="form-input"
                    value={user?.address || ''}
                    readOnly
                  />
                </div>
              </div>
            </div>

            <div className="settings-section">
              <h3>Abonnement actuel</h3>
              <div className="current-plan">
                <div className="plan-info">
                  <span className="plan-name">{user?.subscriptionPlan}</span>
                  <span className="plan-commission">Commission: {user?.commissionRate}%</span>
                </div>
                <button className="btn btn-primary">
                  Changer de formule
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        .dashboard {
          display: flex;
          min-height: calc(100vh - 4rem);
        }

        .dashboard-sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid var(--gray-100);
          padding: 1.5rem;
          flex-shrink: 0;
        }

        @media (max-width: 1024px) {
          .dashboard-sidebar {
            display: none;
          }
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--gray-100);
          margin-bottom: 1.5rem;
        }

        .business-avatar {
          width: 3rem;
          height: 3rem;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          color: white;
          border-radius: var(--radius);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .business-info h3 {
          font-size: 0.9375rem;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .plan-badge {
          font-size: 0.6875rem;
          font-weight: 500;
          padding: 0.125rem 0.5rem;
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
          border-radius: var(--radius-full);
          text-transform: capitalize;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border: none;
          background: transparent;
          border-radius: var(--radius);
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--gray-600);
          cursor: pointer;
          transition: all var(--transition-fast);
          width: 100%;
          text-align: left;
        }

        .nav-item:hover {
          background: var(--gray-50);
          color: var(--gray-900);
        }

        .nav-item.active {
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
        }

        .dashboard-main {
          flex: 1;
          background: var(--gray-50);
          overflow-y: auto;
        }

        .dashboard-content {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .content-header {
          margin-bottom: 2rem;
        }

        .content-header h1 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 0.25rem;
        }

        .content-header p {
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 2rem;
        }

        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }

        .stat-card {
          background: white;
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          box-shadow: var(--shadow-sm);
        }

        .stat-icon {
          width: 3rem;
          height: 3rem;
          border-radius: var(--radius);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-content {
          display: flex;
          flex-direction: column;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--gray-900);
        }

        .stat-label {
          font-size: 0.8125rem;
          color: var(--gray-500);
        }

        .chart-card, .commission-chart-card {
          background: white;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          margin-bottom: 2rem;
          box-shadow: var(--shadow-sm);
        }

        .chart-card h3, .commission-chart-card h3 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .chart-container {
          height: 300px;
        }

        .chart-empty {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gray-400);
        }

        .recent-bookings {
          background: white;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .section-header h3 {
          font-size: 1rem;
          font-weight: 600;
        }

        .bookings-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .booking-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          background: var(--gray-50);
          border-radius: var(--radius);
        }

        .booking-service {
          font-weight: 500;
          display: block;
          margin-bottom: 0.25rem;
        }

        .booking-date {
          font-size: 0.8125rem;
          color: var(--gray-500);
        }

        .booking-status {
          font-size: 0.75rem;
          font-weight: 500;
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-full);
        }

        .no-data {
          text-align: center;
          color: var(--gray-400);
          padding: 2rem;
        }

        /* Bookings Table */
        .bookings-table-container {
          background: white;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
          overflow: hidden;
        }

        .bookings-table {
          width: 100%;
          border-collapse: collapse;
        }

        .bookings-table th {
          text-align: left;
          padding: 1rem;
          background: var(--gray-50);
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--gray-500);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .bookings-table td {
          padding: 1rem;
          border-top: 1px solid var(--gray-100);
          font-size: 0.875rem;
        }

        .text-muted {
          color: var(--gray-500);
          font-size: 0.8125rem;
        }

        .commission-cell {
          color: var(--danger);
          font-weight: 500;
        }

        .status-badge {
          font-size: 0.75rem;
          font-weight: 500;
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-full);
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .btn-sm {
          padding: 0.375rem 0.5rem;
          font-size: 0.75rem;
        }

        .btn-success {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success);
          border: none;
        }

        .btn-danger {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger);
          border: none;
        }

        .table-empty {
          padding: 4rem 2rem;
          text-align: center;
          color: var(--gray-400);
        }

        .table-empty h3 {
          margin: 1rem 0 0.5rem;
          color: var(--gray-600);
        }

        /* Billing */
        .billing-summary {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        @media (max-width: 768px) {
          .billing-summary {
            grid-template-columns: 1fr;
          }
        }

        .billing-card {
          background: white;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
        }

        .billing-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .billing-header h3 {
          font-size: 1rem;
          font-weight: 600;
        }

        .billing-period {
          font-size: 0.8125rem;
          color: var(--gray-500);
          text-transform: capitalize;
        }

        .billing-stats {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .billing-stat {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--gray-100);
        }

        .billing-stat.total {
          border-bottom: none;
          padding-top: 0.5rem;
        }

        .billing-label {
          font-size: 0.875rem;
          color: var(--gray-600);
        }

        .billing-stat.total .billing-label {
          font-weight: 600;
          color: var(--gray-900);
        }

        .billing-value {
          font-size: 1.125rem;
          font-weight: 600;
        }

        .billing-value.commission {
          color: var(--danger);
        }

        .billing-stat.total .billing-value {
          font-size: 1.5rem;
          color: var(--success);
        }

        .pending-commission {
          text-align: center;
          padding: 2rem;
        }

        .pending-value {
          display: block;
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--danger);
          margin-bottom: 0.5rem;
        }

        .pending-label {
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        /* Analytics */
        .analytics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        @media (max-width: 1024px) {
          .analytics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .analytics-card {
          background: white;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          text-align: center;
          box-shadow: var(--shadow-sm);
        }

        .analytics-card h3 {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--gray-500);
          margin-bottom: 0.5rem;
        }

        .analytics-value {
          font-size: 2rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 0.25rem;
        }

        .analytics-desc {
          font-size: 0.75rem;
          color: var(--gray-400);
        }

        /* Settings */
        .settings-section {
          background: white;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          box-shadow: var(--shadow-sm);
        }

        .settings-section h3 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--gray-100);
        }

        .settings-form {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        @media (max-width: 640px) {
          .settings-form {
            grid-template-columns: 1fr;
          }
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .form-group label {
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--gray-700);
        }

        .form-input {
          padding: 0.625rem 1rem;
          font-size: 0.875rem;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          background: var(--gray-50);
        }

        .current-plan {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          background: var(--gray-50);
          border-radius: var(--radius);
        }

        .plan-info {
          display: flex;
          flex-direction: column;
        }

        .plan-name {
          font-size: 1.125rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .plan-commission {
          font-size: 0.8125rem;
          color: var(--gray-500);
        }

        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .spinner {
          width: 2.5rem;
          height: 2.5rem;
          border: 3px solid var(--gray-200);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
