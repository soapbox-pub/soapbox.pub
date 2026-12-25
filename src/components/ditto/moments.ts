export interface Moment {
  name: string;
  colors: string[];
  /** What the band turns to. All of these carry dark text. */
  band: string;
}

export const MOMENTS: Moment[] = [
  { name: "Lemon soda", colors: ["#ffd234", "#fff3b8", "#a6db3c", "#19e0ea", "#ff8a1f"], band: "#ffd234" },
  { name: "Underwater disco", colors: ["#19e0ea", "#2ee66b", "#7c52e0", "#ff4f98", "#ffd234"], band: "#19e0ea" },
  { name: "Peach sunrise", colors: ["#ffb199", "#ff8a1f", "#ff4f98", "#ffd234", "#fff3da"], band: "#ffb199" },
  { name: "Frog concert", colors: ["#a6db3c", "#2ee66b", "#23c258", "#ffd234", "#ff4f98"], band: "#a6db3c" },
  { name: "Lavender arcade", colors: ["#cbb8ff", "#7c52e0", "#19e0ea", "#ff4f98", "#1d0f30"], band: "#cbb8ff" },
];
