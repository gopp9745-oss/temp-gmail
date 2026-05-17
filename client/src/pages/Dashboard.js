import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

function Dashboard() {
  const { user } = useContext(AuthContext);
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const maxEmails = user.role === 'premium' ? 10 : 3;

  useEffect(() => {
    loadEmails();
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh && selectedEmail) {
      interval = setInterval(() => {
        refreshMessages(selectedEmail.id);
      }, 10000); // Refresh every 10 seconds
    }
    return () => clearInterval(interval);
  }, [autoRefresh, selectedEmail]);

  const loadEmails = async () => {
    try {
      const response = await axios.get('/api/emails');
      setEmails(response.data.emails);
    } catch (err) {
      setError('Ошибка загрузки email');
    }
  };

  const createEmail = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/api/emails');
      setEmails([response.data.email, ...emails]);
      setSuccess('Email создан успешно!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка создания email');
    } finally {
      setLoading(false);
    }
  };

  const selectEmail = async (email) => {
    setSelectedEmail(email);
    await refreshMessages(email.id);
  };

  const refreshMessages = async (emailId) => {
    try {
      const response = await axios.post(`/api/emails/${emailId}/refresh`);
      setMessages(response.data.messages);
    } catch (err) {
      console.error('Ошибка обновления сообщений');
    }
  };

  const deleteEmail = async (emailId) => {
    if (!window.confirm('Удалить этот email?')) return;

    try {
      await axios.delete(`/api/emails/${emailId}`);
      setEmails(emails.filter(e => e.id !== emailId));
      if (selectedEmail?.id === emailId) {
        setSelectedEmail(null);
        setMessages([]);
      }
      setSuccess('Email удалён');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Ошибка удаления email');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setSuccess('Скопировано!');
    setTimeout(() => setSuccess(''), 2000);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('ru-RU');
  };

  return (
    <div className="dashboard">
      <div className="container">
        <h1 className="page-title">Мои временные Email</h1>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <div className="dashboard-grid">
          {/* Email List */}
          <div className="email-list-section">
            <div className="section-header">
              <h2>Ваши адреса ({emails.length}/{maxEmails})</h2>
              {emails.length < maxEmails && (
                <button 
                  onClick={createEmail} 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Создание...' : '+ Создать'}
                </button>
              )}
            </div>

            {emails.length === 0 ? (
              <div className="empty-state">
                <p>У вас пока нет email адресов</p>
                <button onClick={createEmail} className="btn btn-primary">
                  Создать первый email
                </button>
              </div>
            ) : (
              <div className="email-list">
                {emails.map(email => (
                  <div 
                    key={email.id} 
                    className={`email-item ${selectedEmail?.id === email.id ? 'selected' : ''}`}
                    onClick={() => selectEmail(email)}
                  >
                    <div className="email-info">
                      <span className="email-address">{email.email_address}</span>
                      {email.is_premium && <span className="badge badge-premium">PRO</span>}
                    </div>
                    <div className="email-meta">
                      <span className="email-expires">
                        {formatDate(email.expires_at)}
                      </span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); deleteEmail(email.id); }}
                        className="delete-btn"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {user.role !== 'premium' && emails.length >= maxEmails && (
              <div className="upgrade-notice">
                <p>Достигнут лимит бесплатных email</p>
                <a href="/premium" className="btn btn-premium">
                  Upgrade до Premium
                </a>
              </div>
            )}
          </div>

          {/* Messages Panel */}
          <div className="messages-section">
            {selectedEmail ? (
              <>
                <div className="section-header">
                  <h2>Письма</h2>
                  <button 
                    onClick={() => refreshMessages(selectedEmail.id)}
                    className="btn btn-secondary btn-sm"
                  >
                    🔄 Обновить
                  </button>
                </div>

                <div className="email-display-full">
                  <div className="current-email">
                    <strong>Текущий:</strong> {selectedEmail.email_address}
                    <button 
                      onClick={() => copyToClipboard(selectedEmail.email_address)}
                      className="copy-btn"
                    >
                      📋
                    </button>
                  </div>
                </div>

                <div className="messages-list">
                  {messages.length === 0 ? (
                    <div className="empty-messages">
                      <p>📭 Писем пока нет</p>
                      <p className="hint">Подождите или обновите страницу</p>
                    </div>
                  ) : (
                    messages.map(message => (
                      <div 
                        key={message.id} 
                        className={`message-item ${!message.is_read ? 'unread' : ''}`}
                      >
                        <div className="message-subject">
                          {message.subject || '(без темы)'}
                        </div>
                        <div className="message-from">
                          От: {message.from_address}
                        </div>
                        <div className="message-time">
                          {formatDate(message.received_at)}
                        </div>
                        {message.body && (
                          <div className="message-preview">
                            {message.body.substring(0, 100)}...
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <p>Выберите email чтобы просмотреть письма</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
