import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import LineageTree from './LineageTree';
import MutationTimeline from './MutationTimeline';
import { loadTumorData, convertSimulationToTumorData, extractMutationsFromSequence } from '/workspaces/dnavisualizer/dnavisualizer/src/dataLoader.js';
import { processTumorData } from '/workspaces/dnavisualizer/dnavisualizer/src/dataProcesser.js';
import Tumor3D from './Tumor3D';
import SimulationReplay from './SimulationReplay';
import CompareRuns from './CompareRuns';
import MutationHeatmap from './MutationHeatmap';
import DataExport from './DataExport';
import '../TumorVisualizer.css';

const TumorVisualizer = ({ simulationData, historyData: initialHistoryData, onResetRequest, sequence, runs, setRuns, mutationRate, carcinogenLevel, setMutationRate, setCarcinogenLevel }) => {
  const pieRef = useRef(null);
  const chartRef = useRef(null);
  const heatmapRef = useRef(null);
  const [tumorData, setTumorData] = useState(null);
  const [historyData, setHistoryData] = useState(initialHistoryData || []);
  const [mutations, setMutations] = useState([]);
  const [cloneData, setCloneData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [useSimulation, setUseSimulation] = useState(false);
  const [view3D, setView3D] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await loadTumorData('tcga');
      if (data) {
        const processed = processTumorData(data);
        setTumorData(data);
        setHistoryData(processed.historyData);
        setMutations(data.mutations);
        setCloneData(processed.cloneData);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (initialHistoryData && initialHistoryData.length > 0) {
      setHistoryData(initialHistoryData);
      const simData = convertSimulationToTumorData(initialHistoryData);
      if (simData) {
        setTumorData(simData);
        setUseSimulation(true);
      }
    }
  }, [initialHistoryData]);

  useEffect(() => {
    if (onResetRequest) {
      setUseSimulation(false);
      setView3D(false);
      const reloadData = async () => {
        const data = await loadTumorData('local');
        if (data) {
          const processed = processTumorData(data);
          setTumorData(data);
          setHistoryData(processed.historyData);
          setMutations(data.mutations);
          setCloneData(processed.cloneData);
        }
      };
      reloadData();
    }
  }, [onResetRequest]);

  useEffect(() => {
    if (!simulationData && (!historyData || historyData.length === 0)) return;

    const currentData = simulationData || historyData[historyData.length - 1];
    if (!currentData || !pieRef.current) return;

    const svg = d3.select(pieRef.current);
    const width = 300;
    const height = 300;
    const radius = Math.min(width, height) / 2;

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const data = [
      { label: 'Normal Cells', value: currentData.normalCells || 0, color: '#10b981' },
      { label: 'Tumor Cells', value: currentData.tumorCells || 0, color: '#ef4444' }
    ];

    const pie = d3.pie().value(d => d.value);
    const arc = d3.arc().innerRadius(0).outerRadius(radius);

    const paths = g.selectAll('path')
      .data(pie(data))
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('fill', d => d.data.color)
      .attr('stroke', '#1a1b1e')
      .attr('stroke-width', 2)
      .attr('opacity', 0)
      .transition()
      .duration(500)
      .attr('opacity', 1);

    g.selectAll('text')
      .data(pie(data))
      .enter()
      .append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('opacity', 0)
      .transition()
      .duration(500)
      .delay(250)
      .attr('opacity', 1)
      .text(d => `${d.data.label}\n${d.data.value}`);

  }, [simulationData, historyData]);

  useEffect(() => {
    if (!historyData || historyData.length === 0 || !chartRef.current) return;

    const svg = d3.select(chartRef.current);
    const width = 700;
    const height = 300;
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };

    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const xScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.generation)])
      .range([0, width - margin.left - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(historyData, d => d.totalCells)])
      .range([height - margin.top - margin.bottom, 0]);

    g.append('g')
      .attr('transform', `translate(0, ${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(5))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');


    g.append('g')
      .call(d3.axisLeft(yScale).ticks(5))
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '10px');


    g.selectAll('.domain, .tick line')
      .style('stroke', '#475569');

    const normalLine = d3.line()
      .x(d => xScale(d.generation))
      .y(d => yScale(d.normalCells))
      .curve(d3.curveMonotoneX);

    const tumorLine = d3.line()
      .x(d => xScale(d.generation))
      .y(d => yScale(d.tumorCells))
      .curve(d3.curveMonotoneX);

    const normalPath = g.append('path')
      .datum(historyData)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 3)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('d', normalLine);

    const normalLength = normalPath.node().getTotalLength();
    normalPath
      .attr('stroke-dasharray', normalLength)
      .attr('stroke-dashoffset', normalLength)
      .transition()
      .duration(1500)
      .ease(d3.easeLinear)
      .attr('stroke-dashoffset', 0);

    const tumorPath = g.append('path')
      .datum(historyData)
      .attr('fill', 'none')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 3)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('d', tumorLine);

    const tumorLength = tumorPath.node().getTotalLength();
    tumorPath
      .attr('stroke-dasharray', tumorLength)
      .attr('stroke-dashoffset', tumorLength)
      .transition()
      .duration(1500)
      .ease(d3.easeLinear)
      .attr('stroke-dashoffset', 0);

    g.selectAll('circle.normal-point')
      .data(historyData)
      .enter()
      .append('circle')
      .attr('class', 'normal-point')
      .attr('cx', d => xScale(d.generation))
      .attr('cy', d => yScale(d.normalCells))
      .attr('r', 0)
      .attr('fill', '#10b981')
      .attr('opacity', 0.7)
      .transition()
      .delay((d, i) => i * 100)
      .duration(500)
      .attr('r', 4);

    g.selectAll('circle.tumor-point')
      .data(historyData)
      .enter()
      .append('circle')
      .attr('class', 'tumor-point')
      .attr('cx', d => xScale(d.generation))
      .attr('cy', d => yScale(d.tumorCells))
      .attr('r', 0)
      .attr('fill', '#ef4444')
      .attr('opacity', 0.7)
      .transition()
      .delay((d, i) => i * 100)
      .duration(500)
      .attr('r', 4);

    const legend = g.append('g')
      .attr('transform', `translate(${width - margin.left - margin.right - 150}, 0)`);

    legend.append('line')
      .attr('x1', 0)
      .attr('x2', 20)
      .attr('y1', 5)
      .attr('y2', 5)
      .attr('stroke', '#10b981')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 25)
      .attr('y', 10)
      .attr('fill', '#cbd5e1')
      .attr('font-size', '11px')
      .text('Normal Cells');

    legend.append('line')
      .attr('x1', 0)
      .attr('x2', 20)
      .attr('y1', 25)
      .attr('y2', 25)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 25)
      .attr('y', 30)
      .attr('fill', '#cbd5e1')
      .attr('font-size', '11px')
      .text('Tumor Cells');

  }, [historyData]);
  useEffect(() => {
    if (sequence && historyData.length > 0) {
      const extractedMutations = extractMutationsFromSequence(sequence, historyData);
      setMutations(extractedMutations);
    }
  }, [sequence, historyData]);
  if (loading) {
    return <div style={{ color: '#e2e8f0', padding: '2rem' }}>Loading tumor data...</div>;
  }

  return (
    <div className="tumor-visualizer-container">
      <div className="tumor-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Real Tumor Visualizer</h2>
            {tumorData && (
              <div className="patient-info">
                <p><strong>Patient ID:</strong> {tumorData.patient_id}</p>
                <p><strong>Cancer Type:</strong> {tumorData.cancer_type}</p>
                <p><strong>Data Source:</strong> {useSimulation ? 'Simulation' : 'TCGA Database'}</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setView3D(!view3D)}
            style={{
              padding: '10px 20px',
              background: view3D ? '#6366f1' : '#475569',
              color: '#e2e8f0',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
              transition: 'all 0.3s'
            }}
          >
            {view3D ? '2D View' : '3D View'}
          </button>
        </div>
      </div>

      {view3D ? (
        <div className="view-3d">
          <Tumor3D 
  historyData={historyData} 
  currentGeneration={historyData.length - 1}
  mutations={mutations}
/>
          <div className="controls-info">
            <p>Drag to rotate & Scroll to zoom</p>
            <p>Green cells: Normal & Red cells: Tumor</p>
          </div>
        </div>
      ) : (
        <>
          <div className="visualizations">
            <div className="chart-section">
              <h3>Cell Population Over Time</h3>
              <svg ref={chartRef} width={700} height={300} style={{
                background: '#1a1b1e',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }} />
            </div>

            <div className="pie-section">
              <h3>Current Cell Composition</h3>
              <svg ref={pieRef} width={300} height={300} style={{
                background: '#1a1b1e',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }} />
            </div>
          </div>
            <LineageTree cloneData={cloneData} historyData={historyData} />
           <MutationTimeline mutations={mutations} historyData={historyData} sequence={sequence} />
           <SimulationReplay historyData={historyData} sequence={sequence} />
           <CompareRuns historyData={historyData} runs={runs} setRuns={setRuns} mutationRate={mutationRate} setMutationRate={setMutationRate} carcinogenLevel={carcinogenLevel} setCarcinogenLevel={setCarcinogenLevel} />
            <MutationHeatmap sequence={sequence} mutations={mutations} historyData={historyData} />
          <DataExport 
            historyData={historyData}
            mutations={mutations}
            sequence={sequence}
            runs={runs}
            simulationParams={{
              mutationRate,
              carcinogenLevel
            }}
            chartRef={chartRef}
            pieRef={pieRef}
            heatmapRef={heatmapRef}
          />
        </>
      )}
    </div>
  );
};

export default TumorVisualizer;

// <CompareRuns historyData={historyData} />
//     <MutationHeatmap sequence={sequence} mutations={mutations} historyData={historyData} />