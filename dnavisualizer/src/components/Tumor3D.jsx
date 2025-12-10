import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const Tumor3D = ({ historyData, currentGeneration, mutations }) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const cellsRef = useRef([]);
  const tumorGroupRef = useRef(new THREE.Group());
  const normalGroupRef = useRef(new THREE.Group());
  const [selectedCell, setSelectedCell] = useState(null);
  const [cellInfo, setCellInfo] = useState(null);
  const [showMutations, setShowMutations] = useState(false);
  const [viewMode, setViewMode] = useState('mixed');
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

  useEffect(() => {
    if (!containerRef.current || !historyData || historyData.length === 0) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.Fog(0x0f172a, 500, 1500);
    sceneRef.current = scene;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
    camera.position.set(0, 0, 180);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    rendererRef.current = renderer;
    containerRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(100, 100, 100);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0xff6b6b, 0.6);
    pointLight1.position.set(150, 100, 100);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x6366f1, 0.6);
    pointLight2.position.set(-150, -100, 100);
    scene.add(pointLight2);

    scene.add(tumorGroupRef.current);
    scene.add(normalGroupRef.current);

    const axesHelper = new THREE.AxesHelper(100);
    scene.add(axesHelper);

    const gridHelper = new THREE.GridHelper(300, 20, 0x444444, 0x222222);
    gridHelper.position.y = -100;
    scene.add(gridHelper);

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let autoRotate = true;

    renderer.domElement.addEventListener('mousedown', (e) => {
      isDragging = true;
      autoRotate = false;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    renderer.domElement.addEventListener('mousemove', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / width) * 2 - 1;
      mouseRef.current.y = -((e.clientY - rect.top) / height) * 2 + 1;

      if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;

        tumorGroupRef.current.rotation.y += deltaX * 0.01;
        tumorGroupRef.current.rotation.x += deltaY * 0.01;
        normalGroupRef.current.rotation.y += deltaX * 0.01;
        normalGroupRef.current.rotation.x += deltaY * 0.01;

        previousMousePosition = { x: e.clientX, y: e.clientY };
      }
    });

    renderer.domElement.addEventListener('mouseup', () => {
      isDragging = false;
      autoRotate = true;
    });

    renderer.domElement.addEventListener('click', (e) => {
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const allCells = cellsRef.current.map(c => c.mesh);
      const intersects = raycasterRef.current.intersectObjects(allCells);

      if (intersects.length > 0) {
        const clickedMesh = intersects[0].object;
        const cell = cellsRef.current.find(c => c.mesh === clickedMesh);
        if (cell) {
          setSelectedCell(clickedMesh);
          setCellInfo({
            type: cell.isTumor ? 'Tumor Cell' : 'Normal Cell',
            position: {
              x: cell.mesh.position.x.toFixed(2),
              y: cell.mesh.position.y.toFixed(2),
              z: cell.mesh.position.z.toFixed(2)
            },
            mutations: cell.mutations || 0,
            generation: cell.generation || 0,
            fitnessScore: (cell.fitnessScore || 1).toFixed(2),
            cloneId: cell.cloneId || 'N/A'
          });

          clickedMesh.material.emissive.setHex(0xffff00);
        }
      }
    });

    renderer.domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      camera.position.z += e.deltaY * 0.1;
      camera.position.z = Math.max(50, Math.min(500, camera.position.z));
    });

    renderer.domElement.addEventListener('dblclick', () => {
      if (selectedCell) {
        selectedCell.material.emissive.setHex(selectedCell.userData.isTumor ? 0xff4444 : 0x10b981);
        setSelectedCell(null);
        setCellInfo(null);
      }
    });

    const generateCells = (data, generation = 0) => {

      cellsRef.current.forEach(cell => {
        if (cell.mesh.parent) {
          cell.mesh.parent.remove(cell.mesh);
        }
        cell.mesh.geometry.dispose();
        cell.mesh.material.dispose();
      });
      cellsRef.current = [];
      tumorGroupRef.current.clear();
      normalGroupRef.current.clear();

      const tumorCells = data.tumorCells || 0;
      const normalCells = data.normalCells || 0;
      const totalCells = tumorCells + normalCells;

      const distributeInSphere = (count, radius, color, group, isTumor) => {
        const phi = Math.PI * (3 - Math.sqrt(5));
        const clones = Math.ceil(count / 100);

        for (let i = 0; i < count; i++) {
          const cloneIndex = Math.floor(i / (count / clones));
          const y = 1 - (i / Math.max(1, count - 1)) * 2;
          const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
          const theta = phi * i;

          const x = Math.cos(theta) * radiusAtY * radius;
          const z = Math.sin(theta) * radiusAtY * radius;
          const cellY = y * radius;

          const baseCellSize = isTumor ? 3 + Math.random() * 2 : 2 + Math.random() * 1.5;
          const mutationBonus = isTumor ? (generation * 0.1) : 0;
          const cellSize = baseCellSize + mutationBonus;

          const geometry = new THREE.IcosahedronGeometry(cellSize, 4);
          const material = new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.3,
            roughness: 0.6,
            emissive: isTumor ? 0x330000 : 0x003300,
            emissiveIntensity: 0.2,
            wireframe: false
          });

          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x, cellY, z);
          mesh.castShadow = true;
          mesh.receiveShadow = true;

        // Change to not random later maybe
          mesh.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
          );

          group.add(mesh);

          const basefitness = isTumor ? 1.0 + generation * 0.15 : 1.0;
          const mutationCount = isTumor ? Math.floor(generation * (2 + Math.random() * 3)) : 0;
          const fitnessScore = basefitness * (1 + mutationCount * 0.1);

          cellsRef.current.push({
            mesh,
            originalPos: { x, y: cellY, z },
            isTumor,
            generation,
            mutations: mutationCount,
            cloneId: `Clone-${cloneIndex}`,
            fitnessScore: fitnessScore,
            velocity: new THREE.Vector3(
              (Math.random() - 0.5) * 0.5,
              (Math.random() - 0.5) * 0.5,
              (Math.random() - 0.5) * 0.5
            )
          });

          mesh.userData = {
            isTumor,
            generation,
            mutations: mutationCount,
            cloneId: `Clone-${cloneIndex}`,
            fitnessScore
          };
        }
      };

      const cellVolume = Math.pow(10, 3);
      const totalVolume = totalCells * cellVolume;
      const tumorRadius = Math.cbrt((3 * totalVolume) / (4 * Math.PI));
      const normalizedRadius = Math.max(30, Math.min(120, tumorRadius / 2));

      const cloneColors = [0xef4444, 0xff6b6b, 0xff8888, 0xffaaaa];
      const selectedTumorColor = cloneColors[generation % cloneColors.length];

      distributeInSphere(tumorCells, normalizedRadius, selectedTumorColor, tumorGroupRef.current, true);
      distributeInSphere(normalCells, normalizedRadius, 0x10b981, normalGroupRef.current, false);
    };

    let rotationAngle = 0;
    const animate = () => {
      requestAnimationFrame(animate);

      if (autoRotate && !isDragging) {
        rotationAngle += 0.0005 * animationSpeed;
        tumorGroupRef.current.rotation.y = rotationAngle;
        normalGroupRef.current.rotation.y = rotationAngle;
      }

      cellsRef.current.forEach((cell) => {
        if (cell.isTumor) {
          cell.mesh.position.x += cell.velocity.x * 0.03 * animationSpeed;
          cell.mesh.position.y += cell.velocity.y * 0.03 * animationSpeed;
          cell.mesh.position.z += cell.velocity.z * 0.03 * animationSpeed;
        } else {
          cell.mesh.position.x += cell.velocity.x * 0.01 * animationSpeed;
          cell.mesh.position.y += cell.velocity.y * 0.01 * animationSpeed;
          cell.mesh.position.z += cell.velocity.z * 0.01 * animationSpeed;
        }
        const maxDist = 150;
        const dist = cell.mesh.position.length();
        if (dist > maxDist) {
          cell.velocity.multiplyScalar(-0.8);
        }

        cell.mesh.rotation.x += 0.001 * animationSpeed;
        cell.mesh.rotation.y += 0.002 * animationSpeed;

        if (selectedCell === cell.mesh) {
          const scale = 1 + Math.sin(Date.now() * 0.01) * 0.1;
          cell.mesh.scale.set(scale, scale, scale);
        }
      });

      if (viewMode === 'tumor-only') {
        normalGroupRef.current.visible = false;
        tumorGroupRef.current.visible = true;
      } else if (viewMode === 'normal-only') {
        normalGroupRef.current.visible = true;
        tumorGroupRef.current.visible = false;
      } else {
        normalGroupRef.current.visible = true;
        tumorGroupRef.current.visible = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    const latestData = historyData[historyData.length - 1];
    generateCells(latestData, historyData.length - 1);

    const handleResize = () => {
      if (!containerRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement.parentElement === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [historyData, viewMode, animationSpeed]);

  return (
    <div className="tumor-3d-wrapper">
      <div className="tumor-3d-controls">
        <div className="control-group">
          <label>View Mode:</label>
          <select value={viewMode} onChange={(e) => setViewMode(e.target.value)} className="control-select">
            <option value="mixed">Mixed View</option>
            <option value="tumor-only">Tumor Only</option>
            <option value="normal-only">Normal Only</option>
            <option value="clones">Clone Analysis</option>
          </select>
        </div>

        <div className="control-group">
          <label>Animation Speed: {animationSpeed}x</label>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={animationSpeed}
            onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
            className="control-slider"
          />
        </div>

        <div className="control-group">
          <label>
            <input
              type="checkbox"
              checked={showMutations}
              onChange={(e) => setShowMutations(e.target.checked)}
            />
            Show Mutations
          </label>
        </div>
      </div>

      <div
          ref={containerRef}
  style={{
    width: '100%',
    height: '600px',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    background: '#0f172a',
    overflow: 'hidden',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }}
      />

      <div className="tumor-3d-info">
        <p className="info-hint">Click on cells to inspect, Double-click to deselect, Drag to rotate, Scroll to zoom</p>
        {cellInfo && (
          <div className="cell-details-panel">
            <h4>{cellInfo.type}</h4>
            <div className="details-grid">
              <div className="detail">
                <span className="label">Clone ID:</span>
                <span className="value">{cellInfo.cloneId}</span>
              </div>
              <div className="detail">
                <span className="label">Mutations:</span>
                <span className="value">{cellInfo.mutations}</span>
              </div>
              <div className="detail">
                <span className="label">Fitness Score:</span>
                <span className="value">{cellInfo.fitnessScore}x</span>
              </div>
              <div className="detail">
                <span className="label">Generation:</span>
                <span className="value">{cellInfo.generation}</span>
              </div>
              <div className="detail">
                <span className="label">Position:</span>
                <span className="value">({cellInfo.position.x}, {cellInfo.position.y}, {cellInfo.position.z})</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tumor3D;