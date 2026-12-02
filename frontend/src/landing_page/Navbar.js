import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navClass = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;
  return (
    <nav
      className="navbar navbar-expand-lg border-bottom"
      aria-label="Main navigation"
      style={{ backgroundColor: "#FFF" }}
    >
      <div className="container p-2">
        <Link className="navbar-brand" to="/" onClick={() => setIsOpen(false)}>
          <img
            src="/media/images/logo.svg"
            style={{ width: "25%" }}
            alt="Logo"
          />
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-controls="navbarSupportedContent"
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={`collapse navbar-collapse${isOpen ? " show" : ""}`} id="navbarSupportedContent">
          <div className="d-flex">
            <ul className="navbar-nav mb-lg-0">
              <li className="nav-item">
                <NavLink className={navClass} to="/signup" onClick={() => setIsOpen(false)}>
                  Signup
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/about" onClick={() => setIsOpen(false)}>
                  About
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/product" onClick={() => setIsOpen(false)}>
                  Product
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/pricing" onClick={() => setIsOpen(false)}>
                  Pricing
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/support" onClick={() => setIsOpen(false)}>
                  Support
                </NavLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
