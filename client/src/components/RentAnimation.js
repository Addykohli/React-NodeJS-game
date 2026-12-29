import React, { useEffect, useState } from 'react';
import cash500 from '../assets/cash500.png';
import cash1000 from '../assets/cash1000.png';
import cash5000 from '../assets/cash5000.png';
import cash10000 from '../assets/cash10000.png';
import './RentAnimation.css';

const getCashImage = (amount) => {
  if (amount >= 10000) return cash10000;
  if (amount >= 5000) return cash5000;
  if (amount >= 1000) return cash1000;
  return cash500;
};

const RentAnimation = () => {
  const [animations, setAnimations] = useState([]);

  useEffect(() => {
    const handleRentAnimation = (event) => {
      const { payerSocketId, ownerSocketId, amount } = event.detail || {};
      if (!payerSocketId || !ownerSocketId || payerSocketId === ownerSocketId) return;

      const payerEl = document.querySelector(`[data-player-socket-id="${CSS.escape(payerSocketId)}"]`);
      const ownerEl = document.querySelector(`[data-player-socket-id="${CSS.escape(ownerSocketId)}"]`);
      if (!payerEl || !ownerEl) return;

      const fromRect = payerEl.getBoundingClientRect();
      const toRect = ownerEl.getBoundingClientRect();

      const fromX = fromRect.left + fromRect.width / 2;
      const fromY = fromRect.top + fromRect.height / 2;
      const toX = toRect.left + toRect.width / 2;
      const toY = toRect.top + toRect.height / 2;

      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const anim = {
        id,
        fromX,
        fromY,
        midDx: centerX - fromX,
        midDy: centerY - fromY,
        endDx: toX - fromX,
        endDy: toY - fromY,
        amount: Number(amount) || 0,
        cashImg: getCashImage(Number(amount) || 0)
      };

      setAnimations(prev => [...prev, anim]);

      setTimeout(() => {
        setAnimations(prev => prev.filter(item => item.id !== id));
      }, 3000);
    };

    window.addEventListener('rentPaidAnimation', handleRentAnimation);
    return () => window.removeEventListener('rentPaidAnimation', handleRentAnimation);
  }, []);

  if (animations.length === 0) return null;

  return (
    <div className="rent-animation-layer" aria-hidden="true">
      {animations.map(anim => (
        <React.Fragment key={anim.id}>
          {[0, 180, 360].map((delay, idx) => (
            <img
              key={`${anim.id}-bill-${idx}`}
              src={anim.cashImg}
              alt=""
              className="rent-cash-bill"
              style={{
                left: `${anim.fromX}px`,
                top: `${anim.fromY}px`,
                animationDelay: `${delay}ms`,
                '--mid-dx': `${anim.midDx}px`,
                '--mid-dy': `${anim.midDy}px`,
                '--end-dx': `${anim.endDx}px`,
                '--end-dy': `${anim.endDy}px`
              }}
            />
          ))}
          {anim.amount > 0 && (
            <div
              className="rent-cash-amount"
              style={{
                left: `${anim.fromX}px`,
                top: `${anim.fromY - 32}px`,
                animationDelay: '120ms',
                '--mid-dx': `${anim.midDx}px`,
                '--mid-dy': `${anim.midDy}px`,
                '--end-dx': `${anim.endDx}px`,
                '--end-dy': `${anim.endDy}px`
              }}
            >
              ${anim.amount.toLocaleString()}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default RentAnimation;
