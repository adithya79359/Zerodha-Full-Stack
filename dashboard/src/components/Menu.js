import React from "react";
import { NavLink } from "react-router-dom";

const menuItems = [
  { to: "/", label: "Dashboard" },
  { to: "/orders", label: "Orders" },
  { to: "/holdings", label: "Holdings" },
  { to: "/positions", label: "Positions" },
  { to: "/funds", label: "Funds" },
  { to: "/apps", label: "Apps" },
];

const Menu = () => (
  <div className="menu-container">
    <img src={`${process.env.PUBLIC_URL}/logo.png`} alt="Zerodha" style={{ width: "50px" }} />
    <div className="menus">
      <nav aria-label="Dashboard navigation">
        <ul>
          {menuItems.map(({ to, label }) => (
            <li key={to}>
              <NavLink to={to} end={to === "/"} style={{ textDecoration: "none" }}>
                {({ isActive }) => <p className={isActive ? "menu selected" : "menu"}>{label}</p>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <hr />
      <div className="profile" aria-label="Demo profile">
        <div className="avatar">ZU</div>
        <p className="username">USERID</p>
      </div>
    </div>
  </div>
);

export default Menu;
