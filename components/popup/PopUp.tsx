/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// FIX: Added FC to the React import.
import React, { FC } from 'react';
import './PopUp.css';
import { useLocalizationStore } from '../../lib/state';

interface PopUpProps {
  onClose: () => void;
}

const PopUp: React.FC<PopUpProps> = ({ onClose }) => {
  const { t } = useLocalizationStore();
  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <h2>{t('welcomeTitle')}</h2>
        <div className="popup-scrollable-content">
          <p>
            {t('welcomeDesc1')}
          </p>
          <p>{t('welcomeDesc2')}</p>
          <p>{t('getStarted')}</p>
          <ol>
            <li>
              <span className="icon">play_circle</span>
              <div>{t('step1')}</div>
            </li>
            <li>
              <span className="icon">record_voice_over</span>
              <div>{t('step2')}</div>
            </li>
            <li>
              <span className="icon">map</span>
              <div>{t('step3')}</div>
            </li>
            <li>
              <span className="icon">keyboard</span>
              <div>{t('step4')}</div>
            </li>
            <li>
              <span className="icon">tune</span>
              <div>{t('step5')}</div>
            </li>
          </ol>
        </div>
        <button onClick={onClose}>{t('gotItButton')}</button>
      </div>
    </div>
  );
};

export default PopUp;