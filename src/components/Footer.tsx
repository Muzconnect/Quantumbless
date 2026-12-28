import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer id="footer" className="footer panel">
      <div className="foot-top">
        <div className="foot-brand">
          <div className="name">
            <span className="qb-w">Quantum</span>
            <span className="brandA">b</span>
            <span className="qb-w">less</span>
          </div>
          <div className="foot-motto">
            Персональный квантовый генератор гармонии, сакральных кодов и осознанности.
          </div>
        </div>
        <div className="foot-stats" id="footStats">
          <div><span className="fsk">Всего сгенерировано кодов:</span> <b id="fStatCodes">12 840+</b></div>
          <div><span className="fsk">Квантов блага в поле:</span> <b id="fStatQuanta">342 900+</b></div>
          <div><span className="fsk">Статус ноосферы:</span> <b style={{ color: '#46c39d' }}>КОГЕРЕНТНА</b></div>
        </div>
      </div>
      <div className="foot-bot">
        <div>© 2026 Quantumbless v5.3 · Квантовая платформа самопознания и гармонизации реальности. Все права защищены.</div>
        <div className="foot-links">
          <a href="#referralSec">Партнёрская программа (20%)</a>
          <button type="button" className="foot-btn-link" id="btnFootSub">Подписка Pro (777 ₽)</button>
          <button type="button" className="foot-btn-link" id="btnFootTerms">Пользовательское соглашение & Оферта</button>
          <a href="#termSec">Терминал</a>
          <a href="#matrixSec">Матрица</a>
          <button type="button" className="foot-btn-link" id="btnFootWisdom">Послание дня</button>
        </div>
      </div>
    </footer>
  );
};
