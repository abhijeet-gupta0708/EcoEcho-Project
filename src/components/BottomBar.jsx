import React from "react";
import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import { NAV } from "../constants/navigation";

export default function BottomBar() {
  return (
    <nav className="bottom-bar" aria-label="Mobile navigation">
      {NAV.map((item) => (
        <NavLink
          key={item.id}
          to={item.path}
          end={item.path === "/"}
          className={({ isActive }) =>
            `bottom-nav-item ${isActive ? "active" : ""}`.trim()
          }
        >
          <span className="bottom-nav-icon">
            <Icon name={item.icon} size={20} />
          </span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
