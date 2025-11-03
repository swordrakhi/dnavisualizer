import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import '/workspaces/dnavisualizer/dnavisualizer/src/TumorVisualizer.css';

const TumorVisualizer = ({ simulationData }) => {
  const chartRef = useRef(null);
  const pieRef = useRef(null);
  const timelineRef = useRef(null);
  const [historyData, setHistoryData] = useState([]);

  useEffect(() => {
    if (!simulationData) return;

    setHistoryData(prev => {
      const newData = [...prev, simulationData];
      return newData.slice(-50);
    });
  }, [simulationData]);


  useEffect(() => {
    if (historyData.length === 0 || !chartRef.current) return;

    const svg = d3.select(chartRef.current);
    const width = 700;
    const height = 300;
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);


    const xScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.generation) || 1])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => Math.max(d.totalCells, d.tumorCells)) || 1])
      .range([height - margin.top - margin.bottom, 0]);

  
    g.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.1)
      .call(d3.axisLeft(yScale)
        .tickSize(-(width - margin.left - margin.right))
        .tickFormat('')
      );


    g.append('g')
      .attr('transform', `translate(0,${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(10))
      .selectAll('text')
      .style('fill', '#94a3b8');

    g.selectAll('.domain, .tick line')
      .style('stroke', '#475569');


    g.append('g')
      .call(d3.axisLeft(yScale).ticks(8))
      .selectAll('text')
      .style('fill', '#94a3b8');

  
    g.append('text')
      .attr('x', (width - margin.left - margin.right) / 2)
      .attr('y', height - margin.top - margin.bottom + 35)
      .style('text-anchor', 'middle')
      .style('fill', '#cbd5e1')
      .style('font-size', '12px')
      .text('Generation');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(height - margin.top - margin.bottom) / 2)
      .attr('y', -35)
      .style('text-anchor', 'middle')
      .style('fill', '#cbd5e1')
      .style('font-size', '12px')
      .text('Cell Count');


    const totalLine = d3.line()
      .x(d => xScale(d.generation))
      .y(d => yScale(d.totalCells))
      .curve(d3.curveMonotoneX);

    const tumorLine = d3.line()
      .x(d => xScale(d.generation))
      .y(d => yScale(d.tumorCells))
      .curve(d3.curveMonotoneX);


    g.append('path')
      .datum(historyData)
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2.5)
      .attr('d', totalLine);


    g.append('path')
      .datum(historyData)
      .attr('fill', 'none')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2.5)
      .attr('d', tumorLine);

    
    g.selectAll('.dot-total')
      .data(historyData)
      .enter()
      .append('circle')
      .attr('class', 'dot-total')
      .attr('cx', d => xScale(d.generation))
      .attr('cy', d => yScale(d.totalCells))
      .attr('r', 3)
      .attr('fill', '#3b82f6')
      .attr('stroke', '#1e3a8a')
      .attr('stroke-width', 1);

    g.selectAll('.dot-tumor')
      .data(historyData)
      .enter()
      .append('circle')
      .attr('class', 'dot-tumor')
      .attr('cx', d => xScale(d.generation))
      .attr('cy', d => yScale(d.tumorCells))
      .attr('r', 3)
      .attr('fill', '#ef4444')
      .attr('stroke', '#7f1d1d')
      .attr('stroke-width', 1);

  }, [historyData]);

  return (
    <div className="tumor-visualizer-container">
      <h2>Tumor Growth Analytics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Generation</div>
          <div className="stat-value">{simulationData.generation}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Cells</div>
          <div className="stat-value">{simulationData.totalCells}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tumor Cells</div>
          <div className="stat-value tumor">{simulationData.tumorCells}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tumor Percentage</div>
          <div className="stat-value tumor">{simulationData.tumorPercentage}%</div>
        </div>
      </div>

      <div className="charts-container">
        <div className="chart-section">
          <h3>Cell Population Over Time</h3>
          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-line total"></div>
              <span>Total Cells</span>
            </div>
            <div className="legend-item">
              <div className="legend-line tumor"></div>
              <span>Tumor Cells</span>
            </div>
          </div>
          <svg ref={chartRef} width="700" height="300" className="chart-svg" />
        </div>

        <div className="pie-section">
          <h3>Current Cell Distribution</h3>
          <svg ref={pieRef} width="250" height="250" className="pie-svg" />
          <div className="pie-legend">
            <div className="pie-legend-item">
              <div className="pie-color normal"></div>
              <span>Normal: {simulationData.normalCells}</span>
            </div>
            <div className="pie-legend-item">
              <div className="pie-color tumor"></div>
              <span>Tumor: {simulationData.tumorCells}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="timeline-section">
        <h3>Cumulative Mutation Timeline</h3>
        <svg ref={timelineRef} width="700" height="150" className="timeline-svg" />
      </div>
    </div>
  );
};

export default TumorVisualizer;
