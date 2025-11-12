import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import '/workspaces/dnavisualizer/dnavisualizer/src/TumorVisualizer.css';

const TumorVisualizer = ({ simulationData, historyData, onChildAction, onResetRequest}) => {

  const pieRef = useRef(null);
  const chartRef = useRef(null);
  const timelineRef = useRef(null);
    useEffect(() => {
    if (onResetRequest) {
      pieRef.current = null;
      chartRef.current = null;
      timelineRef.current = null;
    }
  }, [onResetRequest]);
  useEffect(() => {
    if (!simulationData || !pieRef.current) return;

    const svg = d3.select(pieRef.current);
    const width = 250;
    const height = 250;
    const radius = Math.min(width, height) / 2 - 10;


    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const data = [
      { label: 'Normal Cells', value: simulationData.normalCells, color: '#10b981' },
      { label: 'Tumor Cells', value: simulationData.tumorCells, color: '#ef4444' }
    ];

    const pie = d3.pie()
      .value(d => d.value)
      .sort(null);

    const arc = d3.arc()
      .innerRadius(radius * 0.5)
      .outerRadius(radius);

    const arcs = g.selectAll('.arc')
      .data(pie(data))
      .enter()
      .append('g')
      .attr('class', 'arc');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', d => d.data.color)
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 2)
      .style('opacity', 0.9);

    arcs.append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .attr('font-size', '14px')
      .attr('font-weight', 'bold')
      .text(d => d.data.value > 0 ? d.data.value : '');

  }, [simulationData]);

  useEffect(() => {
    if (!historyData || historyData.length === 0 || !chartRef.current) return;

    const svg = d3.select(chartRef.current);
    const width = 700;
    const height = 300;
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.generation)])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.totalCells)])
      .range([height - margin.top - margin.bottom, 0]);
    g.append('g')
      .attr('transform', `translate(0,${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(10))
      .selectAll('text')
      .style('fill', '#94a3b8');

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(5))
      .selectAll('text')
      .style('fill', '#94a3b8');

    g.selectAll('.domain, .tick line')
      .style('stroke', '#475569');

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

const normalLine = d3.line()
      .x(d => xScale(d.generation))
      .y(d => yScale(d.normalCells))
      .curve(d3.curveMonotoneX);

    const tumorLine = d3.line()
      .x(d => xScale(d.generation))
      .y(d => yScale(d.tumorCells))
      .curve(d3.curveMonotoneX);
      const defs = svg.append('defs');
    const normalGradient = defs.append('linearGradient')
      .attr('id', 'normal-line-gradient')
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', width)
      .attr('y2', 0);
    
    normalGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#10b981');
    const normalPath = g.append('path')
      .datum(historyData)
      .attr('class', 'normal-line')
      .attr('fill', 'none')
      .attr('stroke', 'url(#normal-line-gradient)')
      .attr('stroke-width', 3)
      .attr('d', normalLine);
    const normalLength = normalPath.node().getTotalLength();
    normalPath
      .attr('stroke-dasharray', normalLength)
      .attr('stroke-dashoffset', normalLength)
      .transition()
      .duration(1000)
      .attr('stroke-dashoffset', 0);
    const legendContainer = d3.select('.chart-legend');
    legendContainer.html('');
    const legendItems = [
      { label: 'Normal Cells', color: '#10b981' },
      { label: 'Tumor Cells', color: '#ef4444' }
    ];

    legendItems.forEach(item => {
      const legendItem = legendContainer.append('div')
        .attr('class', 'legend-item');

      legendItem.append('div')
        .attr('class', 'legend-line')
        .style('background-color', item.color);

      legendItem.append('span')
        .text(item.label);
    });
    g.append('path')
      .datum(historyData)
      .attr('class', 'tumor-line')
      .attr('fill', 'none')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2)
      .attr('d', tumorLine);
    const focus = g.append('g')
      .style('display', 'none');
    focus.append('circle')
      .attr('class', 'total-circle')
      .attr('r', 4)
      .attr('fill', '#10b981');

    focus.append('circle')
      .attr('class', 'tumor-circle')
      .attr('r', 4)
      .attr('fill', '#ef4444');

    focus.append('line')
      .attr('class', 'hover-line')
      .attr('y1', 0)
      .attr('y2', height - margin.top - margin.bottom)
      .style('stroke', '#475569')
      .style('stroke-dasharray', '3,3');

    const tooltip = d3.select('.tumor-visualizer-container')
      .append('div')
      .attr('class', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background', '#1e293b')
      .style('padding', '8px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none');

    g.append('rect')
      .attr('width', width - margin.left - margin.right)
      .attr('height', height - margin.top - margin.bottom)
      .style('fill', 'none')
      .style('pointer-events', 'all')
      .on('mouseover', () => {
        focus.style('display', null);
        tooltip.style('opacity', 1);
      })
      .on('mouseout', () => {
        focus.style('display', 'none');
        tooltip.style('opacity', 0);
      })
      .on('mousemove', (event) => {
        const mouseX = d3.pointer(event)[0];
        const x0 = xScale.invert(mouseX);
        const bisect = d3.bisector(d => d.generation).left;
        const i = bisect(historyData, x0);
        
        if (historyData[i]) {
          const d = historyData[i];
          focus.select('.hover-line')
            .attr('x1', xScale(d.generation))
            .attr('x2', xScale(d.generation));

          focus.select('.total-circle')
            .attr('cx', xScale(d.generation))
            .attr('cy', yScale(d.totalCells));

          focus.select('.tumor-circle')
            .attr('cx', xScale(d.generation))
            .attr('cy', yScale(d.tumorCells));

          tooltip.html(`Generation: ${d.generation}<br/>
                       Total Cells: ${d.totalCells}<br/>
                       Tumor Cells: ${d.tumorCells}`)
            .style('left', (event.pageX + 10) + 'px')
            .style('top', (event.pageY - 10) + 'px');
        }
      });
    
  }, [historyData]);

    useEffect(() => {
    if (historyData.length === 0 || !timelineRef.current) return;

    const svg = d3.select(timelineRef.current);
    const width = 700;
    const height = 150;
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.generation) || 1])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.mutationCount) || 1])
      .range([height - margin.top - margin.bottom, 0]);

   
    g.append('g')
      .attr('transform', `translate(0,${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(10))
      .selectAll('text')
      .style('fill', '#94a3b8');

    g.selectAll('.domain, .tick line')
      .style('stroke', '#475569');

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(5))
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
      .text('Cumulative Mutations');

    const area = d3.area()
      .x(d => xScale(d.generation))
      .y0(height - margin.top - margin.bottom)
      .y1(d => yScale(d.mutationCount))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(historyData)
      .attr('fill', 'url(#mutation-gradient)')
      .attr('d', area);

    const defs = svg.append('defs');
    const gradient = defs.append('linearGradient')
      .attr('id', 'mutation-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#f59e0b')
      .attr('stop-opacity', 0.8);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#f59e0b')
      .attr('stop-opacity', 0.1);

  }, [historyData]);

  if (!simulationData) {
    return (
      <div className="tumor-visualizer-container">
        <h2>Tumor Growth Analytics</h2>
        <div className="no-data-message">
          Start the simulation to see tumor growth analytics
        </div>
      </div>
    );
  }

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
