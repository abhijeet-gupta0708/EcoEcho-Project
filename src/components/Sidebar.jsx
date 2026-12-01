import React from "react";
import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import Avatar from "./Avatar";
import { useAuth } from "../context/authStore";
import { NAV } from "../constants/navigation";

export default function Sidebar() {
  const { user, signOut } = useAuth();

  return (
    <aside className="sidebar">
      <NavLink to="/" className="sidebar-brand" aria-label="EcoEcho home">
        <span className="brand-mark">
          <Icon name="leaf" size={22} />
        </span>
        <span className="brand-text">
          <strong>EcoEcho AI</strong>
          <small>NGO Command Center</small>
        </span>
      </NavLink>

      <p className="sidebar-label">Workspace</p>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`.trim()
            }
          >
            <span className="nav-icon">
              <Icon name={item.icon} size={19} />
            </span>
            <span className="nav-copy">
              <strong>{item.label}</strong>
              <small>{item.hint}</small>
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-status">
        <span className="status-dot" />
        <div>
          <strong>All systems live</strong>
          <small>Running fully in your browser</small>
        </div>
      </div>

      <div className="sidebar-footer">
        <Avatar name={user?.name} />
        <div className="sidebar-user">
          <strong>{user?.name || "Guest"}</strong>
          <small>{user?.role || "Demo workspace"}</small>
        </div>
        <button
          type="button"
          className="icon-btn icon-btn-dark"
          onClick={signOut}
          title="Sign out"
          aria-label="Sign out"
        >
          <Icon name="logout" size={18} />
        </button>
      </div>
    </aside>
  );
}
