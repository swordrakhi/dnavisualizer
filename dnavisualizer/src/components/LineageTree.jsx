import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const LineageTree = ({ cloneData }) => {
  const treeRef = useRef(null);

  useEffect(() => {
    if (!cloneData || cloneData.length === 0 || !treeRef.current) return;

    const svg = d3.select(treeRef.current);
    const width = 800;
    const height = 400;

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(50, 20)`);


    const cloneHierarchy = {
      name: "Root",
      children: cloneData.map(timepoint => ({
        name: `Gen ${timepoint.generation}`,
        children: timepoint.clones
      }))
    };

    const root = d3.hierarchy(cloneHierarchy);
    const treeLayout = d3.tree().size([width - 100, height - 40]);
    treeLayout(root);


    g.selectAll('path.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkHorizontal()
        .x(d => d.y)
        .y(d => d.x))
      .attr('stroke', '#475569')
      .attr('stroke-width', 2)
      .attr('fill', 'none');


    g.selectAll('circle.node')
      .data(root.descendants())
      .enter()
      .append('circle')
      .attr('class', 'node')
      .attr('cx', d => d.y)
      .attr('cy', d => d.x)
      .attr('r', d => d.data.size ? Math.sqrt(d.data.size) / 2 : 5)
      .attr('fill', d => d.data.color || '#60a5fa')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-width', 2);


    g.selectAll('text.label')
      .data(root.descendants())
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('x', d => d.y)
      .attr('y', d => d.x - 15)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '10px')
      .text(d => d.data.name || '');

  }, [cloneData]);

  return (
    <div className="lineage-tree-container">
      <h3>Tumor Clone Lineage</h3>
      <svg ref={treeRef} width={800} height={400} style={{ 
        background: '#1a1b1e',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }} />
    </div>
  );
};

export default LineageTree;