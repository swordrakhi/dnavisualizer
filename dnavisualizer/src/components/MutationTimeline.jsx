import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

const MutationTimeline = ({ mutations, historyData, sequence }) => {
  const timelineRef = useRef(null);
  const [selectedMutation, setSelectedMutation] = useState(null);
  const [hoveredMutation, setHoveredMutation] = useState(null);
  const [mutationDetails, setMutationDetails] = useState(null);

  useEffect(() => {
    if (!mutations || mutations.length === 0 || !timelineRef.current) return;

    const svg = d3.select(timelineRef.current);
    const width = 900;
    const height = 300;
    const margin = { top: 40, right: 30, bottom: 100, left: 120 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const maxGen = d3.max(mutations, d => d.generation) || 1;
    const xScale = d3.scaleLinear()
      .domain([-0.5, maxGen + 0.5])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleBand()
      .domain(mutations.map(d => d.gene))
      .range([0, height - margin.top - margin.bottom])
      .padding(0.7);

    
    g.append('line')
      .attr('x1', 0)
      .attr('x2', width - margin.left - margin.right)
      .attr('y1', (height - margin.top - margin.bottom) / 2)
      .attr('y2', (height - margin.top - margin.bottom) / 2)
      .attr('stroke', '#475569')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4');

    
    for (let i = 0; i <= maxGen; i++) {
      g.append('line')
        .attr('x1', xScale(i))
        .attr('x2', xScale(i))
        .attr('y1', (height - margin.top - margin.bottom) / 2 - 5)
        .attr('y2', (height - margin.top - margin.bottom) / 2 + 5)
        .attr('stroke', '#64748b')
        .attr('stroke-width', 1);
    }

    const circles = g.selectAll('circle.mutation')
      .data(mutations, d => d.gene)
      .enter()
      .append('g')
      .attr('class', 'mutation-group');

    circles.append('circle')
      .attr('class', 'mutation')
      .attr('cx', d => xScale(d.generation))
      .attr('cy', d => yScale(d.gene) + yScale.bandwidth() / 2)
      .attr('r', 0)
      .attr('fill', d => d.pathogenic ? (d.frequency > 0.5 ? '#dc2626' : '#ef4444') : '#3b82f6')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-width', 2)
      .attr('opacity', 0.8)
      .attr('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        setHoveredMutation(d.gene);
        setMutationDetails(d);

        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 14)
          .attr('stroke-width', 3);

        g.select(`.label-${d.gene.replace(/\s+/g, '-')}`)
          .transition()
          .duration(200)
          .attr('font-size', '13px')
          .attr('font-weight', '900')
          .attr('fill', '#fbbf24');
      })
      .on('mouseleave', function(event, d) {
        setHoveredMutation(null);

        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', selectedMutation === d.gene ? 12 : 8)
          .attr('stroke-width', selectedMutation === d.gene ? 3 : 2);

        g.select(`.label-${d.gene.replace(/\s+/g, '-')}`)
          .transition()
          .duration(200)
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .attr('fill', '#fbbf24');
      })
      .on('click', function(event, d) {
        const isSelected = selectedMutation === d.gene;
        setSelectedMutation(isSelected ? null : d.gene);
        if (!isSelected) setMutationDetails(d);
      });

    g.selectAll('circle.mutation')
      .transition()
      .delay((d, i) => i * 100)
      .duration(600)
      .attr('r', 8);

    const labels = circles.append('text')
      .attr('class', d => `label-${d.gene.replace(/\s+/g, '-')}`)
      .attr('x', d => xScale(d.generation))
      .attr('y', d => yScale(d.gene) - 28)
      .attr('text-anchor', 'middle')
      .attr('fill', '#fbbf24')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('opacity', 0)
      .text(d => d.gene)
      .style('pointer-events', 'none');

    labels
      .transition()
      .delay((d, i) => i * 100 + 200)
      .duration(400)
      .attr('opacity', 1);

    circles.append('rect')
      .attr('x', d => xScale(d.generation) - 8)
      .attr('y', d => yScale(d.gene) + yScale.bandwidth() / 2 + 18)
      .attr('width', 16)
      .attr('height', 0)
      .attr('fill', d => d.pathogenic ? '#ef4444' : '#60a5fa')
      .attr('opacity', 0.4)
      .attr('rx', 2)
      .transition()
      .delay((d, i) => i * 100 + 300)
      .duration(600)
      .attr('height', d => (d.frequency || 0.5) * 40);

    circles.append('text')
      .attr('x', d => xScale(d.generation))
      .attr('y', d => yScale(d.gene) + yScale.bandwidth() / 2 + 68)
      .attr('text-anchor', 'middle')
      .attr('font-size', '9px')
      .attr('fill', '#94a3b8')
      .attr('opacity', 0)
      .text(d => d.pathogenic ? 'Pathogenic' : 'Benign')
      .transition()
      .delay((d, i) => i * 100 + 400)
      .duration(400)
      .attr('opacity', 1);

    g.append('g')
      .attr('transform', `translate(0, ${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(Math.min(6, maxGen + 1)).tickFormat(d => `Gen ${Math.round(d)}`))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end');

    g.append('text')
      .attr('x', (width - margin.left - margin.right) / 2)
      .attr('y', height - margin.top - margin.bottom + 70)
      .style('text-anchor', 'middle')
      .style('fill', '#cbd5e1')
      .style('font-size', '11px')
      .style('font-weight', 'bold')
      .text('Tumor Generation');

    
    g.append('g')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', 0 - margin.left + 25)
      .attr('x', 0 - (height - margin.top - margin.bottom) / 2)
      .style('text-anchor', 'middle')
      .style('fill', '#cbd5e1')
      .style('font-size', '11px')
      .style('font-weight', 'bold')
      .text('Cancer-Associated Genes');

  }, [mutations, historyData, selectedMutation]);

  return (
    <div className="mutation-timeline-container">
      <div className="mutation-header">
        <h3>Mutation Acquisition Timeline</h3>
        <div className="header-stats">
          <span className="stat-badge">{mutations.length} mutations detected</span>
          <span className="stat-badge">{sequence?.length || 0} bp sequence</span>
        </div>
      </div>

      <svg ref={timelineRef} width={900} height={300} style={{
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'block',
        margin: '1rem auto 0'
      }} />

      {mutationDetails && (
        <div className="mutation-details-panel">
          <div className="details-grid">
            <div className="details-item">
              <span className="details-label">Gene Name</span>
              <span className="details-value highlighted">{mutationDetails.gene}</span>
            </div>
            <div className="details-item">
              <span className="details-label">Generation</span>
              <span className="details-value">{mutationDetails.generation}</span>
            </div>
            <div className="details-item">
              <span className="details-label">Frequency</span>
              <span className="details-value">{Math.round(mutationDetails.frequency * 100)}%</span>
            </div>
            <div className="details-item">
              <span className="details-label">Pathogenicity</span>
              <span className="details-value">{mutationDetails.pathogenic ? 'Pathogenic' : 'Benign'}</span>
            </div>
          </div>
          <div className="details-item" style={{ marginBottom: '0.5rem' }}>
            <span className="details-label">Description</span>
            <span className="details-value">{mutationDetails.description}</span>
          </div>
          <div className="details-item">
            <span className="details-label">Chromosome & Position</span>
            <span className="details-value">Chr{mutationDetails.chromosome}: {mutationDetails.start}-{mutationDetails.end} bp</span>
          </div>
          {mutationDetails.sequenceSnippet && (
            <div className="sequence-snippet">
              <strong>Sequence Snippet:</strong>
              <div style={{ marginTop: '0.5rem', fontWeight: 'normal' }}>
                {mutationDetails.sequenceSnippet}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MutationTimeline;