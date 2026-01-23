import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import '/workspaces/dnavisualizer/dnavisualizer/src/MutationSimulator.css';
import SaveRunModal from '/workspaces/dnavisualizer/dnavisualizer/src/components/SaveModal.jsx';

const MutationSimulator = ({ sequence, mutationRate, carcinogenLevel, onSimulationData, onMutationEvent, historyData, setHistoryData, onReset, setRuns, runCount}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [mutationCount, setMutationCount] = useState(0);
  const [cells, setCells] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const animationRef = useRef(null);

  const MAX_GENERATIONS = 50;
  const MUTATION_THRESHOLD = 5;

  const resetSimulation = () => {
    setIsRunning(false);
    setIsPaused(false);
    setGeneration(0);
    setMutationCount(0);
    const initialCell = {
      id: 0,
      generation: 0,
      mutations: [],
      sequence: sequence,
      isTumor: false,
      x: 400,
      y: 300
    };
    setCells([initialCell]);
    setSelectedCell(null);
    
    setTimeout(() => {
      if (onReset) {
        onReset();
      }
    }, 0);
  };

  useEffect(() => {
    if (!sequence) return;

    const initialCell = {
      id: 0,
      generation: 0,
      mutations: [],
      sequence: sequence,
      isTumor: false,
      x: 400,
      y: 300
    };
    setCells([initialCell]);
  }, [sequence]);

  useEffect(() => {
    if (cells.length === 0 || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 800;
    const height = 600;

    svg.selectAll('*').remove();

    const mainGroup = svg.append('g').attr('class', 'main-group');

    const zoom = d3.zoom()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        mainGroup.attr('transform', event.transform);
      });

    svg.call(zoom);

    const defs = svg.append('defs');
    const gradient = defs.append('radialGradient').attr('id', 'tumor-gradient');
    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#ef4444');
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#991b1b');

    // Draw links
    const links = [];
    cells.forEach(cell => {
      if (cell.parentId !== undefined) {
        const parent = cells.find(c => c.id === cell.parentId);
        if (parent) {
          links.push({ source: parent, target: cell });
        }
      }
    });

    mainGroup.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y)
      .attr('stroke', '#64748b')
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.3);

    const cellGroups = mainGroup.append('g')
      .selectAll('g')
      .data(cells)
      .enter()
      .append('g')
      .attr('transform', d => `translate(${d.x}, ${d.y})`);

    cellGroups.append('circle')
      .attr('r', d => d.isTumor ? 12 : 8)
      .attr('fill', d => {
        if (d.isTumor) return 'url(#tumor-gradient)';
        const mutationRatio = d.mutations.length / MUTATION_THRESHOLD;
        return d3.interpolate('#10b981', '#f59e0b')(mutationRatio);
      })
      .attr('stroke', d => d.isTumor ? '#dc2626' : '#059669')
      .attr('stroke-width', d => d.isTumor ? 3 : 2)
      .attr('opacity', 0.8)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        setSelectedCell(d);
      });

    cellGroups.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 4)
      .attr('font-size', '10px')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text(d => d.mutations.length);

  }, [cells]);

  const applyMutation = (seq) => {
    const mutationChance = (mutationRate / 100) + (carcinogenLevel / 200);
    if (Math.random() > mutationChance) return { seq, mutated: false, position: -1 };

    const nucleotides = ['A', 'T', 'C', 'G'];
    const position = Math.floor(Math.random() * seq.length);
    const currentBase = seq[position];
    const newBase = nucleotides.filter(n => n !== currentBase)[Math.floor(Math.random() * 3)];

    const mutatedSeq = seq.slice(0, position) + newBase + seq.slice(position + 1);
    return { seq: mutatedSeq, mutated: true, position };
  };

  const simulateGeneration = () => {
    if (!isRunning || isPaused) return;

    setCells(prevCells => {
      const newCells = [...prevCells];
      const cellsToDivide = prevCells.filter(c => c.generation === generation);

      cellsToDivide.forEach(cell => {
        for (let i = 0; i < 2; i++) {
          const mutation = applyMutation(cell.sequence);
          if (mutation.mutated && onMutationEvent) {
            onMutationEvent(mutation.position);
          }

          const newMutations = mutation.mutated
            ? [...cell.mutations, { gen: generation + 1, pos: mutation.position }]
            : cell.mutations;

          const isTumor = newMutations.length >= MUTATION_THRESHOLD;

          const angle = (Math.PI * 2 * i / 2) + (Math.random() * 0.5);
          const distance = 60 + (generation * 5);
          const newX = cell.x + Math.cos(angle) * distance;
          const newY = cell.y + Math.sin(angle) * distance;

          const newCell = {
            id: newCells.length,
            parentId: cell.id,
            generation: generation + 1,
            mutations: newMutations,
            sequence: mutation.seq,
            isTumor,
            x: Math.max(50, Math.min(750, newX)),
            y: Math.max(50, Math.min(550, newY))
          };

          newCells.push(newCell);
          if (mutation.mutated) setMutationCount(prev => prev + 1);
        }
      });

      return newCells;
    });

    setGeneration(prev => prev + 1);
  };

  useEffect(() => {
    if (isRunning && !isPaused && generation < MAX_GENERATIONS) {
      animationRef.current = setTimeout(simulateGeneration, 800);
    } else if (generation >= MAX_GENERATIONS) {
      setIsRunning(false);
    }
    return () => {
      if (animationRef.current) clearTimeout(animationRef.current);
    };
  }, [isRunning, isPaused, generation]);

  useEffect(() => {
    if (onSimulationData) {
      const tumorCells = cells.filter(c => c.isTumor).length;
      const normalCells = cells.filter(c => !c.isTumor).length;
      const totalCells = cells.length;

      const cellMutations = cells
        .filter(c => c.mutations && c.mutations.length > 0)
        .flatMap(cell => 
          cell.mutations.map(mutation => ({
            position: mutation.pos,
            type: cell.isTumor ? 'tumor' : 'normal',
            cellId: cell.id,
            generation: cell.generation
          }))
        );

      const currentData = {
        generation,
        totalCells,
        tumorCells,
        normalCells,
        mutationCount,
        tumorPercentage: totalCells > 0 ? ((tumorCells / totalCells) * 100).toFixed(1) : 0
      };

      onSimulationData(currentData);
      setHistoryData(prev => [...prev, {
        generation,
        mutationCount,
        totalCells,
        tumorCells,
        normalCells,
        cellMutations
      }]);
    }
  }, [cells, generation, mutationCount]);

  const startSimulation = () => {
    if (generation >= MAX_GENERATIONS) resetSimulation();
    setIsRunning(true);
    setIsPaused(false);
  };

  const saveSimulation = () => {
    if (cells.length === 0) {
      alert('No simulation data to save.');
      return;
    }
    setIsModalOpen(true);
  };

  const handleSaveRun = (runName) => {
    setRuns(prev => [...prev, { id: Date.now(), data: historyData, label: runName }]);
    setIsModalOpen(false);
  };

  const pauseSimulation = () => setIsPaused(!isPaused);

  const highlightDifferences = (original, mutated) => {
    if (!original || !mutated) return null;
    return mutated.split('').map((base, i) => {
      if (base !== original[i]) {
        return <span key={i} style={{ color: 'red', fontWeight: 'bold' }}>{base}</span>;
      }
      return <span key={i}>{base}</span>;
    });
  };

  return (
    <div ref={containerRef}>
      <SaveRunModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveRun}
        runCount={runCount}
      />
      <div className="mutation-simulator-container">
        <h2>Cell Division & Mutation Simulator</h2>

        <div className="simulator-controls">
          <button 
            onClick={startSimulation} 
            disabled={isRunning && !isPaused}
            className="control-btn start-btn"
          >
            {generation >= MAX_GENERATIONS ? 'Restart' : 'Start'}
          </button>
          <button 
            onClick={pauseSimulation} 
            disabled={!isRunning}
            className="control-btn pause-btn"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button 
            onClick={saveSimulation}
            className="control-btn save-btn"
          >
            Save
          </button>
          <button 
            onClick={resetSimulation}
            className="control-btn reset-btn"
          >
            Reset
          </button>
        </div>

        <div className="simulator-info">
          <div className="info-item">
            <span className="info-label">Generation:</span>
            <span className="info-value">{generation}/{MAX_GENERATIONS}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Cells:</span>
            <span className="info-value">{cells.length}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Mutations:</span>
            <span className="info-value">{mutationCount}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Tumor Cells:</span>
            <span className="info-value tumor-count">
              {cells.filter(c => c.isTumor).length}
            </span>
          </div>
        </div>

        <div className="legend">
          <div className="legend-item">
            <div className="legend-circle normal"></div>
            <span>Normal Cell</span>
          </div>
          <div className="legend-item">
            <div className="legend-circle mutated"></div>
            <span>Mutated Cell</span>
          </div>
          <div className="legend-item">
            <div className="legend-circle tumor"></div>
            <span>Tumor Cell (5+ mutations)</span>
          </div>
        </div>

        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <svg 
            ref={svgRef} 
            width="800" 
            height="600"
            className="simulation-canvas"
            style={{ cursor: 'grab' }}
          />
          <div style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            background: 'rgba(15, 23, 42, 0.9)',
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#cbd5e1',
            fontSize: '12px',
            zIndex: 10,
            pointerEvents: 'none'
          }}>
            <p style={{ margin: '0 0 4px 0' }}>Drag to pan</p>
            <p style={{ margin: '0' }}>Scroll to zoom</p>
          </div>
        </div>

        {selectedCell && (
          <div className="cell-details">
            <h3>Selected Cell Details</h3>
            <p><strong>Cell ID:</strong> {selectedCell.id}</p>
            <p><strong>Generation:</strong> {selectedCell.generation}</p>
            <p><strong>Mutations:</strong> {selectedCell.mutations.length}</p>
            {selectedCell.mutations.length > 0 && (
              <p>
                <strong>Mutation Positions:</strong>{' '}
                {selectedCell.mutations.map(m => m.pos).join(', ')}
              </p>
            )}
            <p><strong>Sequence:</strong></p>
            <div style={{ fontFamily: 'monospace', background: 'rgba(0, 0, 0, 0.2)', padding: '8px',overflowX: 'auto' }}>
              {highlightDifferences(sequence, selectedCell.sequence)}
            </div>
            <button
              onClick={() => setSelectedCell(null)}
              style={{ marginTop: '10px', background: '#475569', color: 'white', padding: '5px 10px', border: 'none', borderRadius: '4px' }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MutationSimulator;