import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

const MutationTimeline = ({ mutations, historyData, sequence }) => {
  const timelineRef = useRef(null);
  const [selectedMutation, setSelectedMutation] = useState(null);
  const [hoveredMutation, setHoveredMutation] = useState(null);

  useEffect(() => {
    if (!mutations || mutations.length === 0 || !timelineRef.current) return;

    const svg = d3.select(timelineRef.current);
    const width = 900;
    const height = 200;
    const margin = { top: 40, right: 30, bottom: 60, left: 60 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const xScale = d3.scaleLinear()
      .domain([0, d3.max(mutations, d => d.generation) || 1])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleBand()
      .domain(mutations.map(d => d.gene))
      .range([0, height - margin.top - margin.bottom])
      .padding(0.8);


    g.append('line')
      .attr('x1', 0)
      .attr('x2', width - margin.left - margin.right)
      .attr('y1', (height - margin.top - margin.bottom) / 2)
      .attr('y2', (height - margin.top - margin.bottom) / 2)
      .attr('stroke', '#475569')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4');


    const circles = g.selectAll('circle.mutation')
      .data(mutations, d => d.gene)
      .enter()
      .append('circle')
      .attr('class', 'mutation')
      .attr('cx', d => xScale(d.generation))
      .attr('cy', d => yScale(d.gene) + yScale.bandwidth() / 2)
      .attr('r', 0)
      .attr('fill', d => d.pathogenic ? '#ef4444' : '#60a5fa')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-width', 2)
      .attr('opacity', 0.8)
      .attr('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        setHoveredMutation(d.gene);
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 12)
          .attr('stroke-width', 3);
      })
      .on('mouseleave', function(event, d) {
        setHoveredMutation(null);
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', hoveredMutation === d.gene ? 12 : 8)
          .attr('stroke-width', selectedMutation === d.gene ? 3 : 2);
      })
      .on('click', function(event, d) {
        setSelectedMutation(selectedMutation === d.gene ? null : d.gene);
      });


    circles
      .transition()
      .delay((d, i) => i * 150)
      .duration(500)
      .attr('r', 8);


    const labels = g.selectAll('text.gene-label')
      .data(mutations, d => d.gene)
      .enter()
      .append('text')
      .attr('class', 'gene-label')
      .attr('x', d => xScale(d.generation))
      .attr('y', d => yScale(d.gene) - 25)
      .attr('text-anchor', 'middle')
      .attr('fill', '#fbbf24')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('opacity', 0)
      .text(d => d.gene);

    labels
      .transition()
      .delay((d, i) => i * 150 + 200)
      .duration(400)
      .attr('opacity', 1);


    g.selectAll('rect.frequency')
      .data(mutations, d => d.gene)
      .enter()
      .append('rect')
      .attr('class', 'frequency')
      .attr('x', d => xScale(d.generation) - 6)
      .attr('y', d => yScale(d.gene) + yScale.bandwidth() / 2 + 15)
      .attr('width', 12)
      .attr('height', 0)
      .attr('fill', d => d.pathogenic ? '#ef4444' : '#60a5fa')
      .attr('opacity', 0.4)
      .transition()
      .delay((d, i) => i * 150 + 300)
      .duration(600)
      .attr('height', d => (d.frequency || 0.5) * 30);

    g.append('g')
      .attr('transform', `translate(0, ${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(Math.min(5, mutations.length)))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '11px');


    g.append('text')
      .attr('x', (width - margin.left - margin.right) / 2)
      .attr('y', height - margin.top - margin.bottom + 45)
      .style('text-anchor', 'middle')
      .style('fill', '#cbd5e1')
      .style('font-size', '12px')
      .text('Generation');


    g.append('g')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '11px');

  }, [mutations, historyData]);

  return (
    <div className="mutation-timeline-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3>Mutation Acquisition Timeline</h3>
        <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          {mutations.length} mutations detected
        </div>
      </div>
      
      <svg ref={timelineRef} width={900} height={200} style={{
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'block',
        margin: '0 auto'
      }} />

      {selectedMutation && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: 'rgba(239, 68, 68, 0.1)',
          borderRadius: '8px',
          border: '1px solid #ef4444',
          color: '#e2e8f0'
        }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#fbbf24' }}>
            {selectedMutation} Mutation Details
          </h4>
          <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
            Click on circles to view mutation information
          </p>
        </div>
      )}
    </div>
  );
};

export default MutationTimeline;