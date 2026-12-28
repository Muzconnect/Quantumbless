import React from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const IosGuideModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" style={{ display: 'flex' }}>
      <div className="modal-panel modal-ios">
        <div className="modal-head">
          <h3>📱 Инструкция для iPhone & iPad (iOS)</h3>
          <button className="iconbtn mdl-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body ios-guide-body">
          <div className="ios-step-card">
            <div className="isc-num">1</div>
            <div className="isc-content">
              <div className="isc-title">Как установить приложение на экран «Домой»</div>
              <p className="isc-desc">
                Чтобы открывать Quantumbless в полноэкранном режиме без адреса браузера:
              </p>
              <div className="isc-steps-list">
                <div>① Откройте этот сайт в <strong>Safari</strong> на вашем iPhone.</div>
                <div>② Нажмите кнопку <strong>«Поделиться»</strong> (значок квадрата со стрелкой вверх <span className="ios-share-icon">⎋</span> внизу экрана).</div>
                <div>③ В появившемся меню выберите <strong>«На экран „Домой“»</strong> (<span className="ios-plus-icon">⊞</span>).</div>
                <div>④ Нажмите <strong>«Добавить»</strong> в правом верхнем углу.</div>
              </div>
            </div>
          </div>

          <div className="ios-step-card">
            <div className="isc-num">2</div>
            <div className="isc-content">
              <div className="isc-title">Как скачивать коды и янтры в галерею Фото</div>
              <p className="isc-desc">
                При нажатии на кнопки <strong>«⤓ PNG»</strong> или <strong>«Сохранить постер»</strong>:
              </p>
              <div className="isc-steps-list">
                <div>① Нажмите кнопку скачивания карточки или янтры.</div>
                <div>② На экране откроется готовое изображение высокого разрешения.</div>
                <div>③ <strong>Зажмите пальцем картинку на 1 секунду</strong> и в выпадающем меню выберите <strong>«Сохранить в Фото»</strong>. Картинка сохранится в вашей медиатеке!</div>
              </div>
            </div>
          </div>

          <div className="ios-step-card">
            <div className="isc-num">3</div>
            <div className="isc-content">
              <div className="isc-title">Воспроизведение звука и голоса ИИ в iOS</div>
              <p className="isc-desc">
                Политика безопасности Apple Safari требует первого касания экрана для включения аудио. Нажмите на иконку <strong>🔊</strong> в верхней панели или кнопку <strong>«▶ Прослушать голос»</strong>, чтобы разблокировать сакральные частоты 528 Гц.
              </p>
            </div>
          </div>

          <div className="ios-actions">
            <button className="btn gold w-full" onClick={onClose}>
              ✓ Всё понятно, спасибо!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
