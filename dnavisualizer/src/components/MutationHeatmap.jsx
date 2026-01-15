import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

const MutationHeatmap = ({ sequence, mutations, historyData }) => {
  const heatmapRef = useRef(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const [selectedCodon, setSelectedCodon] = useState(null);
  const [stats, setStats] = useState({
    totalMutations: 0,
    mostMutatedCodon: null,
    mutationFrequency: 0,
    affectedRegions: 0
  });

  useEffect(() => {
    if (!historyData || historyData.length === 0 || !sequence) return;

    const codonLength = 3;
    const numCodons = Math.floor(sequence.length / codonLength);
    const mutationMap = new Map();

    historyData.forEach((generation, generationIdx) => {
      if (generation.cellMutations && Array.isArray(generation.cellMutations)) {
        generation.cellMutations.forEach((cellMutation) => {
          if (cellMutation.position !== undefined) {
            const codonIndex = Math.floor(cellMutation.position / codonLength);
            const key = `codon_${codonIndex}`;
            
            if (!mutationMap.has(key)) {
              mutationMap.set(key, {
                codonIndex,
                position: cellMutation.position,
                count: 0,
                generations: [],
                type: cellMutation.type || 'unknown'
              });
            }
            
            const entry = mutationMap.get(key);
            entry.count += 1;
            if (!entry.generations.includes(generationIdx)) {
              entry.generations.push(generationIdx);
            }
          }
        });
      }
    });

    const regionSize = Math.ceil(numCodons / 5); 
    const regions = [];
    for (let i = 0; i < 5; i++) {
      const startCodon = i * regionSize;
      const endCodon = Math.min((i + 1) * regionSize, numCodons);
      regions.push({
        id: `Region_${i + 1}`,
        start: startCodon,
        end: endCodon,
        codons: []
      });
    }
    const heatmapArray = [];
    let totalMutations = 0;
    let maxMutationCount = 0;
    let mostMutatedCodon = null;
    const regionSet = new Set();

    for (let codonIdx = 0; codonIdx < numCodons; codonIdx++) {
      const key = `codon_${codonIdx}`;
      const mutationEntry = mutationMap.get(key);
      const count = mutationEntry ? mutationEntry.count : 0;

      if (count > 0) {
        totalMutations += count;
        if (count > maxMutationCount) {
          maxMutationCount = count;
          mostMutatedCodon = codonIdx;
        }
      }

      const region = regions.find(r => codonIdx >= r.start && codonIdx < r.end);
      if (region && count > 0) {
        regionSet.add(region.id);
      }

      heatmapArray.push({
        codonIndex: codonIdx,
        mutationCount: count,
        mutationType: mutationEntry?.type || 'none',
        region: region?.id || 'Unknown',
        generations: mutationEntry?.generations || [],
        position: mutationEntry?.position || codonIdx * 3
      });
    }

    setHeatmapData(heatmapArray);
    setStats({
      totalMutations,
      mostMutatedCodon,
      mutationFrequency: totalMutations > 0 ? (totalMutations / (numCodons * historyData.length) * 100).toFixed(2) : 0,
      affectedRegions: regionSet.size
    });
  }, [sequence, historyData]);

  useEffect(() => {
    if (!heatmapData || heatmapData.length === 0 || !heatmapRef.current) return;

    const svg = d3.select(heatmapRef.current);
    const width = 1000;
    const height = 400;
    const cellSize = Math.floor((width - 100) / heatmapData.length);

    svg.selectAll('*').remove();

    const maxMutations = d3.max(heatmapData, d => d.mutationCount) || 1;
    const colorScale = d3.scaleLinear()
      .domain([0, maxMutations * 0.5, maxMutations])
      .range(['#1a1b1e', '#f59e0b', '#ef4444']);

    const g = svg.append('g')
      .attr('transform', 'translate(60, 40)');

    g.selectAll('rect.heatmap-cell')
      .data(heatmapData)
      .enter()
      .append('rect')
      .attr('class', 'heatmap-cell')
      .attr('x', (d, i) => i * cellSize)
      .attr('y', 0)
      .attr('width', cellSize)
      .attr('height', cellSize * 2)
      .attr('fill', d => d.mutationCount === 0 ? '#1f2937' : colorScale(d.mutationCount))
      .attr('stroke', '#374151')
      .attr('stroke-width', 1)
      .attr('opacity', 0.8)
      .on('mouseover', function(event, d) {
        d3.select(this)
          .attr('stroke', '#3b82f6')
          .attr('stroke-width', 2)
          .attr('opacity', 1);
        setSelectedCodon(d);
      })
      .on('mouseout', function() {
        d3.select(this)
          .attr('stroke', '#374151')
          .attr('stroke-width', 1)
          .attr('opacity', 0.8);
      });

    g.selectAll('text.codon-label')
      .data(heatmapData.filter((d, i) => i % Math.max(1, Math.floor(heatmapData.length / 20)) === 0))
      .enter()
      .append('text')
      .attr('class', 'codon-label')
      .attr('x', (d, i) => i * cellSize * Math.max(1, Math.floor(heatmapData.length / 20)))
      .attr('y', cellSize * 2 + 15)
      .attr('text-anchor', 'middle')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .text(d => `C${d.codonIndex}`);

    g.append('text')
      .attr('x', (width - 100) / 2)
      .attr('y', -15)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '14px')
      .attr('font-weight', 'bold')
      .text('Mutation Heatmap by Codon');

  }, [heatmapData]);

  return (
    <div className="mutation-heatmap-container">
      <h3>Mutation Heatmap Analysis</h3>
      <p className="heatmap-description">
        <p>Interactive heatmap showing mutation frequency across all codons. Brighter red indicates higher mutation frequency. Each cell represents a codon position.</p>
      </p>

      <svg ref={heatmapRef} width={1000} height={400} style={{
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'block',
        margin: '1rem auto'
      }} />

      <div className="heatmap-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ background: '#1a1b1e' }}></div>
          <span>No Mutations</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ background: '#f59e0b' }}></div>
          <span>Medium Frequency</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ background: '#ef4444' }}></div>
          <span>High Frequency</span>
        </div>
      </div>

      {selectedCodon && (
        <div className="heatmap-details">
          <h4>Codon {selectedCodon.codonIndex} Details</h4>
          <div className="details-content">
            <div className="detail-item">
              <span className="detail-label">Mutation Count</span>
              <span className="detail-value">{selectedCodon.mutationCount}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Mutation Type</span>
              <span className="detail-value">{selectedCodon.mutationType}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Region</span>
              <span className="detail-value">{selectedCodon.region}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Sequence Position</span>
              <span className="detail-value">{selectedCodon.position}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Affected Generations</span>
              <span className="detail-value">{selectedCodon.generations.length}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Generation List</span>
              <span className="detail-value">{selectedCodon.generations.slice(0, 5).join(', ')}{selectedCodon.generations.length > 5 ? '...' : ''}</span>
            </div>
          </div>
        </div>
      )}

      <div style={{
        marginTop: '1.5rem',
        padding: '1rem',
        background: 'rgba(15, 23, 42, 0.6)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <h4 style={{ color: '#cbd5e1', marginBottom: '1rem' }}>Statistics Summary</h4>
        <div className="stat-comparison">
          <div className="stat-item">
            <div className="stat-label">Total Mutations</div>
            <div className="stat-value">{stats.totalMutations}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Most Mutated Codon</div>
            <div className="stat-value">
              {stats.mostMutatedCodon !== null ? `C${stats.mostMutatedCodon}` : 'N/A'}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Mutation Frequency (%)</div>
            <div className="stat-value">{stats.mutationFrequency}%</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Affected Regions</div>
            <div className="stat-value">{stats.affectedRegions}/5</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MutationHeatmap;