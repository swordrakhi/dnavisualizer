import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const Tumor3D = ({ historyData, currentGeneration }) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const cellsRef = useRef([]);
  const tumorGroupRef = useRef(new THREE.Group());
  const normalGroupRef = useRef(new THREE.Group());
  const animationIdRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !historyData || historyData.length === 0) return;


    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    sceneRef.current = scene;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
    camera.position.set(0, 0, 150);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    rendererRef.current = renderer;
    containerRef.current.appendChild(renderer.domElement);
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 0.8);
    pointLight.position.set(100, 100, 100);
    scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0x6366f1, 0.5);
    pointLight2.position.set(-100, -100, 100);
    scene.add(pointLight2);

    scene.add(tumorGroupRef.current);
    scene.add(normalGroupRef.current);

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    renderer.domElement.addEventListener('mousedown', (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    renderer.domElement.addEventListener('mousemove', (e) => {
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
    });

    renderer.domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      camera.position.z += e.deltaY * 0.1;
      camera.position.z = Math.max(50, Math.min(500, camera.position.z));
    });

    
    const generateCells = (data) => {

      cellsRef.current.forEach(cell => {
        if (cell.mesh.parent) {
          cell.mesh.parent.remove(cell.mesh);
        }
      });
      cellsRef.current = [];
      tumorGroupRef.current.clear();
      normalGroupRef.current.clear();

      const tumorCells = data.tumorCells || 0;
      const normalCells = data.normalCells || 0;
      const totalCells = tumorCells + normalCells;

      if (totalCells === 0) return;

      const distributeInSphere = (count, radius, color, group, isTumor) => {
        const phi = Math.PI * (3 - Math.sqrt(5));

        for (let i = 0; i < count; i++) {
          const y = 1 - (i / Math.max(1, count - 1)) * 2;
          const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
          const theta = phi * i;

          const x = Math.cos(theta) * radiusAtY * radius;
          const z = Math.sin(theta) * radiusAtY * radius;
          const cellY = y * radius;

          const cellSize = isTumor ? 3 + Math.random() * 2 : 2 + Math.random() * 1.5;

          const geometry = new THREE.IcosahedronGeometry(cellSize, 3);
          const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: isTumor ? 0xff4444 : 0x10b981,
            shininess: 100,
            wireframe: false
          });

          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x, cellY, z);
          mesh.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
          );

          group.add(mesh);

          cellsRef.current.push({
            mesh,
            originalPos: { x, y: cellY, z },
            isTumor,
            velocity: new THREE.Vector3(
              (Math.random() - 0.5) * 0.5,
              (Math.random() - 0.5) * 0.5,
              (Math.random() - 0.5) * 0.5
            )
          });
        }
      };

      const cellVolume = Math.pow(10, 3);
      const totalVolume = totalCells * cellVolume;
      const tumorRadius = Math.cbrt((3 * totalVolume) / (4 * Math.PI));
      const normalizedRadius = Math.max(30, Math.min(120, tumorRadius / 2));

      distributeInSphere(tumorCells, normalizedRadius, 0xef4444, tumorGroupRef.current, true);
      distributeInSphere(normalCells, normalizedRadius, 0x10b981, normalGroupRef.current, false);
    };

  
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      tumorGroupRef.current.rotation.y += 0.001;
      normalGroupRef.current.rotation.y += 0.001;

      cellsRef.current.forEach((cell) => {
        cell.mesh.position.x += cell.velocity.x * 0.02;
        cell.mesh.position.y += cell.velocity.y * 0.02;
        cell.mesh.position.z += cell.velocity.z * 0.02;

        const maxDist = 150;
        const dist = cell.mesh.position.length();
        if (dist > maxDist) {
          cell.velocity.multiplyScalar(-1);
        }

        cell.mesh.rotation.x += 0.001;
        cell.mesh.rotation.y += 0.002;
      });

      renderer.render(scene, camera);
    };

    animate();

    const latestData = historyData[historyData.length - 1];
    generateCells(latestData);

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
      renderer.domElement.removeEventListener('mousedown', null);
      renderer.domElement.removeEventListener('mousemove', null);
      renderer.domElement.removeEventListener('mouseup', null);
      renderer.domElement.removeEventListener('wheel', null);
      
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      
      if (containerRef.current && renderer.domElement.parentElement === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      
      renderer.dispose();
      cellsRef.current = [];
    };
  }, [historyData]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '600px',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        background: '#0f172a',
        overflow: 'hidden'
      }}
    />
  );
};

export default Tumor3D;