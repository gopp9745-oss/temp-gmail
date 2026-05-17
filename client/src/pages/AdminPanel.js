import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [emails, setEmails] = useState([]);
  const [payments, setPayments] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'stats':
          const statsRes = await axios.get('/api/admin/stats');
          setStats(statsRes.data.stats);
          break;
        case 'users':
          const usersRes = await axios.get('/api/admin/users');
          setUsers(usersRes.data.users);
          break;
        case 'emails':
          const emailsRes = await axios.get('/api/admin/emails');
          setEmails(emailsRes.data.emails);
          break;
        case 'payments':
          const paymentsRes = await axios.get('/api/admin/payments');
          setPayments(paymentsRes.data.payments);
          break;
        default:
          break;
      }
    } catch (err) {
      console.error('Ошибка загрузки данных:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role: newRole });
      loadData();
      alert('Роль обновлена');
    } catch (err) {
      alert('Ошибка обновления роли');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Вы уверены? Это действие нельзя отменить.')) return;
    
    try {
      await axios.delete(`/api/admin/users/${userId}`);
      loadData();
      alert('Пользователь удалён');
    } catch (err) {
      alert('Ошибка удаления');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('ru-RU');
  };

  const getRoleBadge = (role) => {
    const badges = {
      user: 'badge-user',
      premium: 'badge-premium',
      admin: 'badge-admin'
    };
    return badges[role] || badges.user;
  };

  return (
    <div className="admin-panel">
      <div className="container">
        <h1 className="page-title">Панель администратора</h1>

        <div className="admin-tabs">
          <button 
            className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            Статистика
          </button>
          <button 
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Пользователи
          </button>
          <button 
            className={`tab ${activeTab === 'emails' ? 'active' : ''}`}
            onClick={() => setActiveTab('emails')}
          >
            Email
          </button>
          <button 
            className={`tab ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveTab('payments')}
          >
            Платежи
          </button>
        </div>

        {loading ? (
          <div className="loading">Загрузка...</div>
        ) : (
          <>
            {activeTab === 'stats' && stats && (
              <div className="admin-stats">
                <div className="stat-card">
                  <div className="stat-number">{stats.totalUsers}</div>
                  <div className="stat-label">Всего пользователей</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{stats.premiumUsers}</div>
                  <div className="stat-label">Premium</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{stats.activeEmails}</div>
                  <div className="stat-label">Активных email</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{stats.totalMessages}</div>
                  <div className="stat-label">Всего писем</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">${stats.totalRevenue}</div>
                  <div className="stat-label">Выручка</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{stats.totalPayments}</div>
                  <div className="stat-label">Платежей</div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Email</th>
                      <th>Роль</th>
                      <th>Дата регистрации</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`badge ${getRoleBadge(user.role)}`}>
                            {user.role}
                          </span>
                        </td>
                        <td>{formatDate(user.created_at)}</td>
                        <td>
                          <select 
                            value={user.role} 
                            onChange={(e) => updateUserRole(user.id, e.target.value)}
                            className="role-select"
                          >
                            <option value="user">User</option>
                            <option value="premium">Premium</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button 
                            onClick={() => deleteUser(user.id)}
                            className="delete-btn-sm"
                          >
                            Удалить
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'emails' && (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Email адрес</th>
                      <th>Пользователь</th>
                      <th>Создан</th>
                      <th>Истекает</th>
                      <th>Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emails.map(email => (
                      <tr key={email.id}>
                        <td>{email.id}</td>
                        <td>{email.email_address}</td>
                        <td>{email.user_email}</td>
                        <td>{formatDate(email.created_at)}</td>
                        <td>{formatDate(email.expires_at)}</td>
                        <td>
                          <span className={`badge ${email.is_active ? 'badge-user' : 'badge-admin'}`}>
                            {email.is_active ? 'Активен' : 'Деактивен'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Пользователь</th>
                      <th>Сумма</th>
                      <th>Валюта</th>
                      <th>Статус</th>
                      <th>Дата</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(payment => (
                      <tr key={payment.id}>
                        <td>{payment.id}</td>
                        <td>{payment.user_email}</td>
                        <td>${(payment.amount / 100).toFixed(2)}</td>
                        <td>{payment.currency.toUpperCase()}</td>
                        <td>
                          <span className={`badge ${payment.status === 'completed' ? 'badge-premium' : 'badge-user'}`}>
                            {payment.status}
                          </span>
                        </td>
                        <td>{formatDate(payment.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
