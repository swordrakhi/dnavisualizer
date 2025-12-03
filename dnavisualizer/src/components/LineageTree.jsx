import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

const LineageTree = ({ cloneData, historyData }) => {
  const treeRef = useRef(null);
  const [selectedClone, setSelectedClone] = useState(null);
  const [cloneDetails, setCloneDetails] = useState(null);

  useEffect(() => {
    if (!cloneData || cloneData.length === 0 || !treeRef.current) return;

    const svg = d3.select(treeRef.current);
    const width = 1100;
    const height = 600;
    const margin = { top: 60, right: 80, bottom: 60, left: 80 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Build hierarchical clone data with biological realism
    const cloneHierarchy = {
      name: "Founding Clone",
      id: "root",
      size: 1,
      generation: 0,
      mutations: 1,
      fitnessAdvantage: 1.0,
      children: cloneData.map((timepoint) => ({
        name: `Generation ${timepoint.generation}`,
        id: `gen-${timepoint.generation}`,
        generation: timepoint.generation,
        isGeneration: true,
        children: (timepoint.clones && timepoint.clones.length > 0) 
          ? timepoint.clones.map((clone, idx) => {
              // Calculate fitness advantage based on mutation count and clonal dominance
              const fitnessAdvantage = 1.0 + (clone.mutations || 0) * 0.15;
              const dominance = clone.size / (historyData[timepoint.generation]?.tumorCells || 1000);
              
              return {
                name: `Clone ${clone.id.split('-').pop()}`,
                id: clone.id,
                size: clone.size || 10,
                mutations: clone.mutations || 0,
                color: clone.color || '#60a5fa',
                generation: timepoint.generation,
                fitnessAdvantage: fitnessAdvantage.toFixed(2),
                dominance: (dominance * 100).toFixed(1),
                isClone: true
              };
            })
          : []
      }))
    };

    const root = d3.hierarchy(cloneHierarchy);
    const treeLayout = d3.tree()
      .size([width - margin.left - margin.right - 100, height - margin.top - margin.bottom]);
    
    treeLayout(root);

    // Draw links with biological accuracy (thicker for dominant clones)
    g.selectAll('path.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkHorizontal()
        .x(d => d.y)
        .y(d => d.x))
      .attr('stroke', d => {
        // Color links based on target clone's fitness
        if (d.target.data.fitnessAdvantage > 1.3) return '#dc2626';
        if (d.target.data.fitnessAdvantage > 1.15) return '#f97316';
        return '#475569';
      })
      .attr('stroke-width', d => {
        // Thicker lines for more dominant clones
        return Math.max(1.5, parseFloat(d.target.data.dominance || 1) / 10);
      })
      .attr('fill', 'none')
      .attr('opacity', 0)
      .transition()
      .duration(800)
      .attr('opacity', 0.6);

    // Draw nodes
    const nodes = g.selectAll('circle.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node-group');

    nodes.append('circle')
      .attr('class', 'node')
      .attr('cx', d => d.y)
      .attr('cy', d => d.x)
      .attr('r', d => {
        if (d.data.isClone) {
          return Math.max(4, Math.sqrt(d.data.size) / 2.5);
        }
        return d.children ? 5 : 3;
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
          .attr('r', currentR => {
            const original = d.data.isClone 
              ? Math.max(4, Math.sqrt(d.data.size) / 2.5)
              : (d.children ? 5 : 3);
            return original * 1.6;
          });

        setSelectedClone(d.data.id);
        setCloneDetails(d.data);
      })
      .on('mouseleave', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('stroke-width', selectedClone === d.data.id ? 4 : 2)
          .attr('r', d => {
            if (d.data.isClone) {
              return Math.max(4, Math.sqrt(d.data.size) / 2.5);
            }
            return d.children ? 5 : 3;
          });
      })
      .on('click', function(event, d) {
        const isSelected = selectedClone === d.data.id;
        setSelectedClone(isSelected ? null : d.data.id);
        if (!isSelected) {
          setCloneDetails(d.data);
        }
      });

    // Animate nodes
    nodes.select('circle.node')
      .transition()
      .delay((d, i) => i * 40)
      .duration(600)
      .attr('opacity', 1);

    // Add labels
    const labels = nodes.append('text')
      .attr('class', 'label')
      .attr('x', d => d.y)
      .attr('y', d => d.x - (d.data.isClone ? 20 : 18))
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', d => d.data.isClone ? '11px' : '10px')
      .attr('font-weight', d => d.data.isClone ? '600' : '500')
      .attr('opacity', 0)
      .text(d => d.data.name)
      .style('pointer-events', 'none');

    labels
      .transition()
      .delay((d, i) => i * 40 + 200)
      .duration(600)
      .attr('opacity', 1);

    // Add generation background bands
    const generations = d3.rollup(
      root.descendants().filter(d => d.data.isClone || d.data.isGeneration), 
      v => d3.extent(v, d => d.x), 
      d => d.data.generation
    );
    
    generations.forEach((extent, gen) => {
      if (extent && extent[0] !== undefined && extent[1] !== undefined) {
        g.insert('rect', ':first-child')
          .attr('class', 'generation-bg')
          .attr('x', -40)
          .attr('y', extent[0] - 25)
          .attr('width', width - margin.left - margin.right - 40)
          .attr('height', Math.max(0, extent[1] - extent[0] + 50))
          .attr('fill', gen % 2 === 0 ? 'rgba(99, 102, 241, 0.08)' : 'rgba(139, 92, 246, 0.08)')
          .attr('rx', 8)
          .attr('opacity', 0)
          .transition()
          .duration(600)
          .attr('opacity', 1);

        // Add generation label
        g.append('text')
          .attr('x', -35)
          .attr('y', extent[0] - 5)
          .attr('fill', '#64748b')
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .text(`Gen ${gen}`)
          .attr('opacity', 0)
          .transition()
          .delay(400)
          .duration(400)
          .attr('opacity', 0.6);
      }
    });

  }, [cloneData, selectedClone]);

  return (
    <div className="lineage-tree-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3>🌳 Tumor Clone Evolution & Phylogeny</h3>
        <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          {cloneData.reduce((sum, gen) => sum + (gen.clones?.length || 0), 0)} clones across {cloneData.length} generations
        </div>
      </div>

      <svg ref={treeRef} width={1100} height={600} style={{ 
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'block',
        margin: '0 auto'
      }} />

      {cloneDetails && (
        <div style={{
          marginTop: '1.5rem',
          padding: '1.5rem',
          background: 'rgba(99, 102, 241, 0.1)',
          borderRadius: '8px',
          border: '1px solid #6366f1',
          color: '#e2e8f0'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#a5b4fc', fontSize: '1rem' }}>
                {cloneDetails.name}
              </h4>
              <p style={{ margin: '0.3rem 0', fontSize: '0.9rem' }}>
                <strong>Generation:</strong> {cloneDetails.generation}
              </p>
            </div>
            <div>
              <p style={{ margin: '0.3rem 0', fontSize: '0.9rem' }}>
                <strong>Population:</strong> {cloneDetails.size?.toLocaleString() || '—'} cells
              </p>
              <p style={{ margin: '0.3rem 0', fontSize: '0.9rem' }}>
                <strong>Clonal Dominance:</strong> {cloneDetails.dominance}%
              </p>
            </div>
            <div>
              <p style={{ margin: '0.3rem 0', fontSize: '0.9rem' }}>
                <strong>Accumulated Mutations:</strong> {cloneDetails.mutations || 1}
              </p>
              <p style={{ margin: '0.3rem 0', fontSize: '0.9rem' }}>
                <strong>Fitness Advantage:</strong> {cloneDetails.fitnessAdvantage}x
              </p>
            </div>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#cbd5e1', fontStyle: 'italic' }}>
            Thicker branch lines indicate higher clonal fitness and dominance in tumor population
          </div>
        </div>
      )}
    </div>
  );
};

export default LineageTree;