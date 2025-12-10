import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';

const SimulationReplay = ({ historyData, sequence }) => {
  const [isReplaying, setIsReplaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [replaySpeed, setReplaySpeed] = useState(50);
  const svgRef = useRef(null);
  const animationRef = useRef(null);

  const totalSteps = historyData.length;

  useEffect(() => {
    if (!isReplaying || currentStep >= totalSteps) {
      setIsReplaying(false);
      return;
    }

    const speed = (100 - replaySpeed) * 50 + 200;
    animationRef.current = setTimeout(() => {
      setCurrentStep(prev => prev + 1);
    }, speed);

    return () => clearTimeout(animationRef.current);
  }, [isReplaying, currentStep, replaySpeed, totalSteps]);

  useEffect(() => {
    if (!svgRef.current || !historyData[currentStep]) return;

    const svg = d3.select(svgRef.current);
    const width = 900;
    const height = 400;
    const margin = { top: 40, right: 30, bottom: 50, left: 60 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const currentData = historyData.slice(0, currentStep + 1);

    const xScale = d3.scaleLinear()
      .domain([0, totalSteps])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.totalCells) || 1000])
      .range([height - margin.top - margin.bottom, 0]);

    g.append('g')
      .attr('transform', `translate(0, ${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');

    g.append('g')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');

    const normalLine = d3.line()
      .x((d, i) => xScale(i))
      .y(d => yScale(d.normalCells || 0));

    g.append('path')
      .datum(currentData)
      .attr('d', normalLine)
      .attr('stroke', '#10b981')
      .attr('stroke-width', 3)
      .attr('fill', 'none')
      .attr('opacity', 0.8);

    const tumorLine = d3.line()
      .x((d, i) => xScale(i))
      .y(d => yScale(d.tumorCells || 0));

    g.append('path')
      .datum(currentData)
      .attr('d', tumorLine)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 3)
      .attr('fill', 'none')
      .attr('opacity', 0.8);

    g.selectAll('circle.normal')
      .data(currentData)
      .enter()
      .append('circle')
      .attr('class', 'normal')
      .attr('cx', (d, i) => xScale(i))
      .attr('cy', d => yScale(d.normalCells || 0))
      .attr('r', 4)
      .attr('fill', '#10b981')
      .attr('opacity', 0.7);

    g.selectAll('circle.tumor')
      .data(currentData)
      .enter()
      .append('circle')
      .attr('class', 'tumor')
      .attr('cx', (d, i) => xScale(i))
      .attr('cy', d => yScale(d.tumorCells || 0))
      .attr('r', 4)
      .attr('fill', '#ef4444')
      .attr('opacity', 0.7);

    if (currentData.length > 0) {
      const lastData = currentData[currentData.length - 1];
      const lastIndex = currentData.length - 1;

      g.append('circle')
        .attr('cx', xScale(lastIndex))
        .attr('cy', yScale(lastData.totalCells || 0))
        .attr('r', 8)
        .attr('fill', 'none')
        .attr('stroke', '#fbbf24')
        .attr('stroke-width', 3)
        .attr('opacity', 0.8);
    }

    const legend = g.append('g')
      .attr('transform', `translate(${width - margin.left - margin.right - 200}, -30)`);

    legend.append('line')
      .attr('x1', 0).attr('x2', 30)
      .attr('y1', 0).attr('y2', 0)
      .attr('stroke', '#10b981')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 40).attr('y', 5)
      .text('Normal Cells')
      .style('fill', '#cbd5e1')
      .style('font-size', '11px');

    legend.append('line')
      .attr('x1', 0).attr('x2', 30)
      .attr('y1', 20).attr('y2', 20)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 40).attr('y', 25)
      .text('Tumor Cells')
      .style('fill', '#cbd5e1')
      .style('font-size', '11px');
  }, [currentStep, historyData, totalSteps]);

  const handleReset = () => {
    setIsReplaying(false);
    setCurrentStep(0);
  };

  const handleSliderChange = (e) => {
    const value = parseInt(e.target.value);
    setCurrentStep(value);
    setIsReplaying(false);
  };

  return (
    <div className="simulation-replay-container">
      <h3>Simulation Replay</h3>

      <div className="replay-controls">
        <button
          onClick={() => setIsReplaying(!isReplaying)}
          className="replay-btn play-btn"
        >
          {isReplaying ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={handleReset}
          className="replay-btn reset-btn"
        >
          ⏮ Reset
        </button>

        <div className="speed-control">
          <label>Speed: {replaySpeed}%</label>
          <input
            type="range"
            min="1"
            max="100"
            value={replaySpeed}
            onChange={(e) => setReplaySpeed(parseInt(e.target.value))}
            className="speed-slider"
          />
        </div>
      </div>

      <div className="replay-progress">
        <input
          type="range"
          min="0"
          max={totalSteps - 1}
          value={currentStep}
          onChange={handleSliderChange}
          className="progress-slider"
        />
        <span className="step-counter">Generation {currentStep} / {totalSteps - 1}</span>
      </div>

      <svg ref={svgRef} width={900} height={400} style={{
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        marginTop: '1rem',
        display: 'block'
      }} />

      <div className="replay-info">
        {historyData[currentStep] && (
          <>
            <div className="info-grid">
              <div className="info-box">
                <span className="info-label">Total Cells</span>
                <span className="info-value">{historyData[currentStep].totalCells || 0}</span>
              </div>
              <div className="info-box">
                <span className="info-label">Normal Cells</span>
                <span className="info-value" style={{ color: '#10b981' }}>
                  {historyData[currentStep].normalCells || 0}
                </span>
              </div>
              <div className="info-box">
                <span className="info-label">Tumor Cells</span>
                <span className="info-value" style={{ color: '#ef4444' }}>
                  {historyData[currentStep].tumorCells || 0}
                </span>
              </div>
              <div className="info-box">
                <span className="info-label">Mutations</span>
                <span className="info-value">{historyData[currentStep].mutationCount || 0}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SimulationReplay;