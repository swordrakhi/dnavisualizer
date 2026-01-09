import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
//import '../CompareRuns.css';

const CompareRuns = ({ historyData , runs, setRuns }) => {
  const [run1, setRun1] = useState(null);
  const [run2, setRun2] = useState(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (historyData && historyData.length > 0) {
      setRuns(prev => [...prev, { id: Date.now(), data: historyData, label: `Run ${prev.length + 1}` }]);
    }
  }, []);

  useEffect(() => {
    if (!run1 || !run2 || !chartRef.current) return;

    const svg = d3.select(chartRef.current);
    const width = 900;
    const height = 400;
    const margin = { top: 40, right: 30, bottom: 50, left: 60 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);
    const maxGen = Math.max(run1.data.length, run2.data.length);
    const maxCells = Math.max(
      d3.max(run1.data, d => d.totalCells) || 0,
      d3.max(run2.data, d => d.totalCells) || 0
    );

    const xScale = d3.scaleLinear()
      .domain([0, maxGen])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, maxCells])
      .range([height - margin.top - margin.bottom, 0]);

    g.append('g')
      .attr('transform', `translate(0, ${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('fill', '#94a3b8');

    g.append('g')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('fill', '#94a3b8');

    const line1 = d3.line()
      .x((d, i) => xScale(i))
      .y(d => yScale(d.totalCells));

    g.append('path')
      .datum(run1.data)
      .attr('d', line1)
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 3)
      .attr('fill', 'none')
      .attr('opacity', 0.8);

    const line2 = d3.line()
      .x((d, i) => xScale(i))
      .y(d => yScale(d.totalCells));

    g.append('path')
      .datum(run2.data)
      .attr('d', line2)
      .attr('stroke', '#ec4899')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '5,5')
      .attr('fill', 'none')
      .attr('opacity', 0.8);

    g.selectAll('circle.run1')
      .data(run1.data)
      .enter()
      .append('circle')
      .attr('class', 'run1')
      .attr('cx', (d, i) => xScale(i))
      .attr('cy', d => yScale(d.totalCells))
      .attr('r', 4)
      .attr('fill', '#3b82f6')
      .attr('opacity', 0.7);

    g.selectAll('circle.run2')
      .data(run2.data)
      .enter()
      .append('circle')
      .attr('class', 'run2')
      .attr('cx', (d, i) => xScale(i))
      .attr('cy', d => yScale(d.totalCells))
      .attr('r', 4)
      .attr('fill', '#ec4899')
      .attr('opacity', 0.7);

    const legend = g.append('g')
      .attr('transform', `translate(${width - margin.left - margin.right - 250}, -30)`);

    legend.append('line')
      .attr('x1', 0).attr('x2', 30)
      .attr('y1', 0).attr('y2', 0)
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 40).attr('y', 5)
      .text(run1.label)
      .style('fill', '#cbd5e1')
      .style('font-size', '11px');

    legend.append('line')
      .attr('x1', 0).attr('x2', 30)
      .attr('y1', 20).attr('y2', 20)
      .attr('stroke', '#ec4899')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '5,5');

    legend.append('text')
      .attr('x', 40).attr('y', 25)
      .text(run2.label)
      .style('fill', '#cbd5e1')
      .style('font-size', '11px');
  }, [run1, run2]);

  const removeRun = (id) => {
    const newRuns = runs.filter(r => r.id !== id);
    setRuns(newRuns);
    if (run1?.id === id) setRun1(null);
    if (run2?.id === id) setRun2(null);
  };
      return (
    <div className="compare-runs-container">
      <h3>Compare Simulation Runs</h3>

      <div className="runs-selector">
        <div className="run-selector-group">
          <label>Select Run 1:</label>
          <select
            value={run1?.id || ''}
            onChange={(e) => {
              const selected = runs.find(r => r.id === parseInt(e.target.value));
              setRun1(selected);
            }}
            className="run-select"
          >
            <option value="">-- Choose Run --</option>
            {runs.map(r => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </div>

        <div className="run-selector-group">
          <label>Select Run 2:</label>
          <select
            value={run2?.id || ''}
            onChange={(e) => {
              const selected = runs.find(r => r.id === parseInt(e.target.value));
              setRun2(selected);
            }}
            className="run-select"
          >
            <option value="">-- Choose Run --</option>
            {runs.map(r => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>

      {run1 && run2 && (
        <>
          <svg ref={chartRef} width={900} height={400} style={{
            background: '#1a1b1e',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            marginTop: '1rem',
            display: 'block'
          }} />

          <div className="comparison-stats">
            <div className="stat-comparison">
              <div className="stat-item">
                <span className="stat-label">Run 1 Final Cells</span>
                <span className="stat-value" style={{ color: '#3b82f6' }}>
                  {run1.data[run1.data.length - 1]?.totalCells || 0}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Run 2 Final Cells</span>
                <span className="stat-value" style={{ color: '#ec4899' }}>
                  {run2.data[run2.data.length - 1]?.totalCells || 0}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Difference</span>
                <span className="stat-value">
                  {Math.abs(
                    (run1.data[run1.data.length - 1]?.totalCells || 0) -
                    (run2.data[run2.data.length - 1]?.totalCells || 0)
                  )}
                </span>
              </div>
            </div>

            <div className="tumor-comparison">
              <div className="tumor-item">
                <span className="tumor-label">Run 1 Tumor Cells</span>
                <span className="tumor-value" style={{ color: '#ef4444' }}>
                  {run1.data[run1.data.length - 1]?.tumorCells || 0}
                </span>
              </div>
              <div className="tumor-item">
                <span className="tumor-label">Run 2 Tumor Cells</span>
                <span className="tumor-value" style={{ color: '#ef4444' }}>
                  {run2.data[run2.data.length - 1]?.tumorCells || 0}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="runs-list">
        <h4>Saved Runs</h4>
        {runs.length === 0 ? (
          <p className="no-runs">No runs saved yet. Run a simulation to save.</p>
        ) : (
          <div className="runs-grid">
            {runs.map(run => (
              <div key={run.id} className="run-card">
                <div className="run-header">
                  <span className="run-label">{run.label}</span>
                  <button
                    onClick={() => removeRun(run.id)}
                    className="delete-btn"
                  >
                    ✕
                  </button>
                </div>
                <div className="run-stats">
                  <p>Generations: {run.data.length}</p>
                  <p>Final Cells: {run.data[run.data.length - 1]?.totalCells || 0}</p>
                  <p>Final Mutations: {run.data[run.data.length - 1]?.mutationCount || 0}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default CompareRuns;