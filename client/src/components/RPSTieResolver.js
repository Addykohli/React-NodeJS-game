import React, { useState, useEffect, useRef, useMemo } from 'react';
import cash500 from '../assets/cash500.png';
import cash1000 from '../assets/cash1000.png';
import cash5000 from '../assets/cash5000.png';
import cash10000 from '../assets/cash10000.png';
import cashBehind from '../assets/cashBehind.png';

const cashAmounts = [
  { amount: 500, image: cash500 },
  { amount: 1000, image: cash1000 },
  { amount: 5000, image: cash5000 },
  { amount: 10000, image: cash10000 }
];

const RPSTieResolver = ({ maxAmount, gameId, tiedPlayerId, tiedPlayerName, socket, onResolved }) => {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [revealedAmount, setRevealedAmount] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  const onResolvedRef = useRef(onResolved);
  const timersRef = useRef([]);
  const hasEmittedRef = useRef(false);

  useEffect(() => {
    onResolvedRef.current = onResolved;
  }, [onResolved]);

  // Shuffle cards once per tie (per tied player), not on every re-render.
  const availableAmounts = useMemo(() => {
    const filtered = cashAmounts.filter(card => card.amount <= maxAmount);
    // Always show at least one bill when the tied player has any money (< 500 included).
    const base = filtered.length > 0
      ? filtered
      : [{ amount: maxAmount, image: cash500 }];
    return [...base].sort(() => Math.random() - 0.5);
  }, [maxAmount, gameId, tiedPlayerId]);

  useEffect(() => {
    const t = setTimeout(() => setHasEntered(true), 100);
    timersRef.current.push(t);
    return () => {
      timersRef.current.forEach(id => clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const schedule = (fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
    return id;
  };

  const handleCashClick = (index) => {
    if (selectedIndex !== null || !availableAmounts[index] || hasEmittedRef.current) {
      return;
    }

    const amount = Math.min(availableAmounts[index].amount, maxAmount);
    setSelectedIndex(index);
    setRevealedAmount(amount);

    schedule(() => {
      setShowAll(true);

      schedule(() => {
        hasEmittedRef.current = true;
        socket.emit('stonePaperScissorsTieAmount', {
          gameId,
          amount,
          tiedPlayerId
        });

        schedule(() => {
          setIsExiting(true);

          schedule(() => {
            setIsActive(false);
            if (onResolvedRef.current) onResolvedRef.current();
          }, 1000);
        }, 500);
      }, 3000);
    }, 3000);
  };

  if (maxAmount <= 0 || !isActive) return null;

  return (
    <div style={{
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '16px',
      padding: '24px 28px',
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      borderRadius: '16px',
      border: '2px solid rgba(255, 255, 255, 0.25)',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6)'
    }}>
      <div style={{
        color: '#fff',
        fontSize: '1.4em',
        textAlign: 'center',
        fontWeight: 'bold'
      }}>
        Tie with {tiedPlayerName}! Pick a bill to draw:
      </div>
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        gap: '20px',
        padding: '10px'
      }}>
        {availableAmounts.map((card, index) => {
          const isSelected = index === selectedIndex;
          const currentImage = (isSelected || showAll) ? card.image : cashBehind;

          return (
            <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <img
                src={currentImage}
                alt={isSelected || showAll ? `Cash ${card.amount}` : 'Face-down bill'}
                onClick={() => handleCashClick(index)}
                style={{
                  cursor: selectedIndex === null ? 'pointer' : 'default',
                  width: '150px',
                  height: '220px',
                  objectFit: 'contain',
                  transform: `translateY(${hasEntered ? '0' : '-100vh'}) ${
                    isExiting ? `translateY(${isSelected ? '100vh' : '-100vh'})` : ''
                  }`,
                  transition: 'transform 1s ease',
                  position: 'relative'
                }}
              />
              {(isSelected || showAll) && (
                <div style={{ color: '#4CAF50', fontWeight: 'bold', fontSize: '1.1em' }}>
                  ${card.amount.toLocaleString()}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {selectedIndex !== null && revealedAmount !== null && (
        <div style={{ color: '#4CAF50', fontSize: '1.2em', fontWeight: 'bold', textAlign: 'center' }}>
          You drew ${revealedAmount.toLocaleString()} from {tiedPlayerName}!
        </div>
      )}
    </div>
  );
};

export default RPSTieResolver;
