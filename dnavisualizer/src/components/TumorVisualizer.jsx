import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import '/workspaces/dnavisualizer/dnavisualizer/src/TumorVisualizer.css';

const TumorVisualizer = ({ simulationData }) => {

  return (
    <div className="tumor-visualizer-container">
      <h2>Tumor Growth Analytics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Generation</div>
          <div className="stat-value">{simulationData.generation}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Cells</div>
          <div className="stat-value">{simulationData.totalCells}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tumor Cells</div>
          <div className="stat-value tumor">{simulationData.tumorCells}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tumor Percentage</div>
          <div className="stat-value tumor">{simulationData.tumorPercentage}%</div>
        </div>
      </div>

      <div className="charts-container">
        <div className="chart-section">
          <h3>Cell Population Over Time</h3>
          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-line total"></div>
              <span>Total Cells</span>
            </div>
            <div className="legend-item">
              <div className="legend-line tumor"></div>
              <span>Tumor Cells</span>
            </div>
          </div>
          <svg ref={chartRef} width="700" height="300" className="chart-svg" />
        </div>

        <div className="pie-section">
          <h3>Current Cell Distribution</h3>
          <svg ref={pieRef} width="250" height="250" className="pie-svg" />
          <div className="pie-legend">
            <div className="pie-legend-item">
              <div className="pie-color normal"></div>
              <span>Normal: {simulationData.normalCells}</span>
            </div>
            <div className="pie-legend-item">
              <div className="pie-color tumor"></div>
              <span>Tumor: {simulationData.tumorCells}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="timeline-section">
        <h3>Cumulative Mutation Timeline</h3>
        <svg ref={timelineRef} width="700" height="150" className="timeline-svg" />
      </div>
    </div>
  );
};

export default TumorVisualizer;
