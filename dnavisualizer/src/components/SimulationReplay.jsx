import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';


const SimulationReplay = ({ historyData, sequence }) => {
  const [isReplaying, setIsReplaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [replaySpeed, setReplaySpeed] = useState(50);
  const svgRef = useRef(null);
  const animationRef = useRef(null);

  const totalSteps = historyData.length;

  useEffect(() => {
    if (!isReplaying || currentStep >= totalSteps) {
      setIsReplaying(false);
      return;
    }

    const speed = (100 - replaySpeed) * 50 + 200;
    animationRef.current = setTimeout(() => {
      setCurrentStep(prev => prev + 1);
    }, speed);

    return () => clearTimeout(animationRef.current);
  }, [isReplaying, currentStep, replaySpeed, totalSteps]);

  useEffect(() => {
    if (!svgRef.current || !historyData[currentStep]) return;

    const svg = d3.select(svgRef.current);
    const width = 900;
    const height = 400;
    const margin = { top: 40, right: 30, bottom: 50, left: 60 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const currentData = historyData.slice(0, currentStep + 1);

    const xScale = d3.scaleLinear()
      .domain([0, totalSteps])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.totalCells) || 1000])
      .range([height - margin.top - margin.bottom, 0]);
    g.append('g')
      .attr('transform', `translate(0, ${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');

    g.append('g')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');

    const normalLine = d3.line()
      .x((d, i) => xScale(i))
      .y(d => yScale(d.normalCells || 0));

    g.append('path')
      .datum(currentData)
      .attr('d', normalLine)
      .attr('stroke', '#10b981')
      .attr('stroke-width', 3)
      .attr('fill', 'none')
      .attr('opacity', 0.8);

    const tumorLine = d3.line()
      .x((d, i) => xScale(i))
      .y(d => yScale(d.tumorCells || 0));

    g.append('path')
      .datum(currentData)
      .attr('d', tumorLine)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 3)
      .attr('fill', 'none')
      .attr('opacity', 0.8);

    g.selectAll('circle.normal')
      .data(currentData)
      .enter()
      .append('circle')
      .attr('class', 'normal')
      .attr('cx', (d, i) => xScale(i))
      .attr('cy', d => yScale(d.normalCells || 0))
      .attr('r', 4)
      .attr('fill', '#10b981')
      .attr('opacity', 0.7);

    g.selectAll('circle.tumor')
      .data(currentData)
      .enter()
      .append('circle')
      .attr('class', 'tumor')
      .attr('cx', (d, i) => xScale(i))
      .attr('cy', d => yScale(d.tumorCells || 0))
      .attr('r', 4)
      .attr('fill', '#ef4444')
      .attr('opacity', 0.7);

    if (currentData.length > 0) {
      const lastData = currentData[currentData.length - 1];
      const lastIndex = currentData.length - 1;

      g.append('circle')
        .attr('cx', xScale(lastIndex))
        .attr('cy', yScale(lastData.totalCells || 0))
        .attr('r', 8)
        .attr('fill', 'none')
        .attr('stroke', '#fbbf24')
        .attr('stroke-width', 3)
        .attr('opacity', 0.8);
    }

    const legend = g.append('g')
      .attr('transform', `translate(${width - margin.left - margin.right - 200}, -30)`);

    legend.append('line')
      .attr('x1', 0).attr('x2', 30)
      .attr('y1', 0).attr('y2', 0)
      .attr('stroke', '#10b981')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 40).attr('y', 5)
      .text('Normal Cells')
      .style('fill', '#cbd5e1')
      .style('font-size', '11px');

    legend.append('line')
      .attr('x1', 0).attr('x2', 30)
      .attr('y1', 20).attr('y2', 20)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 40).attr('y', 25)
      .text('Tumor Cells')
      .style('fill', '#cbd5e1')
      .style('font-size', '11px');
  }, [currentStep, historyData, totalSteps]);

  const handleReset = () => {
    setIsReplaying(false);
    setCurrentStep(0);
  };

  const handleSliderChange = (e) => {
    const value = parseInt(e.target.value);
    setCurrentStep(value);
    setIsReplaying(false);
  };

 
};

export default SimulationReplay;