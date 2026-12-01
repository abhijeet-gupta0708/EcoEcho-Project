import React from "react";
import Icon from "./Icon";

export default function MetricCard({
  label,
  value,
  sub,
  icon,
  accent = "#0f9f6e",
}) {
  return (
    <article className="metric-card">
      <div className="metric-head">
        <span className="metric-label">{label}</span>
        <span
          className="metric-icon"
          style={{ color: accent, background: `${accent}16` }}
        >
          <Icon name={icon} size={19} />
        </span>
      </div>

      <p className="metric-value" style={{ color: accent }}>
        {value}
      </p>

      {sub && <p className="metric-sub">{sub}</p>}
    </article>
  );
}
