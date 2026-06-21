"use client"

import { useState } from 'react'

const links = ['Consulting', 'AI', 'Academy', 'Careers', 'Contact']
const consultingDropdown = ['HOME', 'Product', 'Agents', 'Integration', 'pricing', 'support']

export default function Navbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false)

  return (
    <nav>
      <div className="brand">
        <span className="mk" />
        <span className="bt">4AT</span>
      </div>
      <div className="links">
        {links.map((label) => {
          if (label === 'Consulting') {
            return (
              <div 
                key={label} 
                className="nav-dropdown-wrapper"
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <a href="#" className="nav-dropdown-trigger">
                  {label} <span className="nav-arrow">▼</span>
                </a>
                {dropdownOpen && (
                  <div className="nav-dropdown-menu">
                    {consultingDropdown.map((subLabel) => (
                      <a key={subLabel} href={`#${subLabel.toLowerCase()}`} className="nav-dropdown-item">
                        {subLabel}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )
          }
          return (
            <a key={label} href="#">
              {label}
            </a>
          )
        })}
      </div>
      <a href="#" className="navcta">
        Let&apos;s talk
      </a>
    </nav>
  )
}
