export const NE_TIMELINE = {
  fps: 30,
  totalSeconds: 60,
  totalFrames: 1800, // 60s @ 30fps
  scenes: {
    intro: { startFrame: 0, durationFrames: 105 },      // 0.0s - 3.5s
    scene1: { startFrame: 105, durationFrames: 210 },   // 3.5s - 10.5s
    scene2: { startFrame: 315, durationFrames: 300 },   // 10.5s - 20.5s
    scene3: { startFrame: 615, durationFrames: 285 },   // 20.5s - 30.0s
    scene4: { startFrame: 900, durationFrames: 285 },   // 30.0s - 39.5s
    scene5: { startFrame: 1185, durationFrames: 300 },  // 39.5s - 49.5s
    scene6: { startFrame: 1485, durationFrames: 315 },  // 49.5s - 60.0s
  },
} as const;

export const NE_COLORS = {
  navy: "#071426",
  navyLight: "#0D2240",
  forest: "#0D4F3C",
  sky: "#38BDF8",
  gold: "#F5C542",
  goldDark: "#C8961E",
  saffron: "#FF9933",
  white: "#F8FAFC",
  muted: "#CBD5E1",
};

export const NE_STATES = [
  { id: "SK", name: "Sikkim", cx: 115, cy: 175 },
  { id: "AR", name: "Arunachal Pradesh", cx: 345, cy: 115 },
  { id: "AS", name: "Assam", cx: 265, cy: 205 },
  { id: "NL", name: "Nagaland", cx: 380, cy: 215 },
  { id: "ML", name: "Meghalaya", cx: 215, cy: 245 },
  { id: "MN", name: "Manipur", cx: 360, cy: 280 },
  { id: "TR", name: "Tripura", cx: 235, cy: 315 },
  { id: "MZ", name: "Mizoram", cx: 310, cy: 340 },
] as const;

export const FOCUS_SECTORS = [
  { icon: "🌾", label: "Agriculture" },
  { icon: "🎓", label: "Education" },
  { icon: "🛣️", label: "Roads" },
  { icon: "🏥", label: "Healthcare" },
  { icon: "🏔️", label: "Tourism" },
  { icon: "💧", label: "Water Supply" },
  { icon: "📡", label: "Digital Connectivity" },
  { icon: "⚡", label: "Power" },
] as const;
