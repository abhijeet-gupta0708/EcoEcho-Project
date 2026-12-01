export const NAV = [
  {
    id: "overview",
    path: "/",
    label: "Overview",
    icon: "grid",
    hint: "Command center",
  },
  {
    id: "reports",
    path: "/reports",
    label: "Reports",
    icon: "file",
    hint: "Incident triage",
  },
  {
    id: "volunteers",
    path: "/volunteers",
    label: "Volunteers",
    icon: "users",
    hint: "Response network",
  },
  {
    id: "ai-match",
    path: "/ai-match",
    label: "AI Matcher",
    icon: "sparkles",
    hint: "Smart assignment",
  },
];

export const PAGE_META = {
  "/": {
    eyebrow: "NGO Command Center",
    title: "Overview",
    subtitle: "Live picture of reports, response teams, and activity.",
  },
  "/reports": {
    eyebrow: "Operations",
    title: "Environmental Reports",
    subtitle: "Triage incoming incidents and keep every case moving.",
  },
  "/volunteers": {
    eyebrow: "Response Network",
    title: "Volunteers",
    subtitle: "Know who is available, on task, or offline.",
  },
  "/ai-match": {
    eyebrow: "Smart Assignment",
    title: "AI Volunteer Matcher",
    subtitle: "Pair active reports with the right skills in seconds.",
  },
};
