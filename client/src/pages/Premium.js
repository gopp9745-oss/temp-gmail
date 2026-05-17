import React, { useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

function Premium() {
  const { user } = useContext(AuthContext);

  const handleUpgrade = async () => {
    try {
      const response = await axios.post('/api/payments/create-checkout-session', {
        priceId: 'price_xxx' // Replace with actual Stripe price ID
      });
      
      if (response.data.url) {
        window.location.href = response.data.url;
      }
    } catch (err) {
      alert('Ошибка создания платежа. Попробуйте позже.');
    }
  };

  const features = [
    {
      icon: '📧',
      title: '10 email адресов',
      description: 'Создавайте до 10 временных почт одновременно'
    },
    {
      icon: '⏰',
      title: '7 дней жизни',
      description: 'Каждый email работает целую неделю'
    },
    {
      icon: '✉️',
      title: 'Безлимитные письма',
      description: 'Получайте сколько угодно сообщений'
    },
    {
      icon: '🎯',
      title: 'Кастомные имена',
      description: 'Выбирайте нужные имена для ваших email'
    },
    {
      icon: '🚀',
      title: 'Приоритетная поддержка',
      description: 'Быстрая помощь в любое время'
    },
    {
      icon: '🔒',
      title: 'Расширенная безопасность',
      description: 'Дополнительное шифрование данных'
    }
  ];

  return (
    <div className="premium-page">
      <div className="container">
        <h1 className="page-title">Premium подписка</h1>

        {user.role === 'premium' ? (
          <div className="card premium-active">
            <h2>🎉 У вас активен Premium!</h2>
            <p>Спасибо за подписку. Наслаждайтесь всеми преимуществами.</p>
          </div>
        ) : (
          <>
            <div className="premium-card">
              <h2>👑 Upgrade до Premium</h2>
              <p className="price">5$/месяц</p>
              <p className="price-sub">или 50$/год (экономия 20%)</p>
            </div>

            <div className="premium-features">
              {features.map((feature, index) => (
                <div key={index} className="feature">
                  <div className="feature-icon">{feature.icon}</div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              ))}
            </div>

            <div className="pricing-cards">
              <div className="pricing-card">
                <h3>Месяц</h3>
                <p className="price">$5</p>
                <p className="period">в месяц</p>
                <ul className="pricing-features">
                  <li>✓ 10 email адресов</li>
                  <li>✓ 7 дней жизни email</li>
                  <li>✓ Безлимитные письма</li>
                  <li>✓ Приоритетная поддержка</li>
                </ul>
                <button onClick={handleUpgrade} className="btn btn-premium btn-full">
                  Выбрать
                </button>
              </div>

              <div className="pricing-card popular">
                <div className="popular-badge">Популярный</div>
                <h3>Год</h3>
                <p className="price">$50</p>
                <p className="period">в год</p>
                <p className="savings">Экономия $10!</p>
                <ul className="pricing-features">
                  <li>✓ 10 email адресов</li>
                  <li>✓ 7 дней жизни email</li>
                  <li>✓ Безлимитные письма</li>
                  <li>✓ Приоритетная поддержка</li>
                  <li>✓ Все преимущества месяца</li>
                </ul>
                <button onClick={handleUpgrade} className="btn btn-premium btn-full">
                  Выбрать
                </button>
              </div>
            </div>

            <div className="faq">
              <h2>Частые вопросы</h2>
              <div className="faq-item">
                <h3>Как отменить подписку?</h3>
                <p>Вы можете отменить подписку в любое время в настройках аккаунта.</p>
              </div>
              <div className="faq-item">
                <h3>Можно ли вернуть деньги?</h3>
                <p>Да, мы предоставляем полный возврат средств в течение 14 дней.</p>
              </div>
              <div className="faq-item">
                <h3>Какие способы оплаты?</h3>
                <p>Принимаем все основные карты: Visa, MasterCard, American Express.</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Premium;
