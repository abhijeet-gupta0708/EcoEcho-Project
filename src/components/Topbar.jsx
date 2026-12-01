import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Avatar from "./Avatar";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "../context/authStore";
import { PAGE_META } from "../constants/navigation";

export default function Topbar() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const meta = PAGE_META[location.pathname] || PAGE_META["/"];

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleSignOut = () => {
    setMenuOpen(false);
    signOut();
    toast.success("You're signed out. See you soon!");
    navigate("/login", { replace: true });
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div>
          <p className="topbar-eyebrow">{meta.eyebrow}</p>
          <h1 className="topbar-title">{meta.title}</h1>
        </div>
      </div>

      <div className="topbar-actions">
        <span className="demo-pill" title="This workspace uses browser storage only">
          <span className="status-dot" />
          Demo mode
        </span>

        <ThemeToggle />

        <div className="user-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="user-chip"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <Avatar name={user?.name} size="sm" />
            <span className="user-chip-text">
              <strong>{user?.name}</strong>
              <small>{user?.role}</small>
            </span>
            <Icon
              name="chevron-down"
              size={16}
              className={`chevron ${menuOpen ? "open" : ""}`.trim()}
            />
          </button>

          {menuOpen && (
            <div className="user-menu" role="menu">
              <div className="user-menu-head">
                <Avatar name={user?.name} size="lg" />
                <div>
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                  <span className="user-menu-org">
                    {user?.organization || "EcoEcho Foundation"}
                  </span>
                </div>
              </div>

              <div className="user-menu-meta">
                <span>
                  <Icon name="shield" size={15} /> Local demo account
                </span>
                <span>
                  <Icon name="clock" size={15} /> Session saved in this browser
                </span>
              </div>

              <button
                type="button"
                className="user-menu-item danger"
                role="menuitem"
                onClick={handleSignOut}
              >
                <Icon name="logout" size={17} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
