import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

const LineageTree = ({ cloneData, historyData }) => {
  const treeRef = useRef(null);
  const [selectedClone, setSelectedClone] = useState(null);
  const [expandedGenerations, setExpandedGenerations] = useState(new Set());

  useEffect(() => {
    if (!cloneData || cloneData.length === 0 || !treeRef.current) return;

    const svg = d3.select(treeRef.current);
    const width = 1000;
    const height = 500;
    const margin = { top: 40, right: 60, bottom: 40, left: 60 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const cloneHierarchy = {
      name: "Root Clone",
      id: "root",
      size: 1,
      generation: 0,
      children: cloneData.map((timepoint, idx) => ({
        name: `Generation ${timepoint.generation}`,
        id: `gen-${timepoint.generation}`,
        generation: timepoint.generation,
        children: timepoint.clones && timepoint.clones.length > 0 
          ? timepoint.clones.map(clone => ({
              name: `Clone ${clone.id}`,
              id: `clone-${clone.id}`,
              size: clone.size || 10,
              mutations: clone.mutations || [],
              color: clone.color,
              generation: timepoint.generation
            }))
          : [{ name: 'No clones', id: `gen-${idx}-empty`, size: 5 }]
      }))
    };

    const root = d3.hierarchy(cloneHierarchy);
    const treeLayout = d3.tree().size([width - margin.left - margin.right - 100, height - margin.top - margin.bottom]);
    treeLayout(root);

    const links = g.selectAll('path.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkHorizontal()
        .x(d => d.y)
        .y(d => d.x))
      .attr('stroke', '#475569')
      .attr('stroke-width', 2)
      .attr('fill', 'none')
      .attr('opacity', 0)
      .transition()
      .duration(800)
      .attr('opacity', 0.6);

    const nodes = g.selectAll('circle.node')
      .data(root.descendants())
      .enter()
      .append('circle')
      .attr('class', 'node')
      .attr('cx', d => d.y)
      .attr('cy', d => d.x)
      .attr('r', d => {
        if (d.data.size) return Math.sqrt(d.data.size) / 1.5;
        return d.children ? 6 : 4;
      })
      .attr('fill', d => d.data.color || '#60a5fa')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-width', 2)
      .attr('opacity', 0)
      .attr('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('stroke-width', 4)
          .attr('r', Math.sqrt(d.data.size || 10) / 1.2);
      })
      .on('mouseleave', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('stroke-width', selectedClone === d.data.id ? 4 : 2)
          .attr('r', Math.sqrt(d.data.size || 10) / 1.5);
      })
      .on('click', function(event, d) {
        setSelectedClone(selectedClone === d.data.id ? null : d.data.id);
      });

    nodes
      .transition()
      .delay((d, i) => i * 50)
      .duration(600)
      .attr('opacity', 1);


    const labels = g.selectAll('text.label')
      .data(root.descendants().filter(d => !d.data.id.includes('empty')))
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('x', d => d.y)
      .attr('y', d => d.x - 20)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '11px')
      .attr('font-weight', '500')
      .attr('opacity', 0)
      .text(d => d.data.name);

    labels
      .transition()
      .delay((d, i) => i * 50 + 200)
      .duration(600)
      .attr('opacity', 1);


    const generations = d3.rollup(root.descendants(), v => d3.extent(v, d => d.x), d => d.data.generation);
    
    generations.forEach((extent, gen) => {
      g.append('rect')
        .attr('class', 'generation-bg')
        .attr('x', -30)
        .attr('y', extent[0] - 20)
        .attr('width', width - margin.left - margin.right - 70)
        .attr('height', extent[1] - extent[0] + 40)
        .attr('fill', gen % 2 === 0 ? 'rgba(99, 102, 241, 0.05)' : 'rgba(139, 92, 246, 0.05)')
        .attr('rx', 6)
        .lower();
    });

  }, [cloneData, selectedClone]);

  return (
    <div className="lineage-tree-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3>Tumor Clone Evolution Tree</h3>
        <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          {cloneData.length} generations tracked
        </div>
      </div>

      <svg ref={treeRef} width={1000} height={500} style={{ 
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'block',
        margin: '0 auto'
      }} />

      {selectedClone && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: 'rgba(99, 102, 241, 0.1)',
          borderRadius: '8px',
          border: '1px solid #6366f1',
          color: '#e2e8f0'
        }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#a5b4fc' }}>
            {selectedClone}
          </h4>
          <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
            Click on nodes for clone characteristics
          </p>
        </div>
      )}
    </div>
  );
};

export default LineageTree;