import React, { useState, useRef } from 'react';
import * as d3 from 'd3';

const DataExport = ({ historyData, mutations, sequence, runs, simulationParams, chartRef, pieRef, heatmapRef }) => {
  const [exportFormat, setExportFormat] = useState('json');
  const [exportScope, setExportScope] = useState('current');
  const [isGenerating, setIsGenerating] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  const convertToCSV = (data, headers) => {
    const csv = [headers.join(',')];
    data.forEach(row => {
      const values = headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csv.push(values.join(','));
    });
    return csv.join('\n');
  };

  const exportHistoryData = () => {
    const headers = ['generation', 'totalCells', 'tumorCells', 'normalCells', 'mutationCount'];
    const csv = convertToCSV(historyData, headers);
    downloadFile(csv, `mutation_history_${Date.now()}.csv`, 'text/csv');
  };

  const exportMutationData = () => {
    const mutationRecords = [];
    historyData.forEach((gen, idx) => {
      if (gen.cellMutations && Array.isArray(gen.cellMutations)) {
        gen.cellMutations.forEach((mutation, mutIdx) => {
          mutationRecords.push({
            generation: idx,
            mutationIndex: mutIdx,
            position: mutation.position,
            type: mutation.type,
            codonIndex: Math.floor(mutation.position / 3),
            baseChange: mutation.baseChange,
            isSilent: mutation.isSilent,
            pathogenic: mutation.pathogenic
          });
        });
      }
    });

    const headers = ['generation', 'mutationIndex', 'position', 'type', 'codonIndex', 'baseChange', 'isSilent', 'pathogenic'];
    const csv = convertToCSV(mutationRecords, headers);
    downloadFile(csv, `mutations_detailed_${Date.now()}.csv`, 'text/csv');
  };

  const exportCodonAnalysis = () => {
    const codonLength = 3;
    const numCodons = Math.floor(sequence.length / codonLength);
    const codonData = [];
    const totalCells = historyData.length > 0 
      ? historyData[historyData.length - 1].totalCells 
      : 1;

    for (let codonIdx = 0; codonIdx < numCodons; codonIdx++) {
      let mutationCount = 0;
      historyData.forEach((gen) => {
        if (gen.cellMutations && Array.isArray(gen.cellMutations)) {
          gen.cellMutations.forEach((mutation) => {
            if (Math.floor(mutation.position / codonLength) === codonIdx) {
              mutationCount++;
            }
          });
        }
      });

      const codonSeq = sequence.substring(codonIdx * 3, (codonIdx + 1) * 3);
      codonData.push({
        codonIndex: codonIdx,
        sequence: codonSeq.toUpperCase(),
        position: `${codonIdx * 3}-${codonIdx * 3 + 2}`,
        totalMutations: mutationCount,
        averageMutationsPerCell: (mutationCount / totalCells).toFixed(4),
        mutationFrequency: ((mutationCount / totalCells) * 100).toFixed(2)
      });
    }

    const headers = ['codonIndex', 'sequence', 'position', 'totalMutations', 'averageMutationsPerCell', 'mutationFrequency'];
    const csv = convertToCSV(codonData, headers);
    downloadFile(csv, `codon_analysis_${Date.now()}.csv`, 'text/csv');
  };

  const exportToJSON = () => {
    const jsonData = {
      exportDate: new Date().toISOString(),
      simulationParameters: simulationParams,
      sequenceInfo: {
        length: sequence.length,
        codons: Math.floor(sequence.length / 3),
        sequence: sequence.substring(0, 100) + (sequence.length > 100 ? '...' : '')
      },
      summary: {
        totalGenerations: historyData.length,
        finalTotalCells: historyData.length > 0 ? historyData[historyData.length - 1].totalCells : 0,
        finalTumorCells: historyData.length > 0 ? historyData[historyData.length - 1].tumorCells : 0,
        totalMutations: mutations.length,
        totalRuns: runs.length
      },
      historyData: historyData,
      mutations: mutations,
      runs: runs.map(r => ({
        id: r.id,
        label: r.label,
        generationCount: r.data.length,
        finalStats: r.data[r.data.length - 1]
      }))
    };

    downloadFile(JSON.stringify(jsonData, null, 2), `simulation_report_${Date.now()}.json`, 'application/json');
  };

  const exportFullJSON = () => {
    const fullData = {
      exportDate: new Date().toISOString(),
      simulationParameters: simulationParams,
      sequenceInfo: {
        length: sequence.length,
        codons: Math.floor(sequence.length / 3),
        fullSequence: sequence
      },
      summary: {
        totalGenerations: historyData.length,
        finalTotalCells: historyData.length > 0 ? historyData[historyData.length - 1].totalCells : 0,
        finalTumorCells: historyData.length > 0 ? historyData[historyData.length - 1].tumorCells : 0,
        totalMutations: mutations.length,
        totalRuns: runs.length
      },
      completeHistoryData: historyData,
      completeMutations: mutations,
      allRuns: runs
    };

    downloadFile(JSON.stringify(fullData, null, 2), `simulation_full_report_${Date.now()}.json`, 'application/json');
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    setExportMessage(`✓ Downloaded: ${filename}`);
    setTimeout(() => setExportMessage(''), 3000);
  };

   const captureChart = (svgRef, filename) => {
    if (!svgRef || !svgRef.current) {
      console.error('SVG reference not available');
      setExportMessage('✗ Error: Chart not ready for export');
      return;
    }
    
    setIsGenerating(true);
    
    try {
      const svg = svgRef.current;
      
      if (!svg || svg.nodeType !== 1) {
        throw new Error('Invalid SVG element');
      }
      
      const svgClone = svg.cloneNode(true);
      
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgClone);
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      const width = parseInt(svg.getAttribute('width')) || 1000;
      const height = parseInt(svg.getAttribute('height')) || 300;
      
      canvas.width = width;
      canvas.height = height;
      
      const img = new Image();
      
      img.onload = () => {
        try {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          
          canvas.toBlob(blob => {
            if (blob) {
              downloadFile(blob, filename, 'image/png');
            } else {
              throw new Error('Failed to create blob');
            }
            setIsGenerating(false);
          }, 'image/png');
        } catch (err) {
          console.error('Canvas rendering error:', err);
          setExportMessage('✗ Error rendering chart to image');
          setIsGenerating(false);
        }
      };
      
      img.onerror = () => {
        console.error('Image loading error');
        setExportMessage('✗ Error loading chart image');
        setIsGenerating(false);
      };
      
      const svg64 = btoa(unescape(encodeURIComponent(svgString)));
      img.src = 'data:image/svg+xml;base64,' + svg64;
      
    } catch (err) {
      console.error('SVG serialization error:', err);
      setExportMessage('✗ Error: Chart export failed');
      setIsGenerating(false);
    }
  };

  const generateHTMLReport = () => {
    setIsGenerating(true);
    const tumorPercentage = historyData.length > 0 
      ? ((historyData[historyData.length - 1].tumorCells / historyData[historyData.length - 1].totalCells) * 100).toFixed(2)
      : 0;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DNA Mutation Simulation Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f5f5f5;
            color: #333;
            line-height: 1.6;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
            background: white;
            padding: 40px;
        }
        header {
            border-bottom: 3px solid #3b82f6;
            margin-bottom: 30px;
            padding-bottom: 20px;
        }
        h1 {
            color: #0f172a;
            font-size: 28px;
            margin-bottom: 10px;
        }
        h2 {
            color: #3b82f6;
            font-size: 20px;
            margin-top: 30px;
            margin-bottom: 15px;
            border-left: 4px solid #3b82f6;
            padding-left: 12px;
        }
        h3 {
            color: #1e293b;
            font-size: 16px;
            margin-top: 20px;
            margin-bottom: 10px;
        }
        .metadata {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
            margin-bottom: 30px;
            background: #f9f9f9;
            padding: 20px;
            border-radius: 8px;
        }
        .meta-item {
            display: flex;
            flex-direction: column;
        }
        .meta-label {
            font-weight: 600;
            color: #3b82f6;
            font-size: 12px;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .meta-value {
            font-size: 16px;
            color: #333;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin-bottom: 30px;
        }
        .stat-card {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
        }
        .stat-card.tumor {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
        }
        .stat-card.success {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }
        .stat-number {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .stat-label {
            font-size: 12px;
            text-transform: uppercase;
            opacity: 0.9;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 14px;
        }
        th {
            background: #0f172a;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
        }
        td {
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
        }
        tr:nth-child(even) {
            background: #f9f9f9;
        }
        .summary-section {
            background: #f0f9ff;
            border-left: 4px solid #3b82f6;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .timestamp {
            color: #999;
            font-size: 12px;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
        }
        .page-break {
            page-break-after: always;
            margin: 40px 0;
            padding: 20px 0;
            border-bottom: 2px dashed #ccc;
        }
        @media print {
            body {
                background: white;
            }
            .container {
                max-width: 100%;
                box-shadow: none;
            }
            .page-break {
                page-break-after: always;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1> DNA Mutation Simulation Report</h1>
            <p>Comprehensive analysis of tumor evolution and mutation dynamics</p>
        </header>

        <h2>Executive Summary</h2>
        <div class="summary-section">
            <p>This report presents a detailed analysis of a DNA mutation simulation experiment tracking cellular evolution, 
            mutation acquisition, and tumor progression over multiple generations.</p>
        </div>

        <h2>Simulation Parameters</h2>
        <div class="metadata">
            <div class="meta-item">
                <span class="meta-label">Mutation Rate</span>
                <span class="meta-value">${simulationParams?.mutationRate || 'N/A'}%</span>
            </div>
            <div class="meta-item">
                <span class="meta-label">Carcinogen Level</span>
                <span class="meta-value">${simulationParams?.carcinogenLevel || 'N/A'}%</span>
            </div>
            <div class="meta-item">
                <span class="meta-label">Sequence Length</span>
                <span class="meta-value">${sequence.length} bp</span>
            </div>
            <div class="meta-item">
                <span class="meta-label">Total Codons</span>
                <span class="meta-value">${Math.floor(sequence.length / 3)}</span>
            </div>
        </div>

        <h2>Key Statistics</h2>
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-number">${historyData.length}</div>
                <div class="stat-label">Total Generations</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${historyData.length > 0 ? historyData[historyData.length - 1].totalCells : 0}</div>
                <div class="stat-label">Final Cell Count</div>
            </div>
            <div class="stat-card tumor">
                <div class="stat-number">${tumorPercentage}%</div>
                <div class="stat-label">Tumor Percentage</div>
            </div>
        </div>

        <h2>Generation Timeline</h2>
        <table>
            <thead>
                <tr>
                    <th>Generation</th>
                    <th>Total Cells</th>
                    <th>Tumor Cells</th>
                    <th>Normal Cells</th>
                    <th>Mutations</th>
                </tr>
            </thead>
            <tbody>
                ${historyData.map((data, idx) => `
                <tr>
                    <td>${idx}</td>
                    <td>${data.totalCells}</td>
                    <td style="color: #ef4444; font-weight: 600;">${data.tumorCells}</td>
                    <td style="color: #10b981; font-weight: 600;">${data.normalCells}</td>
                    <td>${data.mutationCount || 0}</td>
                </tr>
                `).join('')}
            </tbody>
        </table>

        ${mutations.length > 0 ? `
        <h2>Top Mutations Detected</h2>
        <table>
            <thead>
                <tr>
                    <th>Gene</th>
                    <th>Generation</th>
                    <th>Frequency</th>
                    <th>Pathogenic</th>
                </tr>
            </thead>
            <tbody>
                ${mutations.slice(0, 10).map((mutation, idx) => `
                <tr>
                    <td>${mutation.gene || 'Unknown'}</td>
                    <td>${mutation.generation || 'N/A'}</td>
                    <td>${((mutation.frequency || 0) * 100).toFixed(1)}%</td>
                    <td style="color: ${mutation.pathogenic ? '#ef4444' : '#10b981'}; font-weight: 600;">
                        ${mutation.pathogenic ? 'Yes' : 'No'}
                    </td>
                </tr>
                `).join('')}
            </tbody>
        </table>
        ` : '<p style="color: #999; font-style: italic;">No mutation data available.</p>'}

        <h2>Analysis & Conclusions</h2>
        <div class="summary-section">
            <h3>Tumor Progression</h3>
            <p>The simulation demonstrates ${historyData.length > 0 ? 'clear tumor progression' : 'initial cell behavior'} 
            with tumor cells reaching ${tumorPercentage}% of the total population by the final generation.</p>
            
            <h3>Mutation Accumulation</h3>
            <p>A total of ${mutations.length} mutations were detected across the simulation, with potential pathogenic 
            variants identified.</p>
            
            <h3>Clonal Evolution</h3>
            <p>The data supports ${runs.length} distinct simulation runs, each demonstrating the stochastic nature 
            of tumor evolution.</p>
        </div>

        <div class="page-break"></div>
        
        <div class="timestamp">
            <strong>Report Generated:</strong> ${new Date().toLocaleString()}<br>
            <strong>Version:</strong> 1.0<br>
            <strong>Format:</strong> HTML Report
        </div>
    </div>
</body>
</html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulation_report_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    setExportMessage(`✓ Downloaded: simulation_report_${Date.now()}.html`);
    setIsGenerating(false);
    setTimeout(() => setExportMessage(''), 3000);
  };

  return (
    <div className="data-export-container">
      <h3>Data Export & Reporting</h3>
      
      <div className="export-tabs">
        <div className="tab-group">
          <button
            className={`tab-btn ${exportFormat === 'csv' ? 'active' : ''}`}
            onClick={() => setExportFormat('csv')}
          >
             CSV Export
          </button>
          <button
            className={`tab-btn ${exportFormat === 'json' ? 'active' : ''}`}
            onClick={() => setExportFormat('json')}
          >
             JSON Export
          </button>
          <button
            className={`tab-btn ${exportFormat === 'images' ? 'active' : ''}`}
            onClick={() => setExportFormat('images')}
          >
            Export Images
          </button>
          <button
            className={`tab-btn ${exportFormat === 'report' ? 'active' : ''}`}
            onClick={() => setExportFormat('report')}
          >
            Generate Report
          </button>
        </div>
      </div>

      {exportFormat === 'csv' && (
        <div className="export-section">
          <h4>Export to CSV Format</h4>
          <p className="section-description">Download simulation data in comma-separated values format for analysis in Excel or other tools.</p>
          
          <div className="button-group">
            <button 
              onClick={exportHistoryData}
              className="export-btn primary"
              disabled={historyData.length === 0}
            >
              History Data
            </button>
            <button 
              onClick={exportMutationData}
              className="export-btn primary"
              disabled={mutations.length === 0}
            >
              Mutation Details
            </button>
            <button 
              onClick={exportCodonAnalysis}
              className="export-btn primary"
              disabled={!sequence}
            >
              Codon Analysis
            </button>
          </div>
          <p className="export-info">
            Each file contains detailed records with headers for easy import into data analysis tools.
          </p>
        </div>
      )}

      {exportFormat === 'json' && (
        <div className="export-section">
          <h4>Export to JSON Format</h4>
          <p className="section-description">Download simulation data in JSON format for programmatic access and integration.</p>
          
          <div className="button-group">
            <button 
              onClick={exportToJSON}
              className="export-btn secondary"
              disabled={historyData.length === 0}
            >
               Summary Report (JSON)
            </button>
            <button 
              onClick={exportFullJSON}
              className="export-btn secondary"
              disabled={historyData.length === 0}
            >
               Full Data (JSON)
            </button>
          </div>
          <p className="export-info">
             JSON files include complete simulation parameters, summary statistics, and all runs data.
          </p>
        </div>
      )}

      {exportFormat === 'images' && (
        <div className="export-section">
          <h4>Export Charts as Images</h4>
          <p className="section-description">Capture visualization canvases as PNG images for presentations and publications.</p>
          
          <div className="button-group">
            <button 
              onClick={() => captureChart(chartRef, `population_chart_${Date.now()}.png`)}
              className="export-btn accent"
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating...' : 'Population Chart'}
            </button>
            <button 
              onClick={() => captureChart(pieRef, `composition_chart_${Date.now()}.png`)}
              className="export-btn accent"
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating...' : 'Cell Composition'}
            </button>
            <button 
              onClick={() => captureChart(heatmapRef, `heatmap_${Date.now()}.png`)}
              className="export-btn accent"
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating...' : 'Mutation Heatmap'}
            </button>
          </div>
          <p className="export-info">
            Charts are rendered at high resolution with your current dark theme styling.
          </p>
        </div>
      )}

      {exportFormat === 'report' && (
        <div className="export-section">
          <h4>Generate Comprehensive Report</h4>
          <p className="section-description">Create a professional HTML report with all simulation data, statistics, and analysis.</p>
          
          <div className="report-options">
            <label className="radio-group">
              <input 
                type="radio" 
                value="current" 
                checked={exportScope === 'current'}
                onChange={(e) => setExportScope(e.target.value)}
              />
              <span>Current Simulation Only</span>
            </label>
            <label className="radio-group">
              <input 
                type="radio" 
                value="all" 
                checked={exportScope === 'all'}
                onChange={(e) => setExportScope(e.target.value)}
              />
              <span>All Saved Runs</span>
            </label>
          </div>

          <div className="button-group">
            <button 
              onClick={generateHTMLReport}
              className="export-btn success"
              disabled={isGenerating || historyData.length === 0}
            >
              {isGenerating ? ' Generating Report...' : ' Generate HTML Report'}
            </button>
          </div>
          <p className="export-info">
            Report includes executive summary, statistics tables, timeline, and conclusions. Print-friendly design included.
          </p>
        </div>
      )}

      {exportMessage && (
        <div className="export-success-message">
          {exportMessage}
        </div>
      )}
    </div>
  );
};

export default DataExport;