import React from "react";
import { initials } from "../lib/storage";

export default function Avatar({ name, size = "md", className = "" }) {
  return (
    <span
      className={`avatar avatar-${size} ${className}`.trim()}
      aria-hidden="true"
      title={name}
    >
      {initials(name)}
    </span>
  );
}
