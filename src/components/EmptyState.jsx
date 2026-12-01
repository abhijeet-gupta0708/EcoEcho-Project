import React from "react";
import Icon from "./Icon";

export default function EmptyState({
  icon = "leaf",
  title,
  description,
  action,
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={24} />
      </span>
      <h3 className="empty-title">{title}</h3>
      {description && <p className="empty-text">{description}</p>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}
