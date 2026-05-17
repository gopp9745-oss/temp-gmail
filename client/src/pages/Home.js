import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home">
      <div className="container">
        <div className="hero-section">
          <h1 className="page-title">Временная почта без регистрации</h1>
          
          <div className="card hero-card">
            <h2>Получайте временные email адреса за секунды</h2>
            <p className="hero-text">
              Создавайте временные почтовые ящики, защищайте свою личную почту от спама.
              Работает как Gmail — просто и удобно!
            </p>
            
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary btn-large">
                Начать бесплатно
              </Link>
              <Link to="/login" className="btn btn-secondary btn-large">
                Войти
              </Link>
            </div>
          </div>

          <div className="premium-features">
            <div className="feature">
              <div className="feature-icon">⚡</div>
              <h3>Мгновенная генерация</h3>
              <p>Создавайте email адреса за секунду без смс и верификации</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🔒</div>
              <h3>Безопасно</h3>
              <p>Ваши данные зашифрованы, письма удаляются автоматически</p>
            </div>
            <div className="feature">
              <div className="feature-icon">📱</div>
              <h3>Удобно</h3>
              <p>Работает на любых устройствах — телефоне, планшете, ПК</p>
            </div>
          </div>

          <div className="cta-section">
            <h2>Готовы попробовать?</h2>
            <p>Присоединяйтесь к тысячам пользователей уже сегодня</p>
            <Link to="/register" className="btn btn-premium btn-large">
              Создать аккаунт бесплатно
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
