import React from 'react'
import logo from '/workspaces/dnavisualizer/dnavisualizer/src/assets/image.png'
import '/workspaces/dnavisualizer/dnavisualizer/src/Header.css'

export default function Header() {
  return (
    <header>
            <nav>
                <img src={logo} alt="React logo" />
                <span>DNA Visualizer</span>
            </nav>
        </header>
  )
}