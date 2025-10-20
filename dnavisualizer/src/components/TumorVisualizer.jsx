import React, { useRef, useEffect, useState } from 'react';

// DNA to visual properties (example mutation logic)
const mapDNAtoTumorProperties = (dna, mutationRate = 0, carcinogenLevel = 0) => {
  const length = dna.length;
  const gcContent = (dna.match(/[GC]/gi) || []).length / length;
  const mutations = (dna.match(/[^ACGT]/gi) || []).length;

  const distortionFactor = mutations * 2 + mutationRate * 0.5 + carcinogenLevel * 0.3;

  return {
    radius: 50 + length % 50,
    color: `hsl(${gcContent * 360}, 80%, 60%)`,
    distortion: distortionFactor,
  };
};

const TumorVisualizer = ({ dna }) => {
  const canvasRef = useRef(null);
  const [props, setProps] = useState(mapDNAtoTumorProperties(dna));

  useEffect(() => {
    setProps(mapDNAtoTumorProperties(dna));
  }, [dna]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let t = 0;

    const drawTumor = () => {
      const { radius, color, distortion } = props;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);

      ctx.beginPath();
      for (let i = 0; i < Math.PI * 2; i += 0.05) {
        const r =
          radius +
          Math.sin(i * distortion + t) * 10 +
          Math.cos(i * distortion * 0.5 + t) * 5;

        const x = Math.cos(i) * r;
        const y = Math.sin(i) * r;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      ctx.restore();
      t += 0.03;
      animationFrameId = requestAnimationFrame(drawTumor);
    };

    drawTumor();

    return () => cancelAnimationFrame(animationFrameId);
  }, [props]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={400}
      style={{ border: '1px solid #ccc', background: '#000' }}
    />
  );
};

export default TumorVisualizer;
