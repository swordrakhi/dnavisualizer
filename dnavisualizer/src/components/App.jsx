import React, { useState } from "react";
import Header from "./Header";
import DnaInput from "./DnaInput";
import DnaVisualizer from "./DnaVisualizer";
import MutationSimulator from "./MutationSimulator";
import ParameterControls from "./ParameterControls";
import StatisticsPanel from "./StatisticsPanel";
import TumorVisualizer from "./TumorVisualizer";
import "../App.css";

function App() {
  const [dnaSequence, setDnaSequence] = useState("");

  return (
    <div className="app-container">
      <Header />
      <main>
        <section className="input-section">
          <DnaInput onSequenceLoaded={setDnaSequence} />
          <ParameterControls />
        </section>
        <section className="visualization-section">
          <DnaVisualizer sequence={dnaSequence} />
          <MutationSimulator sequence={dnaSequence} />
          <TumorVisualizer sequence={dnaSequence} />
        </section>
        <section className="stats-section">
          <StatisticsPanel sequence={dnaSequence} />
        </section>
      </main>
    </div>
  );
}

export default App;