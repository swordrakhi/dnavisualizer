import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const MutationTimeline = ({ mutations, historyData }) => {
  const timelineRef = useRef(null);

  useEffect(() => {
    if (!mutations || mutations.length === 0 || !timelineRef.current) return;

    const svg = d3.select(timelineRef.current);
    const width = 700;
    const height = 150;
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const xScale = d3.scaleLinear()
      .domain([0, d3.max(mutations, d => d.generation)])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleBand()
      .domain(mutations.map(d => d.gene))
      .range([0, height - margin.top - margin.bottom])
      .padding(0.5);


    g.append('line')
      .attr('x1', 0)
      .attr('x2', width - margin.left - margin.right)
      .attr('y1', (height - margin.top - margin.bottom) / 2)
      .attr('y2', (height - margin.top - margin.bottom) / 2)
      .attr('stroke', '#475569')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4,4');

 
    g.selectAll('circle.mutation')
      .data(mutations)
      .enter()
      .append('circle')
      .attr('class', 'mutation')
      .attr('cx', d => xScale(d.generation))
      .attr('cy', d => yScale(d.gene) + yScale.bandwidth() / 2)
      .attr('r', 6)
      .attr('fill', d => d.pathogenic ? '#ef4444' : '#60a5fa')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-width', 1);


    g.selectAll('text.gene-label')
      .data(mutations)
      .enter()
      .append('text')
      .attr('class', 'gene-label')
      .attr('x', d => xScale(d.generation))
      .attr('y', d => yScale(d.gene) - 15)
      .attr('text-anchor', 'middle')
      .attr('fill', '#fbbf24')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .text(d => d.gene);

    g.append('g')
      .attr('transform', `translate(0, ${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(5))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');

  }, [mutations, historyData]);

  return (
    <div className="mutation-timeline-container">
      <h3>Mutation Acquisition Timeline</h3>
      <svg ref={timelineRef} width={700} height={150} style={{
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }} />
    </div>
  );
};

export default MutationTimeline;