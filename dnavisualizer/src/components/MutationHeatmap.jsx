import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
//import '../MutationHeatmap.css';

const MutationHeatmap = ({ sequence, mutations, historyData }) => {
  const heatmapRef = useRef(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);

  useEffect(() => {
    if (!sequence || !mutations || mutations.length === 0) return;

    const regionSize = Math.ceil(sequence.length / 50);
    const regions = [];

    for (let i = 0; i < 50; i++) {
      const start = i * regionSize;
      const end = Math.min(start + regionSize, sequence.length);
      let mutationCount = 0;

      mutations.forEach(mut => {
        if (mut.start < end && mut.end > start) {
          mutationCount++;
        }
      });

      regions.push({
        regionIndex: i,
        start: start,
        end: end,
        mutations: mutationCount,
        intensity: mutationCount / Math.max(5, d3.max(mutations, d => d.frequency) * 10) || 0,
        sequence: sequence.substring(start, end)
      });
    }

    setHeatmapData(regions);
  }, [sequence, mutations]);

  useEffect(() => {
    if (!heatmapData || !heatmapRef.current) return;

    const svg = d3.select(heatmapRef.current);
    const width = 1000;
    const height = 150;
    const cellWidth = width / 50;

    svg.selectAll('*').remove();

    const colorScale = d3.scaleLinear()
      .domain([0, 1])
      .range(['#0f172a', '#ef4444']);

    svg.selectAll('rect')
      .data(heatmapData)
      .enter()
      .append('rect')
      .attr('x', (d, i) => i * cellWidth)
      .attr('y', 0)
      .attr('width', cellWidth)
      .attr('height', height)
      .attr('fill', d => colorScale(d.intensity))
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 1)
      .attr('opacity', 0.8)
      .style('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('stroke', '#fbbf24')
          .attr('stroke-width', 2);

        setSelectedRegion(d);
      })
      .on('mouseleave', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('stroke', '#1e293b')
          .attr('stroke-width', 1);
      });

    svg.selectAll('text')
      .data(heatmapData.filter(d => d.mutations > 2))
      .enter()
      .append('text')
      .attr('x', (d, i) => d.regionIndex * cellWidth + cellWidth / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.3em')
      .attr('fill', d => d.intensity > 0.7 ? '#f1f5f9' : '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('pointer-events', 'none')
      .text(d => d.mutations);
  }, [heatmapData]);

  return (<div className="mutation-heatmap-container"></div>
  );
};

export default MutationHeatmap;