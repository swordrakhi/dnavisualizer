import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

const LineageTree = ({ cloneData, historyData }) => {
  const treeRef = useRef(null);
  const [selectedClone, setSelectedClone] = useState(null);
  const [cloneDetails, setCloneDetails] = useState(null);
  const [svgHeight, setSvgHeight] = useState(350);

  useEffect(() => {
    if (!cloneData || cloneData.length === 0 || !treeRef.current) return;

    const svg = d3.select(treeRef.current);
    const width = 950;
    const margin = { top: 40, right: 60, bottom: 40, left: 80 };
    
    const cloneCount = cloneData.reduce((sum, gen) => sum + (gen.clones?.length || 0), 0);
    const calculatedHeight = Math.max(350, 100 + cloneCount * 40);
    setSvgHeight(calculatedHeight);
    
    const height = calculatedHeight;

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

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
          ? timepoint.clones.map((clone) => {
              const tumorCellsAtGen = historyData[timepoint.generation]?.tumorCells || 1000;
              const dominance = clone.size / tumorCellsAtGen;

              return {
                name: `Clone ${clone.id.split('-').pop()}`,
                id: clone.id,
                size: clone.size || 10,
                mutations: clone.mutations || 0,
                color: clone.color || '#60a5fa',
                generation: timepoint.generation,
                fitnessAdvantage: clone.fitnessAdvantage || '1.0',
                dominance: (dominance * 100).toFixed(1),
                dominantGene: clone.dominantGene || 'Unknown',
                isClone: true
              };
            })
          : []
      }))
    };

    const root = d3.hierarchy(cloneHierarchy);
    const treeLayout = d3.tree()
      .size([width - margin.left - margin.right - 80, height - margin.top - margin.bottom]);

    treeLayout(root);

    g.selectAll('path.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('d', d3.linkHorizontal()
        .x(d => d.y)
        .y(d => d.x))
      .attr('stroke', d => {
        if (!d.target.data.fitnessAdvantage) return '#475569';
        const fitness = parseFloat(d.target.data.fitnessAdvantage);
        if (fitness > 1.3) return '#dc2626';
        if (fitness > 1.15) return '#f97316';
        return '#475569';
      })
      .attr('stroke-width', d => {
        return Math.max(1.5, parseFloat(d.target.data.dominance || 1) / 8);
      })
      .attr('fill', 'none')
      .attr('opacity', 0)
      .transition()
      .duration(800)
      .attr('opacity', 0.6);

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
        if (d.data.isClone) return Math.max(4, Math.sqrt(d.data.size) / 3);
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
              ? Math.max(4, Math.sqrt(d.data.size) / 3)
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
            if (d.data.isClone) return Math.max(4, Math.sqrt(d.data.size) / 3);
            return d.children ? 5 : 3;
          });
      })
      .on('click', function(event, d) {
        const isSelected = selectedClone === d.data.id;
        setSelectedClone(isSelected ? null : d.data.id);
        if (!isSelected) setCloneDetails(d.data);
      });

    nodes.select('circle.node')
      .transition()
      .delay((d, i) => i * 30)
      .duration(600)
      .attr('opacity', 1);

    const labels = nodes.append('text')
      .attr('x', d => d.y)
      .attr('y', d => d.x - (d.data.isClone ? 18 : 15))
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', d => d.data.isClone ? '10px' : '9px')
      .attr('font-weight', d => d.data.isClone ? '600' : '500')
      .attr('opacity', 0)
      .text(d => d.data.name)
      .style('pointer-events', 'none');

    labels
      .transition()
      .delay((d, i) => i * 30 + 150)
      .duration(600)
      .attr('opacity', 1);

    const generations = d3.rollup(
      root.descendants().filter(d => d.data.isClone || d.data.isGeneration),
      v => d3.extent(v, d => d.x),
      d => d.data.generation
    );

    generations.forEach((extent, gen) => {
      if (extent && extent[0] !== undefined && extent[1] !== undefined) {
        g.insert('rect', ':first-child')
          .attr('x', -40)
          .attr('y', extent[0] - 22)
          .attr('width', width - margin.left - margin.right - 40)
          .attr('height', Math.max(0, extent[1] - extent[0] + 44))
          .attr('fill', gen % 2 === 0 ? 'rgba(99, 102, 241, 0.08)' : 'rgba(139, 92, 246, 0.08)')
          .attr('rx', 8)
          .attr('opacity', 0)
          .transition()
          .duration(600)
          .attr('opacity', 1);

        g.append('text')
          .attr('x', -35)
          .attr('y', extent[0] - 2)
          .attr('fill', '#64748b')
          .attr('font-size', '10px')
          .attr('font-weight', 'bold')
          .text(`Gen ${gen}`)
          .attr('opacity', 0)
          .transition()
          .delay(400)
          .duration(400)
          .attr('opacity', 0.6);
      }
    });

  }, [cloneData, selectedClone, historyData]);

  return (
    <div className="lineage-tree-container">
      <div className="lineage-header">
        <h3>Tumor Clone Evolution & Phylogeny</h3>
        <div className="header-stats">
          <span className="stat-badge">
            {cloneData.reduce((sum, gen) => sum + (gen.clones?.length || 0), 0)} clones
          </span>
          <span className="stat-badge">{cloneData.length} generations</span>
        </div>
      </div>

      <svg ref={treeRef} width={950} height={700} style={{
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'block',
        margin: '1rem auto 0'
      }} />

      {cloneDetails && (
        <div className="clone-details-panel">
          <div className="details-grid">
            <div className="details-item">
              <span className="details-label">Clone Name</span>
              <span className="details-value highlighted">{cloneDetails.name}</span>
            </div>
            <div className="details-item">
              <span className="details-label">Generation</span>
              <span className="details-value">{cloneDetails.generation}</span>
            </div>
            <div className="details-item">
              <span className="details-label">Population</span>
              <span className="details-value">{cloneDetails.size?.toLocaleString() || '—'} cells</span>
            </div>
            <div className="details-item">
              <span className="details-label">Clonal Dominance</span>
              <span className="details-value">{cloneDetails.dominance}%</span>
            </div>
            <div className="details-item">
              <span className="details-label">Accumulated Mutations</span>
              <span className="details-value">{cloneDetails.mutations || 1}</span>
            </div>
            <div className="details-item">
              <span className="details-label">Fitness Advantage</span>
              <span className="details-value">{cloneDetails.fitnessAdvantage}x</span>
            </div>
            <div className="details-item">
              <span className="details-label">Dominant Gene</span>
              <span className="details-value highlighted">{cloneDetails.dominantGene}</span>
            </div>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#cbd5e1', fontStyle: 'italic' }}>
            Thicker branches indicate higher clonal fitness. Red/Orange = high fitness, Gray = low fitness
          </div>
        </div>
      )}
    </div>
  );
};

export default LineageTree;