import React from 'react'
import logo from '/workspaces/dnavisualizer/dnavisualizer/src/assets/image.png'
import '/workspaces/dnavisualizer/dnavisualizer/src/Header.css'

export default function Header() {
  return (
    <header>
            <nav>
                <img src={logo} alt="React logo" />
                <div className="title">
                  <span>GENEX<span style={{fontSize: '1rem'}}>.ai</span></span>
  
                </div>
            </nav>
        </header>
  )
}