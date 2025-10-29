import React from 'react';
function BackgroundParticles() {
  const particles = Array.from({ length: 200 });

  return (
    <div className="dna-particles">
      {particles.map((_, i) => {
        const size = Math.random() * 6 + 4;
        const duration = Math.random() * 8 + 12;
        const delay = Math.random() * 10;
        const color =
          Math.random() > 0.5
            ? 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' 
            : 'radial-gradient(circle, #22c55e 0%, transparent 70%)';

        return (
          <div
            key={i}
            className="dna-particle"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${size}px`,
              height: `${size}px`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              background: color,
              filter: 'blur(0.4px)',
            }}
          />
        );
      })}
    </div>
  );
}

export default React.memo(BackgroundParticles);