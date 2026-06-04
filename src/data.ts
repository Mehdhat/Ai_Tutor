import { PresetSubject } from "./types";

export const PRESET_SUBJECTS: PresetSubject[] = [
  {
    id: "linear_algebra",
    name: "Linear Algebra",
    category: "Math",
    icon: "Layers",
    description: "Vectors, matrices, linear transformations, eigenvalues, and coordinate systems.",
    themeColor: "from-blue-500/10 to-indigo-500/10 border-blue-500/20 text-blue-400 hover:border-blue-500/50",
    borderColor: "focus-within:ring-blue-500 focus-within:border-blue-500",
    textAccent: "text-blue-500",
    placeholder: "e.g., Vector projection, Eigenvalues, Matrix multiplication"
  },
  {
    id: "python_programming",
    name: "Python Programming",
    category: "Programming",
    icon: "Code",
    description: "Loops, functions, classes, data structures, and algorithmic puzzle solving.",
    themeColor: "from-emerald-500/10 to-teal-500/10 border-emerald-500/20 text-emerald-400 hover:border-emerald-500/50",
    borderColor: "focus-within:ring-emerald-500 focus-within:border-emerald-500",
    textAccent: "text-emerald-500",
    placeholder: "e.g., List comprehensions, Class inheritance, Recursion"
  },
  {
    id: "organic_chemistry",
    name: "Organic Chemistry",
    category: "Science",
    icon: "Beaker",
    description: "Carbon compounds, reactions, synthesis, nomenclature, and functional groups.",
    themeColor: "from-amber-500/10 to-orange-500/10 border-amber-500/20 text-amber-400 hover:border-amber-500/50",
    borderColor: "focus-within:ring-amber-500 focus-within:border-amber-500",
    textAccent: "text-amber-500",
    placeholder: "e.g., Sn1 vs Sn2 reactions, Benzene ring, Chirality"
  },
  {
    id: "world_history",
    name: "World History",
    category: "History",
    icon: "Globe",
    description: "Significant global epochs, civilizations, major turning points, and cultural shifts.",
    themeColor: "from-rose-500/10 to-pink-500/10 border-rose-500/20 text-rose-400 hover:border-rose-500/50",
    borderColor: "focus-within:ring-rose-500 focus-within:border-rose-500",
    textAccent: "text-rose-500",
    placeholder: "e.g., Industrial Revolution, Silk Road trade, Ancient Rome"
  },
  {
    id: "macroeconomics",
    name: "Macroeconomics",
    category: "Business",
    icon: "TrendingUp",
    description: "Inflation, GDP, fiscal systems, aggregate demand, monetary policy, and interest rates.",
    themeColor: "from-violet-500/10 to-purple-500/10 border-violet-500/20 text-violet-400 hover:border-violet-500/50",
    borderColor: "focus-within:ring-violet-500 focus-within:border-violet-500",
    textAccent: "text-violet-500",
    placeholder: "e.g., Supply & Demand curves, Inflation controls, Federal reserve actions"
  },
  {
    id: "creative_writing",
    name: "Literature & Composition",
    category: "Art & Language",
    icon: "PenTool",
    description: "Creative prose, metric patterns, narrative arcs, stylistic devices, and literary analysis.",
    themeColor: "from-cyan-500/10 to-sky-500/10 border-cyan-500/20 text-cyan-400 hover:border-cyan-500/50",
    borderColor: "focus-within:ring-cyan-500 focus-within:border-cyan-500",
    textAccent: "text-cyan-500",
    placeholder: "e.g., Metaphor vs Simile, Character development, Rhetorical devices"
  }
];
