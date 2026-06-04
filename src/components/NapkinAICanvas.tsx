import React, { useState, useEffect } from "react";
import { 
  Sparkles, Book, HelpCircle, X, Edit3, Send, Play, RotateCcw, Plus, 
  Trash2, Layers, Cpu, Compass, Settings, Zap, BookOpen, Layers2, 
  Activity, Info, Layers3, Flame, Database, Shield, Radio, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Message, TutorSession } from "../types";

// Canvas visual themes type definitions
interface CanvasTheme {
  id: string;
  name: string;
  bg: string;
  grid: string;
  cardBg: string;
  borderClass: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentGlow: string;
  nodeSelected: string;
}

const CANVAS_THEMES: CanvasTheme[] = [
  {
    id: "lavender_dream",
    name: "Lavender Dream",
    bg: "bg-radial from-[#FAF5FF] to-[#E9D5FF]",
    grid: "[background-image:linear-gradient(rgba(139,92,246,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.06)_1px,transparent_1px)] [background-size:20px_20px]",
    cardBg: "bg-white/95 backdrop-blur-md border border-[#D8B4FE]/50 shadow-sm",
    borderClass: "border-[#E9D5FF]",
    textPrimary: "text-[#581C87]",
    textSecondary: "text-[#8B5CF6]",
    accent: "bg-[#8B5CF6] text-white shadow-lg shadow-purple-500/10",
    accentGlow: "purple-500",
    nodeSelected: "bg-[#7C3AED] text-white border-2 border-white shadow-md shadow-[#D8B4FE]"
  },
  {
    id: "blueprint",
    name: "Architect Blueprint",
    bg: "bg-radial from-[#0f2c59] to-[#0a1e3f]",
    grid: "[background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:20px_20px]",
    cardBg: "bg-[#0b2447]/95 backdrop-blur-md border border-sky-550/30",
    borderClass: "border-[#1a3a66] border-sky-500/25",
    textPrimary: "text-[#e2f1ff]",
    textSecondary: "text-sky-300 /80",
    accent: "bg-sky-500 text-white shadow-lg shadow-sky-500/30",
    accentGlow: "sky-550",
    nodeSelected: "bg-yellow-400 text-slate-900 border-2 border-white"
  },
  {
    id: "sunset_neon",
    name: "Sunset Retro Grid",
    bg: "bg-radial from-[#1e0b36] to-[#0c021a]",
    grid: "[background-image:linear-gradient(rgba(255,0,128,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,128,0.08)_1px,transparent_1px)] [background-size:16px_16px]",
    cardBg: "bg-[#1f0e3d]/90 backdrop-blur-md border border-pink-550/35",
    borderClass: "border-[#40126f] border-pink-500/20",
    textPrimary: "text-[#ffdcf0]",
    textSecondary: "text-pink-400/80",
    accent: "bg-pink-600 text-white shadow-lg shadow-pink-600/30",
    accentGlow: "pink-550",
    nodeSelected: "bg-cyan-400 text-slate-955 border-2 border-cyan-300"
  },
  {
    id: "warm_notebook",
    name: "Craft Diary",
    bg: "bg-radial from-[#fdfbf7] to-[#f5f1e6]",
    grid: "[background-image:radial-gradient(#d5cebe_1.2px,transparent_1.2px)] [background-size:16px_16px]",
    cardBg: "bg-white border-2 border-[#ded8c9] shadow-md",
    borderClass: "border-[#ded8c9]",
    textPrimary: "text-[#3e3a35]",
    textSecondary: "text-[#8b5a2b]",
    accent: "bg-[#8b5a2b] text-white shadow-md shadow-amber-900/15",
    accentGlow: "amber-700",
    nodeSelected: "bg-[#8b5a2b] text-white border-2 border-[#fdfbf7]"
  },
  {
    id: "forest_lab",
    name: "Forest Academy",
    bg: "bg-radial from-[#062c21] to-[#02140f]",
    grid: "[background-image:linear-gradient(rgba(147,197,253,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(147,197,253,0.05)_1px,transparent_1px)] [background-size:24px_24px]",
    cardBg: "bg-[#042118]/95 backdrop-blur-md border border-emerald-500/25",
    borderClass: "border-emerald-950 border-emerald-500/20",
    textPrimary: "text-[#ecfdf5]",
    textSecondary: "text-emerald-350/80",
    accent: "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25",
    accentGlow: "amber-550",
    nodeSelected: "bg-emerald-400 text-slate-950 border-2 border-emerald-300"
  },
  {
    id: "slate_academic",
    name: "Modern Slate",
    bg: "bg-radial from-[#f8fafc] to-[#e2e8f0]",
    grid: "[background-image:linear-gradient(rgba(99,102,241,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.04)_1px,transparent_1px)] [background-size:20px_20px]",
    cardBg: "bg-white border border-slate-200/80 shadow-xs",
    borderClass: "border-slate-200/85",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-500",
    accent: "bg-indigo-650 text-white shadow-lg shadow-indigo-600/10",
    accentGlow: "indigo-650",
    nodeSelected: "bg-violet-650 text-white border-2 border-white shadow-md shadow-violet-200"
  }
];

interface CustomMindNode {
  id: string;
  label: string;
  desc: string;
  color: string;
  x: number;
  y: number;
  isCustom?: boolean;
}

interface NapkinAICanvasProps {
  session: TutorSession;
  studentLevel: string;
  colors: {
    bg: string;
    textBg: string;
    accent: string;
    ring: string;
  };
  onClose?: () => void;
}

export default function NapkinAICanvas({ session, studentLevel, colors, onClose }: NapkinAICanvasProps) {
  const [activeTab, setActiveTab] = useState<"sketch" | "textbook" | "formulas" | "layers">("sketch");
  const [selectedTheme, setSelectedTheme] = useState<CanvasTheme>(CANVAS_THEMES[0]); // Default to Lavender Dream
  
  // Custom interactive whiteboard / mindmap state
  const [customNodes, setCustomNodes] = useState<CustomMindNode[]>([]);
  const [newNodeText, setNewNodeText] = useState<string>("");
  const [newNodeColor, setNewNodeColor] = useState<string>("rose");
  const [selectedMindNode, setSelectedMindNode] = useState<string | null>(null);

  // Subject Domain auto-detector
  const getSubjectDomain = (): "computer_science" | "mathematics" | "physics" | "databases" | "networking" | "chemistry" | "general" => {
    const s = session.subject.toLowerCase();
    if (s.includes("python") || s.includes("algorithm") || s.includes("code") || s.includes("program") || s.includes("tree")) {
      return "computer_science";
    }
    if (s.includes("math") || s.includes("calculus") || s.includes("algebra") || s.includes("integral") || s.includes("geometry") || s.includes("trig")) {
      return "mathematics";
    }
    if (s.includes("physics") || s.includes("force") || s.includes("vector") || s.includes("gravity") || s.includes("mechanic")) {
      return "physics";
    }
    if (s.includes("database") || s.includes("schema") || s.includes("sql") || s.includes("index") || s.includes("join")) {
      return "databases";
    }
    if (s.includes("network") || s.includes("router") || s.includes("internet") || s.includes("packet") || s.includes("socket")) {
      return "networking";
    }
    if (s.includes("chemistry") || s.includes("chem") || s.includes("molecule") || s.includes("atom") || s.includes("covalent")) {
      return "chemistry";
    }
    return "general";
  };

  const domain = getSubjectDomain();

  // Load baseline parsed nodes on session change
  useEffect(() => {
    const baseline: CustomMindNode[] = [];
    const baseTopic = session.subject.split(" - ")[0] || session.subject;
    
    // Core node
    baseline.push({
      id: "root-node",
      label: baseTopic,
      desc: `Core study module exploring fundamentals, mental metaphors and models of ${baseTopic}.`,
      color: "indigo",
      x: 180,
      y: 110
    });

    const addedWords = new Set<string>();
    addedWords.add(baseTopic.toLowerCase());

    // Scan messages for key concepts
    session.messages.forEach((msg) => {
      if (msg.role === "assistant") {
        const matches = msg.content.match(/\*\*([^*]+)\*\*/g);
        if (matches) {
          matches.forEach((m) => {
            const word = m.replace(/\*\*/g, "").trim();
            if (word.length > 3 && word.length < 22 && !addedWords.has(word.toLowerCase())) {
              baseline.push({
                id: `node-${baseline.length}`,
                label: word,
                desc: `Socratic extract covering the mechanics and formulation of **${word}**.`,
                color: ["rose", "orange", "emerald", "sky", "violet"][baseline.length % 5],
                x: 0, // Computed below
                y: 0
              });
              addedWords.add(word.toLowerCase());
            }
          });
        }
      }
    });

    // Backfill standard placeholders if minimal chat definitions
    if (baseline.length === 1) {
      baseline.push(
        { id: "node-1", label: "Baseline Logic", desc: "First-principle axioms and models guiding the chapter's focus.", color: "emerald", x: 60, y: 50 },
        { id: "node-2", label: "Famous Analogies", desc: "Intuitive metaphors connecting formulas with clear physical shapes.", color: "orange", x: 280, y: 50 },
        { id: "node-3", label: "Real Applications", desc: "Everyday devices and software patterns running these logic equations.", color: "violet", x: 180, y: 190 }
      );
    }

    // Distribute nodes circularly around root if they don't have predefined positions
    const root = baseline[0];
    const rest = baseline.slice(1);
    const numNodes = rest.length;
    const angleStep = (2 * Math.PI) / (numNodes || 1);
    const radiusX = 110;
    const radiusY = 65;

    const positioned = [
      root,
      ...rest.map((node, i) => {
        if (node.x !== 0) return node; // Keep presets
        const angle = i * angleStep;
        return {
          ...node,
          x: Math.round(root.x + radiusX * Math.cos(angle)),
          y: Math.round(root.y + radiusY * Math.sin(angle))
        };
      })
    ];

    setCustomNodes(positioned.slice(0, 8)); // Max 8 concept circles
  }, [session]);

  const handleAddCustomConcept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeText.trim()) return;
    const rootX = 180;
    const rootY = 110;
    const angle = Math.random() * Math.PI * 2;
    const dist = 75 + Math.random() * 50;

    const newConcept: CustomMindNode = {
      id: `custom-${Date.now()}`,
      label: newNodeText.trim(),
      desc: "User custom annotator. Connect theory blocks with your personal scribble notes.",
      color: newNodeColor,
      x: Math.round(rootX + dist * Math.cos(angle)),
      y: Math.round(rootY + dist * Math.sin(angle)),
      isCustom: true
    };
    setCustomNodes([...customNodes, newConcept]);
    setNewNodeText("");
  };

  const handleRemoveNode = (id: string) => {
    setCustomNodes(customNodes.filter(n => n.id !== id));
    if (selectedMindNode === id) setSelectedMindNode(null);
  };

  // --- TAB 2: SIMULATIONS DETAILED STATE ---
  
  // Computer Science - BST state
  const [bstSearchTarget, setBstSearchTarget] = useState<number>(35);
  const [activeBstPath, setActiveBstPath] = useState<number[]>([]);
  const [traversalType, setTraversalType] = useState<"pre" | "in" | "post">("in");

  // Math - Integral state
  const [mathCurveType, setMathCurveType] = useState<"quadratic" | "sin" | "sqrt">("quadratic");
  const [calcIntervals, setCalcIntervals] = useState<number>(12);

  // Physics - Inclined Plane state
  const [physicsMass, setPhysicsMass] = useState<number>(5); // kg
  const [inclinedAngle, setInclinedAngle] = useState<number>(30); // deg
  const [frictionCoeff, setFrictionCoeff] = useState<number>(0.25); // coefficient μ
  const [isSimulationSliding, setIsSimulationSliding] = useState<boolean>(false);
  const [simulationXPos, setSimulationXPos] = useState<number>(0);

  // Databases state
  const [activeDbJoinType, setActiveDbJoinType] = useState<"inner" | "left" | "right">("inner");
  const studentRecords = [
    { id: 101, name: "Lucas", age: 19, rank: "A" },
    { id: 102, name: "Sophia", age: 21, rank: "S" },
    { id: 103, name: "David", age: 20, rank: "B" },
    { id: 104, name: "Emma", age: 22, rank: "A" }
  ];
  const locksRecords = [
    { stud_id: 101, course: "Calculus", grade: "A+" },
    { stud_id: 102, course: "CompSci", grade: "S" },
    { stud_id: 104, course: "Biology", grade: "B" },
    { stud_id: 108, course: "Chemistry", grade: "A" }
  ];

  // Networking state
  const [activeNetPacketType, setActiveNetPacketType] = useState<"tcp" | "udp" | "dns">("tcp");
  const [congestionLevel, setCongestionLevel] = useState<"low" | "medium" | "heavy">("medium");
  const [activeRoutingPackets, setActiveRoutingPackets] = useState<{ id: number; percent: number; status: "routing" | "firewall" | "dest" | "dropped" }[]>([]);
  const [packetCounter, setPacketCounter] = useState<number>(0);

  // Chemistry elements configurations
  const [chemActiveElement, setChemActiveElement] = useState<"H" | "He" | "C" | "O" | "Ne">("C");
  const [orbitalRotationActive, setOrbitalRotationActive] = useState<boolean>(true);
  
  // Element descriptor dictionary
  const chemDictionary = {
    H: { name: "Hydrogen", atomicNo: 1, config: "1s¹", desc: "Single outer shell reactive electron. Highly gaseous fuel compound.", val: 1 },
    He: { name: "Helium", atomicNo: 2, config: "1s²", desc: "Extremely stable noble gas. First complete shell configuration.", val: 2 },
    C: { name: "Carbon", atomicNo: 6, config: "[He] 2s² 2p²", desc: "The foundational brick of organic structures. 4 covalent ports.", val: 4 },
    O: { name: "Oxygen", atomicNo: 8, config: "[He] 2s² 2p⁴", desc: "Highly reactive oxidizing elemental cluster crucial for respiratory loops.", val: 6 },
    Ne: { name: "Neon", atomicNo: 10, config: "[He] 2s² 2p⁶", desc: "Stable glowing gas. Outer valency octet completely satisfied.", val: 8 }
  };

  const currentElementData = chemDictionary[chemActiveElement];

  // Packet animation hook
  useEffect(() => {
    if (activeRoutingPackets.length === 0) return;
    const interval = setInterval(() => {
      setActiveRoutingPackets((prev) => 
        prev
          .map((pkt) => {
            let nextPct = pkt.percent + 4;
            let currentStatus = pkt.status;
            
            // Congestion drops logic
            if (nextPct >= 40 && nextPct < 45 && currentStatus === "routing") {
              const dropThreshold = congestionLevel === "low" ? 0.05 : congestionLevel === "medium" ? 0.15 : 0.45;
              if (Math.random() < dropThreshold) {
                currentStatus = "dropped";
              } else {
                currentStatus = "firewall";
              }
            }

            if (nextPct >= 75 && currentStatus === "firewall") {
              currentStatus = "dest";
            }

            return { ...pkt, percent: nextPct, status: currentStatus };
          })
          .filter((pkt) => pkt.percent <= 100 && pkt.status !== "dropped")
      );
    }, 50);
    return () => clearInterval(interval);
  }, [activeRoutingPackets, congestionLevel]);

  const handleLaunchNetworkPacket = () => {
    setPacketCounter(c => c + 1);
    setActiveRoutingPackets(prev => [
      ...prev,
      { id: packetCounter, percent: 0, status: "routing" }
    ]);
  };

  const handleTriggerBstSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const sequence: number[] = [];
    const target = Number(bstSearchTarget);
    
    // Simulate step search paths inside static balance tree:
    let curr = 50;
    while (curr !== undefined) {
      sequence.push(curr);
      if (curr === target) break;
      if (target < curr) {
        curr = curr === 50 ? 25 : curr === 25 ? 12 : curr === 75 ? 60 : undefined!;
      } else {
        curr = curr === 50 ? 75 : curr === 25 ? 35 : curr === 75 ? 85 : undefined!;
      }
    }
    setActiveBstPath(sequence);
  };

  // BST Traversal sequences representation
  const getBstTraversalText = () => {
    if (traversalType === "in") return "12 → 25 → 35 → 50 → 60 → 75 → 85 [Perfect Ascending order]";
    if (traversalType === "pre") return "50 → 25 → 12 → 35 → 75 → 60 → 85 [Parent-first hierarchy]";
    return "12 → 35 → 25 → 60 → 85 → 75 → 50 [Leafs‑first bottom‑up compilation]";
  };

  // Incline plane animation timer
  useEffect(() => {
    if (!isSimulationSliding) return;
    const interval = setInterval(() => {
      setSimulationXPos((p) => {
        if (p >= 100) {
          setIsSimulationSliding(false);
          return 0; // Reset
        }
        // Calculate raw slide acceleration based on gravity & friction
        const angleRad = (inclinedAngle * Math.PI) / 180;
        const g = 9.8;
        const parallelA = g * Math.sin(angleRad);
        const frictionA = frictionCoeff * g * Math.cos(angleRad);
        const netAcceleration = Math.max(0, parallelA - frictionA);
        
        // Speed up sliding relative to calculated acceleration factor
        return p + Math.max(1, netAcceleration * 0.4);
      });
    }, 40);
    return () => clearInterval(interval);
  }, [isSimulationSliding, inclinedAngle, frictionCoeff]);

  // Math Curve computations
  const getMathematicsIntegrals = () => {
    // Computes integrals based on curve and interval splits
    let limitValue = 0;
    let approximateValue = 0;
    
    if (mathCurveType === "quadratic") {
      limitValue = 0.3333; // ∫x² dx from 0 to 1
      // Riemann sum calculation
      let sum = 0;
      for (let i = 0; i < calcIntervals; i++) {
        const x = i / calcIntervals;
        sum += (x * x) * (1 / calcIntervals);
      }
      approximateValue = sum;
    } else if (mathCurveType === "sin") {
      limitValue = 1.0; // ∫sin(x) dx from 0 to π/2
      let sum = 0;
      for (let i = 0; i < calcIntervals; i++) {
        const x = (i / calcIntervals) * (Math.PI / 2);
        sum += Math.sin(x) * ((Math.PI / 2) / calcIntervals);
      }
      approximateValue = sum;
    } else {
      limitValue = 0.6667; // ∫√x dx from 0 to 1
      let sum = 0;
      for (let i = 0; i < calcIntervals; i++) {
        const x = i / calcIntervals;
        sum += Math.sqrt(x) * (1 / calcIntervals);
      }
      approximateValue = sum;
    }
    return { limit: limitValue, approx: approximateValue };
  };

  const { limit: mathLimit, approx: mathApprox } = getMathematicsIntegrals();

  // Textbook Title mapping based on subject
  const getTextbookRecommendations = () => {
    switch (domain) {
      case "computer_science":
        return {
          title: "Introduction to Algorithms (CLRS)",
          author: "Cormen, Leiserson, Rivest, Stein",
          metaphor: "Evaluating computational invariants via optimal recursion trees."
        };
      case "mathematics":
        return {
          title: "Calculus: Early Transcendentals",
          author: "James Stewart",
          metaphor: "Accumulating infinite spatial widths via Riemann's rectangular intervals."
        };
      case "physics":
        return {
          title: "Classical Mechanics Standard",
          author: "Halliday, Resnick & Walker",
          metaphor: "Decomposing gravitational forces along customized normal plane axes."
        };
      case "databases":
        return {
          title: "Database System Concepts Architecture",
          author: "Silberschatz, Korth, Sudarshan",
          metaphor: "Hashing relational nodes to index fast, ignoring empty outer bounds."
        };
      case "networking":
        return {
          title: "Computer Networking: A Top-Down Approach",
          author: "James Kurose, Keith Ross",
          metaphor: "Routing packets across sliding window socket queues under heavy delay."
        };
      case "chemistry":
        return {
          title: "Chemical Principles & Orbital Shells",
          author: "Clayden, Greeves & Warren",
          metaphor: "Completing valence octet electron configurations through shared covalent clouds."
        };
      default:
        return {
          title: "The Universal Academy Guidebook",
          author: "Consolidated Academic Press",
          metaphor: "Visualizing dry, complex texts into vibrant animated bento canvas maps."
        };
    }
  };

  const currentBook = getTextbookRecommendations();

  return (
    <div className={`w-full lg:w-[480px] xl:w-[530px] border-t lg:border-t-0 lg:border-l border-slate-200/80 flex flex-col h-full shrink-0 ${selectedTheme.bg} transition-colors duration-500`}>
      
      {/* 1. Header & Dynamic Theme Selector */}
      <div className="p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/75 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1 px-1.5 rounded bg-amber-500 text-white font-extrabold text-[10px] uppercase animate-pulse">
              Live
            </div>
            <div>
              <h2 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" style={{ animationDuration: "10s" }} />
                Napkin AI Visualizer Studio
              </h2>
              <p className="text-[10px] text-slate-650 font-semibold mt-0.5">Graphics tracking of key textbook components</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase hidden sm:inline">Theme:</span>
            <select
              value={selectedTheme.id}
              onChange={(e) => {
                const found = CANVAS_THEMES.find(t => t.id === e.target.value);
                if (found) setSelectedTheme(found);
              }}
              className="text-[10px] font-extrabold bg-slate-100 hover:bg-slate-200/80 text-slate-700 px-2.5 py-1 rounded-md border-none cursor-pointer focus:ring-1 focus:ring-indigo-500 outline-none"
            >
              {CANVAS_THEMES.map(theme => (
                <option key={theme.id} value={theme.id}>{theme.name}</option>
              ))}
            </select>
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition cursor-pointer"
                title="Minimize Canvas"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 2. Primary Workspace Navigation Tabs */}
        <div className="grid grid-cols-4 bg-slate-100/90 p-1 rounded-xl text-[10.5px] font-black text-slate-500 gap-1">
          <button 
            onClick={() => setActiveTab("sketch")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "sketch" 
                ? "bg-white text-slate-900 shadow-xs" 
                : "hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Sketch</span>
          </button>
          <button 
            onClick={() => setActiveTab("textbook")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "textbook" 
                ? "bg-white text-slate-900 shadow-xs" 
                : "hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Lab</span>
          </button>
          <button 
            onClick={() => setActiveTab("formulas")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "formulas" 
                ? "bg-white text-slate-900 shadow-xs" 
                : "hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Equations</span>
          </button>
          <button 
            onClick={() => setActiveTab("layers")}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "layers" 
                ? "bg-white text-slate-900 shadow-xs" 
                : "hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <Layers3 className="w-3.5 h-3.5" />
            <span>Layers</span>
          </button>
        </div>
      </div>

      {/* 3. Main Workspace Area */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-5 relative ${selectedTheme.grid}`}>
        
        {/* Authoritative Textbook banner */}
        <div className="bg-white/95 dark:bg-slate-950/95 border border-slate-200/50 rounded-2xl p-4 shadow-3xs">
          <div className="flex gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl h-10 w-10 flex items-center justify-center border border-indigo-100 shrink-0">
              <Book className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] font-black uppercase text-indigo-600 block tracking-wider">Authoritative Literature Reading</span>
              <h4 className="text-xs font-black text-slate-800 leading-snug">
                📚 {currentBook.title}
              </h4>
              <p className="text-[10px] text-slate-450 font-medium">by {currentBook.author}</p>
              <p className="text-[11px] text-slate-650 italic leading-relaxed border-l-2 border-indigo-300 pl-2.5 mt-1.5">
                "{currentBook.metaphor}"
              </p>
            </div>
          </div>
        </div>

        {/* Tab content renderer with animations */}
        <AnimatePresence mode="wait">
          
          {/* TAB 1: SKETCH / INTERACTIVE COGNITIVE MINDMAP */}
          {activeTab === "sketch" && (
            <motion.div
              key="tab-sketch"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                <div className={`flex justify-between items-center border-b pb-2.5 ${selectedTheme.borderClass}`}>
                  <div>
                    <span className="bg-pink-100 text-pink-850 px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wider">
                      Whiteboard Sketch
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Socratic Active Mindmap</h3>
                  </div>
                  
                  <span title="Click interactive concept bubbles to view detailed academic guidelines" className="cursor-help">
                    <Info className="w-4 h-4 text-slate-400" />
                  </span>
                </div>

                <p className={`text-[11.5px] leading-relaxed ${selectedTheme.textPrimary}`}>
                  Below are key concept cells custom-extracted from prompt dialogues. **Add your own** custom scribbles, position blocks, or delete outdated parameters to keep your study guide complete!
                </p>

                {/* SVG connection canvas */}
                <div className={`relative w-full h-[250px] bg-slate-950/25 border-2 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center border-dashed ${selectedTheme.borderClass}`}>
                  
                  {/* Subtle vector connections */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {customNodes.slice(1).map((node) => {
                      const root = customNodes[0] || { id: "root-node", x: 180, y: 110 };
                      return (
                        <g key={`link-${node.id}`}>
                          {/* Animated vector pulses along path */}
                          <path
                            d={`M ${root.x} ${root.y} Q ${(root.x + node.x)/2} ${(root.y + node.y)/2 - 12} ${node.x} ${node.y}`}
                            fill="none"
                            stroke={selectedMindNode === node.id || selectedMindNode === root.id ? "#ec4899" : "rgba(148, 163, 184, 0.4)"}
                            strokeWidth={selectedMindNode === node.id ? "2.5" : "1.5"}
                            strokeDasharray={node.isCustom ? "4,4" : "none"}
                            className="transition-all duration-300"
                          />
                          <circle r="3" fill="#ff007f" className="animate-ping">
                            <animateMotion 
                              path={`M ${root.x} ${root.y} Q ${(root.x + node.x)/2} ${(root.y + node.y)/2 - 12} ${node.x} ${node.y}`}
                              dur="3.5s" 
                              repeatCount="indefinite" 
                            />
                          </circle>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Render node circles */}
                  {customNodes.map((node) => {
                    const isSelected = selectedMindNode === node.id;
                    const isRoot = node.id === "root-node";
                    
                    // Assign border and text styling depending on node type
                    const styleClass = isRoot
                      ? "bg-slate-900 border-2 border-amber-400 text-white font-extrabold z-20 scale-105 shadow-md shadow-amber-500/10"
                      : isSelected
                      ? "bg-pink-700 text-white border-2 border-pink-400 z-20 font-bold scale-103 shadow-lg shadow-pink-500/20"
                      : "bg-white border-2 border-slate-350 text-slate-800 hover:border-slate-600 scale-100 font-bold hover:scale-102";

                    return (
                      <div
                        key={node.id}
                        onClick={() => setSelectedMindNode(node.id)}
                        style={{ left: `${node.x - 36}px`, top: `${node.y - 32}px` }}
                        className={`absolute w-[76px] h-[58px] rounded-2xl flex flex-col items-center justify-center text-center p-1 cursor-pointer transition-all duration-300 select-none ${styleClass}`}
                      >
                        {/* Remove button for custom nodes */}
                        {node.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveNode(node.id);
                            }}
                            className="absolute -top-1.5 -right-1.5 rounded-full bg-red-500 hover:bg-red-600 p-0.5 text-white shadow-xs"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                        <span className="text-[9px] uppercase tracking-wider block opacity-70 leading-normal">
                          {isRoot ? "Subject" : node.isCustom ? "Scribble" : "Concept"}
                        </span>
                        <span className="text-[10px] leading-tight line-clamp-2 max-w-full font-black px-0.5">
                          {node.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Submitting custom concept stickies */}
                <form onSubmit={handleAddCustomConcept} className="flex gap-2">
                  <input
                    type="text"
                    value={newNodeText}
                    onChange={(e) => setNewNodeText(e.target.value)}
                    placeholder="Scribble notes e.g., Euler's Number"
                    maxLength={20}
                    className={`flex-1 text-xs px-3 py-2 bg-slate-50 dark:bg-slate-950/20 border rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none text-slate-850 dark:text-slate-100 ${selectedTheme.borderClass}`}
                  />
                  <select
                    value={newNodeColor}
                    onChange={(e) => setNewNodeColor(e.target.value)}
                    className={`text-xs bg-slate-50 px-2 py-2 border rounded-xl outline-none ${selectedTheme.borderClass}`}
                  >
                    <option value="rose">Rose</option>
                    <option value="amber">Amber</option>
                    <option value="emerald">Emerald</option>
                    <option value="sky">Sky</option>
                    <option value="violet">Violet</option>
                  </select>
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center h-10 w-10 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </form>

                {/* Selected definition expansion panel */}
                <AnimatePresence mode="wait">
                  {selectedMindNode && (
                    <motion.div
                      key={selectedMindNode}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className={`p-3.5 bg-slate-50 border border-slate-250 rounded-xl relative shadow-3xs ${selectedTheme.borderClass}`}
                    >
                      <button 
                        type="button"
                        onClick={() => setSelectedMindNode(null)} 
                        className="absolute top-2.5 right-2 text-slate-400 hover:text-slate-750"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <h4 className="text-xs font-black text-indigo-700 uppercase tracking-widest">
                        {customNodes.find(n => n.id === selectedMindNode)?.label}
                      </h4>
                      <p className="text-xs text-slate-650 mt-1 lines-relaxed leading-relaxed">
                        {customNodes.find(n => n.id === selectedMindNode)?.desc}
                      </p>
                      <p className="text-[10px] text-slate-400 font-bold mt-2.5 uppercase tracking-wide">
                        Contextual parameter derived from: Socrates dialogue parsing
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* TAB 2: TEXTBOOK LAB INTERACTIVE SIMULATION */}
          {activeTab === "textbook" && (
            <motion.div
              key="tab-textbook"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              
              {/* COMPUTER SCIENCE: BST */}
              {domain === "computer_science" && (
                <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                  <div>
                    <span className="bg-sky-100 text-sky-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Algorithms
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Interactive Binary Search Tree</h3>
                  </div>

                  <p className={`text-xs ${selectedTheme.textPrimary}`}>
                    Values inside left branches are strictly smaller, values inside right branches are larger. Change search targets and traverse nodes live!
                  </p>

                  <form onSubmit={handleTriggerBstSearch} className="flex gap-2">
                    <select
                      value={bstSearchTarget}
                      onChange={(e) => setBstSearchTarget(Number(e.target.value))}
                      className={`flex-1 text-xs bg-slate-50 border px-3 py-2 rounded-xl outline-none ${selectedTheme.borderClass}`}
                    >
                      <option value="50">Core Root (50)</option>
                      <option value="25">Left Branch Node (25)</option>
                      <option value="75">Right Branch Node (75)</option>
                      <option value="12">Left-Left Leaf Node (12)</option>
                      <option value="35">Left-Right Leaf Node (35)</option>
                      <option value="60">Right-Left Leaf Node (60)</option>
                      <option value="85">Right-Right Leaf Node (85)</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-sky-655 hover:bg-sky-700 bg-sky-600 text-white font-black text-xs px-4 py-2 rounded-xl cursor-pointer shadow-xs border-none h-10 shrink-0"
                    >
                      Search Pathway
                    </button>
                  </form>

                  {/* SVG Tree container */}
                  <div className={`h-[210px] border rounded-2xl relative flex items-center justify-center bg-slate-950/20 ${selectedTheme.borderClass}`}>
                    <div className="absolute inset-0 bg-[radial-gradient(#e2e8f008_1px,transparent_1px)] [background-size:16px_16px]"></div>

                    {/* Left & Right path connection lines */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-slate-550/30">
                      <line x1="50%" y1="36" x2="28%" y2="85" strokeWidth="2.5" />
                      <line x1="50%" y1="36" x2="72%" y2="85" strokeWidth="2.5" />
                      <line x1="28%" y1="102" x2="16%" y2="148" strokeWidth="1.5" />
                      <line x1="28%" y1="102" x2="40%" y2="148" strokeWidth="1.5" />
                      <line x1="72%" y1="102" x2="60%" y2="148" strokeWidth="1.5" />
                      <line x1="72%" y1="102" x2="84%" y2="148" strokeWidth="1.5" />
                    </svg>

                    {/* Nodes absolute positioning */}
                    {/* Root 50 */}
                    <div className={`absolute w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-black transition-all ${
                      activeBstPath.includes(50) ? "bg-amber-400 text-slate-900 border-amber-300 ring-4 ring-amber-400/20 animate-bounce" : "bg-white text-slate-800 border-slate-350"
                    }`} style={{ top: "18px", left: "calc(50% - 20px)" }}>50</div>

                    {/* Level 1: 25 & 75 */}
                    <button type="button" onClick={() => setActiveBstPath([50, 25])} className={`absolute w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-black transition-all cursor-pointer ${
                      activeBstPath.includes(25) ? "bg-amber-400 text-slate-900 border-amber-300 ring-4 ring-amber-400/20" : "bg-white text-slate-800 border-slate-350"
                    }`} style={{ top: "74px", left: "20%" }}>25</button>
                    <button type="button" onClick={() => setActiveBstPath([50, 75])} className={`absolute w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-black transition-all cursor-pointer ${
                      activeBstPath.includes(75) ? "bg-amber-400 text-slate-900 border-amber-300 ring-4 ring-amber-400/20" : "bg-white text-slate-800 border-slate-350"
                    }`} style={{ top: "74px", right: "20%" }}>75</button>

                    {/* Level 2: 12, 35, 60, 85 */}
                    <button type="button" onClick={() => setActiveBstPath([50, 25, 12])} className={`absolute w-9 h-9 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all cursor-pointer ${
                      activeBstPath.includes(12) ? "bg-amber-400 text-slate-900 border-amber-300 animate-pulse" : "bg-white text-slate-800 border-slate-300"
                    }`} style={{ top: "135px", left: "10%" }}>12</button>
                    <button type="button" onClick={() => setActiveBstPath([50, 25, 35])} className={`absolute w-9 h-9 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all cursor-pointer ${
                      activeBstPath.includes(35) ? "bg-amber-400 text-slate-900 border-amber-300 animate-pulse" : "bg-white text-slate-800 border-slate-300"
                    }`} style={{ top: "135px", left: "34%" }}>35</button>
                    <button type="button" onClick={() => setActiveBstPath([50, 75, 60])} className={`absolute w-9 h-9 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all cursor-pointer ${
                      activeBstPath.includes(60) ? "bg-amber-400 text-slate-900 border-amber-300 animate-pulse" : "bg-white text-slate-800 border-slate-300"
                    }`} style={{ top: "135px", right: "34%" }}>60</button>
                    <button type="button" onClick={() => setActiveBstPath([50, 75, 85])} className={`absolute w-9 h-9 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all cursor-pointer ${
                      activeBstPath.includes(85) ? "bg-amber-400 text-slate-900 border-amber-300 animate-pulse" : "bg-white text-slate-800 border-slate-300"
                    }`} style={{ top: "135px", right: "10%" }}>85</button>
                  </div>

                  <div className={`p-3 rounded-xl space-y-2 border ${selectedTheme.cardBg} ${selectedTheme.borderClass}`}>
                    <div className="flex justify-between items-center text-[11px] font-bold">
                      <span className={selectedTheme.textPrimary}>Active Query Path:</span>
                      <span className="text-amber-500 font-extrabold">{activeBstPath.length > 0 ? activeBstPath.join(" ➔ ") : "Tap node to search!"}</span>
                    </div>

                    <div className={`border-t pt-1.5 flex gap-2 ${selectedTheme.borderClass}`}>
                      <span className="text-[10px] font-extrabold text-sky-400 uppercase">Tree Traversal orders:</span>
                      <div className="flex gap-1.5 text-[10px] ml-auto font-black text-slate-400">
                        {["pre", "in", "post"].map(t => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTraversalType(t as any)}
                            className={`px-1.5 py-0.5 rounded cursor-pointer ${t === traversalType ? "bg-indigo-600 text-white uppercase" : "hover:text-slate-200 capitalize"}`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 italic">
                      Sequence: {getBstTraversalText()}
                    </p>
                  </div>
                </div>
              )}

              {/* MATHEMATICS: APPLIED COORD INTEGRALS */}
              {domain === "mathematics" && (
                <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                  <div>
                    <span className="bg-emerald-100 text-emerald-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Analytics
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Riemann Integral Area Sandbox</h3>
                  </div>

                  <p className={`text-xs ${selectedTheme.textPrimary}`}>
                    Vary the width splits $n$. As the number of sub-boundaries approaches infinity, the rectangular approximation converges exactly with the absolute definite limit.
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className={`text-[11px] font-bold block mb-1 ${selectedTheme.textPrimary}`}>Select Functional Curve:</span>
                      <select
                        value={mathCurveType}
                        onChange={(e) => setMathCurveType(e.target.value as any)}
                        className={`w-full bg-slate-50 border p-2 rounded-xl outline-none ${selectedTheme.borderClass}`}
                      >
                        <option value="quadratic">f(x) = x² [Polynomial]</option>
                        <option value="sin">f(x) = sin(x) [Trigonometric]</option>
                        <option value="sqrt">f(x) = √x [Inverted Curve]</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-[11px] font-bold ${selectedTheme.textPrimary}`}>Interval splits (n):</span>
                        <span className="text-emerald-500 font-extrabold">{calcIntervals}</span>
                      </div>
                      <input 
                        type="range"
                        min="4"
                        max="35"
                        value={calcIntervals}
                        onChange={(e) => setCalcIntervals(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Draw graph space */}
                  <div className={`h-[180px] border rounded-2xl relative overflow-hidden flex items-end bg-slate-950/20 ${selectedTheme.borderClass}`}>
                    <div className="absolute inset-0 bg-[#ffffff03] bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:12px_12px] opacity-40"></div>
                    
                    {/* SVG Curve Plot */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                      {mathCurveType === "quadratic" && (
                        <path d="M 20 150 Q 150 145 340 30" fill="none" stroke="#6366f1" strokeWidth="2.5" />
                      )}
                      {mathCurveType === "sin" && (
                        <path d="M 20 150 Q 120 40 340 40" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
                      )}
                      {mathCurveType === "sqrt" && (
                        <path d="M 20 150 Q 80 80 340 50" fill="none" stroke="#22c55e" strokeWidth="2.5" />
                      )}
                    </svg>

                    {/* Plot intervals slices with beautiful gradients */}
                    <div className="absolute inset-x-5 top-4 bottom-2 flex items-end justify-between z-10 pointer-events-none">
                      {Array.from({ length: calcIntervals }).map((_, is) => {
                        const ratio = is / calcIntervals;
                        let heightPct = 10;
                        if (mathCurveType === "quadratic") {
                          heightPct = Math.round(10 + Math.pow(ratio, 2) * 80);
                        } else if (mathCurveType === "sin") {
                          heightPct = Math.round(10 + Math.sin(ratio * (Math.PI / 2)) * 75);
                        } else {
                          heightPct = Math.round(10 + Math.sqrt(ratio) * 72);
                        }
                        
                        // Alternate slice colors for beautiful visualization
                        const bgFill = is % 2 === 0 ? "bg-orange-400/25 border-orange-400/60" : "bg-amber-400/30 border-amber-400/60";
                        return (
                          <div 
                            key={`riemann-${is}`} 
                            className={`border-t border-x shrink-1 ${bgFill}`}
                            style={{ 
                              width: `calc(${100 / calcIntervals}% - 1px)`, 
                              height: `${heightPct}%` 
                            }}
                          />
                        );
                      })}
                    </div>

                    <div className="absolute top-2 left-2 text-[8px] font-mono tracking-wider opacity-60">Y-AXIS [f(x)]</div>
                    <div className="absolute bottom-2 right-2 text-[8px] font-mono tracking-wider opacity-60">X-AXIS [0 to π/2]</div>
                  </div>

                  <div className={`grid grid-cols-2 gap-2 text-center bg-slate-555/10 p-3 rounded-xl border ${selectedTheme.borderClass}`}>
                    <div className={`space-y-0.5 border-r ${selectedTheme.borderClass}`}>
                      <span className="text-[10px] text-slate-450 uppercase font-black block">Riemann Sum S_n</span>
                      <span className="text-sm font-black text-orange-500">{mathApprox.toFixed(5)} u²</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-450 uppercase font-black block">Absolute Definite limit</span>
                      <span className="text-sm font-black text-emerald-500">{mathLimit.toFixed(5)} u²</span>
                    </div>
                  </div>
                </div>
              )}

              {/* PHYSICS: VECTOR ACCELERATOR PLANE */}
              {domain === "physics" && (
                <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                  <div>
                    <span className="bg-orange-100 text-orange-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Kinematics
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Inclined Force Plane Simulator</h3>
                  </div>

                  <p className={`text-xs ${selectedTheme.textPrimary}`}>
                    Observe balancing normal forces versus parallel slider components. If the sine vector magnitude exceeds surface coefficient threshold, static equilibrium breaks!
                  </p>

                  <div className={`grid grid-cols-3 gap-2 bg-slate-50/50 p-2.5 rounded-xl border text-[11px] ${selectedTheme.borderClass}`}>
                    <div className="space-y-0.5">
                      <span className={`font-bold block ${selectedTheme.textPrimary}`}>Mass (m):</span>
                      <div className="flex items-center gap-1">
                        <input type="range" min="1" max="15" value={physicsMass} onChange={(e) => setPhysicsMass(Number(e.target.value))} className="w-full accent-amber-500" />
                        <span className="text-amber-500 font-extrabold pr-1">{physicsMass}kg</span>
                      </div>
                    </div>

                    <div className={`space-y-0.5 border-x px-2 ${selectedTheme.borderClass}`}>
                      <span className={`font-bold block ${selectedTheme.textPrimary}`}>Angle (θ):</span>
                      <div className="flex items-center gap-1">
                        <input type="range" min="10" max="65" value={inclinedAngle} onChange={(e) => setInclinedAngle(Number(e.target.value))} className="w-full accent-amber-500" />
                        <span className="text-amber-500 font-extrabold pr-1">{inclinedAngle}°</span>
                      </div>
                    </div>

                    <div className="space-y-0.5 pl-1">
                      <span className={`font-bold block ${selectedTheme.textPrimary}`}>Friction (μ):</span>
                      <div className="flex items-center gap-1">
                        <input type="range" min="0" max="0.8" step="0.05" value={frictionCoeff} onChange={(e) => setFrictionCoeff(Number(e.target.value))} className="w-full accent-amber-500" />
                        <span className="text-amber-500 font-extrabold">{frictionCoeff}</span>
                      </div>
                    </div>
                  </div>

                  {/* Ramp Canvas Graphics */}
                  <div className={`h-[180px] border rounded-2xl relative overflow-hidden flex items-center justify-center bg-slate-950/20 ${selectedTheme.borderClass}`}>
                    <div className="absolute inset-0 bg-[#ffffff02] bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px]"></div>

                    <svg className="absolute inset-0 w-full h-full">
                      {/* Triangle ramp polygon based on angle */}
                      {(() => {
                        const rad = (inclinedAngle * Math.PI) / 180;
                        const baselineY = 145;
                        const rWidth = 320;
                        const topY = baselineY - Math.tan(rad) * rWidth;
                        return (
                          <>
                            {/* Slope Plane Line */}
                            <polygon 
                              points={`30,${baselineY} ${30 + rWidth},${baselineY} ${30 + rWidth},${topY}`} 
                              fill="rgba(59, 130, 246, 0.08)"
                              stroke="rgba(148, 163, 184, 0.4)"
                              strokeWidth="2"
                            />
                            <line x1="10" y1={baselineY} x2="380" y2={baselineY} stroke="rgba(255,255,255,0.15)" strokeWidth="2.5" />
                          </>
                        );
                      })()}

                      {/* Box and Vector overlays */}
                      {(() => {
                        const rad = (inclinedAngle * Math.PI) / 180;
                        const blockDistance = 100 + (simulationXPos * 1.8);
                        const blockX = 30 + blockDistance;
                        const blockY = 145 - Math.tan(rad) * blockDistance;
                        
                        return (
                          <g transform={`translate(${blockX}, ${blockY}) rotate(${-inclinedAngle}, 0, 0)`}>
                            {/* Core mass rectangle block */}
                            <rect x="-20" y="-20" width="40" height="20" fill="#f59e0b" stroke="#d97706" strokeWidth="2" rx="4" />
                            
                            {/* Vector Arrows - Gravitational parallel */}
                            <line x1="0" y1="-10" x2="45" y2="-10" stroke="#ef4444" strokeWidth="2.5" />
                            <polygon points="45,-13 52,-10 45,-7" fill="#ef4444" />
                            <text x="45" y="-18" fill="#ef4444" fontSize="8" fontWeight="black">mg•sinθ</text>

                            {/* Normal Vector */}
                            <line x1="0" y1="-10" x2="0" y2="-55" stroke="#10b981" strokeWidth="2.5" />
                            <polygon points="-3,-55 0,-62 3,-55" fill="#10b981" />
                            <text x="6" y="-50" fill="#10b981" fontSize="8" fontWeight="black">N Forces</text>

                            {/* Friction opposing Vector */}
                            <line x1="0" y1="-10" x2="-35" y2="-10" stroke="#6366f1" strokeWidth="2" />
                            <polygon points="-35,-12 -42,-10 -35,-8" fill="#6366f1" />
                            <text x="-34" y="-17" fill="#6366f1" fontSize="8" fontWeight="black">μ•N</text>
                          </g>
                        );
                      })()}
                    </svg>

                    <div className="absolute top-2.5 right-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsSimulationSliding(true);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 font-bold p-1 px-2 text-[10px] rounded text-white flex items-center gap-1 cursor-pointer border-none"
                      >
                        <Play className="w-2.5 h-2.5 animate-pulse" />
                        <span>Slide Block</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSimulationSliding(false);
                          setSimulationXPos(0);
                        }}
                        className="bg-slate-700 hover:bg-slate-600 font-bold p-1 px-1.5 text-[10px] rounded text-white flex items-center cursor-pointer border-none"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>

                  <div className={`bg-slate-555/10 p-3 rounded-xl flex items-center justify-between text-xs ${selectedTheme.borderClass}`}>
                    <div>
                      <span className="text-slate-400 block font-semibold uppercase text-[9px] tracking-wider">Dynamic Equilibrium Equation</span>
                      <span className={`font-extrabold text-[12px] ${selectedTheme.textPrimary}`}>
                        Tan({inclinedAngle}°) = {Math.tan((inclinedAngle * Math.PI) / 180).toFixed(3)} | μ Limit = {frictionCoeff}
                      </span>
                    </div>

                    <div className={`bg-white/10 px-2 py-1 rounded border ${selectedTheme.borderClass}`}>
                      {Math.tan((inclinedAngle * Math.PI) / 180) > frictionCoeff ? (
                        <span className="text-red-500 font-black text-[10px]">⚠️ Sliding Friction active</span>
                      ) : (
                        <span className="text-emerald-500 font-black text-[10px]">✓ Under static equilibrium</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* DATABASES: RELATIONAL JOIN ENGINE */}
              {domain === "databases" && (
                <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                  <div>
                    <span className="bg-indigo-100 text-indigo-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Structured DB
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Relational Join Hash Sandbox</h3>
                  </div>

                  <p className={`text-xs ${selectedTheme.textPrimary}`}>
                    Toggle between Join constraints to see how relational matching maps student logs. Non-matching key slots are filtered in standard compiler engines.
                  </p>

                  <div className={`flex border rounded-lg overflow-hidden shrink-0 text-xs font-bold ${selectedTheme.borderClass}`}>
                    {["inner", "left", "right"].map((j) => (
                      <button
                        key={j}
                        type="button"
                        onClick={() => setActiveDbJoinType(j as any)}
                        className={`flex-1 py-1.5 px-2 border-r transition capitalize cursor-pointer border-none ${
                          activeDbJoinType === j 
                            ? "bg-indigo-600 text-white font-extrabold" 
                            : "bg-slate-50/50 hover:bg-slate-100/80 text-slate-700"
                        }`}
                      >
                        {j} Join
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[10px] font-mono font-black">
                    <div className={`border rounded-xl p-2.5 bg-slate-50/30 ${selectedTheme.borderClass}`}>
                      <span className={`text-[9px] font-black uppercase text-indigo-400 block pb-1 border-b mb-1.5 ${selectedTheme.borderClass}`}>Table: Student</span>
                      <div className="space-y-1">
                        <div className={`grid grid-cols-3 font-black text-slate-450 border-b pb-0.5 ${selectedTheme.borderClass}`}>
                          <span>ID</span><span>Name</span><span>Age</span>
                        </div>
                        {studentRecords.map(r => (
                          <div key={r.id} className={`grid grid-cols-3 ${selectedTheme.textPrimary}`}>
                            <span className="text-amber-550 font-extrabold">{r.id}</span>
                            <span>{r.name}</span>
                            <span className="opacity-70">{r.age}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={`border rounded-xl p-2.5 bg-slate-50/30 ${selectedTheme.borderClass}`}>
                      <span className={`text-[9px] font-black uppercase text-pink-400 block pb-1 border-b mb-1.5 ${selectedTheme.borderClass}`}>Table: Enrolls</span>
                      <div className="space-y-1">
                        <div className={`grid grid-cols-3 font-black text-slate-450 border-b pb-0.5 ${selectedTheme.borderClass}`}>
                          <span>Stud_ID</span><span>Class</span><span>Grade</span>
                        </div>
                        {locksRecords.map((r, ir) => (
                          <div key={ir} className={`grid grid-cols-3 ${selectedTheme.textPrimary}`}>
                            <span className="text-amber-550 font-extrabold">{r.stud_id}</span>
                            <span className="truncate">{r.course}</span>
                            <span className="opacity-70">{r.grade}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Render JOIN output */}
                  <div className={`border rounded-2xl p-3 bg-slate-950/20 ${selectedTheme.borderClass}`}>
                    <span className="text-[9px] font-black uppercase text-emerald-400 block tracking-wider mb-2">Hash Join Result matrix</span>
                    
                    <div className="space-y-1 text-[11px] font-mono leading-relaxed font-bold">
                      <div className={`grid grid-cols-4 font-black border-b pb-1 text-slate-450 ${selectedTheme.borderClass}`}>
                        <span>Key ID</span><span>Name</span><span>Course</span><span>Grade</span>
                      </div>

                      {(() => {
                        // Dynamically combine based on selected Join
                        if (activeDbJoinType === "inner") {
                          return studentRecords
                            .filter(s => locksRecords.some(l => l.stud_id === s.id))
                            .map(s => {
                              const match = locksRecords.find(l => l.stud_id === s.id)!;
                              return (
                                <div key={s.id} className="grid grid-cols-4 text-emerald-400 font-black py-0.5">
                                  <span>{s.id}</span><span>{s.name}</span><span>{match.course}</span><span>{match.grade}</span>
                                </div>
                              );
                            });
                        } else if (activeDbJoinType === "left") {
                          return studentRecords.map(s => {
                            const match = locksRecords.find(l => l.stud_id === s.id);
                            return (
                              <div key={s.id} className={`grid grid-cols-4 py-0.5 font-bold ${match ? "text-emerald-400" : "text-slate-400 italic"}`}>
                                <span>{s.id}</span><span>{s.name}</span><span>{match ? match.course : "NULL"}</span><span>{match ? match.grade : "NULL"}</span>
                              </div>
                            );
                          });
                        } else {
                          return locksRecords.map((l, idx) => {
                            const match = studentRecords.find(s => s.id === l.stud_id);
                            return (
                              <div key={idx} className={`grid grid-cols-4 py-0.5 font-bold ${match ? "text-emerald-400" : "text-slate-400 italic"}`}>
                                <span>{l.stud_id}</span><span>{match ? match.name : "NULL"}</span><span>{l.course}</span><span>{l.grade}</span>
                              </div>
                            );
                          });
                        }
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* NETWORKING: PACKET SWAP HOP ROUTER */}
              {domain === "networking" && (
                <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                  <div>
                    <span className="bg-indigo-100 text-indigo-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Infrastructure
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>TCP Packet Hop Pipeline</h3>
                  </div>

                  <p className={`text-xs ${selectedTheme.textPrimary}`}>
                    Launch active packet queries. Routing across firewalls can introduce bottlenecks or trigger drops if buffer congestion limits exceed threshold ranges.
                  </p>

                  <div className={`grid grid-cols-2 gap-3 text-xs bg-slate-50/50 p-3 rounded-xl border ${selectedTheme.borderClass}`}>
                    <div>
                      <span className={`font-bold block mb-1 ${selectedTheme.textPrimary}`}>Packet protocol:</span>
                      <div className="flex gap-1">
                        {["tcp", "udp", "dns"].map(p => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setActiveNetPacketType(p as any)}
                            className={`flex-1 py-1.5 text-[10px] rounded border font-black uppercase cursor-pointer ${activeNetPacketType === p ? "bg-amber-500 text-slate-800 border-amber-400 font-extrabold" : "bg-white hover:bg-slate-50 text-slate-700"}`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className={`font-bold block mb-1 ${selectedTheme.textPrimary}`}>Congestion Rate:</span>
                      <select
                        value={congestionLevel}
                        onChange={(e) => setCongestionLevel(e.target.value as any)}
                        className={`w-full bg-white border p-1 rounded font-black text-[10px] ${selectedTheme.borderClass}`}
                      >
                        <option value="low">Low Latency (0.05 drop)</option>
                        <option value="medium">Medium Delay (0.15 drop)</option>
                        <option value="heavy">Heavy Congested (0.45 drop)</option>
                      </select>
                    </div>
                  </div>

                  {/* Packet routing track graphics */}
                  <div className={`h-[140px] border rounded-2xl relative overflow-hidden flex items-center justify-center bg-slate-950/25 ${selectedTheme.borderClass}`}>
                    <div className="absolute inset-0 bg-[#ffffff02] bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px]"></div>

                    {/* Nodes timeline */}
                    <div className="absolute left-[30px] flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-indigo-650 border border-indigo-400 text-white flex items-center justify-center text-[10px] font-black shadow-xs">SRC</div>
                      <span className="text-[8px] opacity-65 font-mono mt-1 text-slate-400 font-bold">Socket Client</span>
                    </div>

                    <div className="absolute flex flex-col items-center">
                      <div className="w-12 h-12 rounded-xl bg-orange-600/95 border border-orange-400 text-white flex flex-col items-center justify-center text-[9px] font-black leading-tight shadow-md">
                        <Shield className="w-3.5 h-3.5 text-orange-200" />
                        <span>Filter</span>
                      </div>
                      <span className="text-[8px] opacity-65 font-mono mt-1 text-slate-400 font-bold">Firewall</span>
                    </div>

                    <div className="absolute right-[30px] flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-emerald-600/90 border-2 border-emerald-400 text-white flex items-center justify-center text-[10px] font-black shadow-xs">DST</div>
                      <span className="text-[8px] opacity-65 font-mono mt-1 text-slate-400 font-bold">Remote Port</span>
                    </div>

                    {/* Horizontal packet track */}
                    <svg className="absolute inset-x-5 h-full w-full pointer-events-none z-0">
                      <line x1="14%" y1="50%" x2="42%" y2="50%" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
                      <line x1="58%" y1="50%" x2="86%" y2="50%" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
                    </svg>

                    {/* Moving packets bubbles */}
                    {activeRoutingPackets.map((pkt) => {
                      let leftX = "14%";
                      if (pkt.percent < 50) {
                        leftX = `calc(14% + ${pkt.percent * 0.65}% - 4px)`;
                      } else {
                        leftX = `calc(50% + ${(pkt.percent - 50) * 0.72}% - 4px)`;
                      }

                      const pktColor = activeNetPacketType === "tcp" ? "bg-indigo-400" : activeNetPacketType === "udp" ? "bg-red-400" : "bg-emerald-400";
                      return (
                        <div 
                          key={pkt.id} 
                          className={`absolute w-3 h-3 rounded-full ${pktColor} border-2 border-white shadow-md z-20 transition-all`}
                          style={{ left: leftX, top: "calc(50% - 6px)" }}
                        />
                      );
                    })}

                    <button
                      type="button"
                      onClick={handleLaunchNetworkPacket}
                      className="absolute bottom-2 right-2 bg-indigo-650 hover:bg-indigo-700 font-black p-1 px-2.5 text-[9px] rounded-lg text-white flex items-center gap-1 cursor-pointer border-none h-7 shrink-0"
                    >
                      <Send className="w-2.5 h-2.5" />
                      <span>Emit Packet</span>
                    </button>
                  </div>
                </div>
              )}

              {/* CHEMISTRY: BOHR ELECTRON SHELL */}
              {domain === "chemistry" && (
                <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                  <div>
                    <span className="bg-pink-100 text-pink-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Atomic Theory
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Bohr Orbital Shell Simulator</h3>
                  </div>

                  <p className={`text-xs ${selectedTheme.textPrimary}`}>
                    Inspect the spatial architecture of organic atoms. Slide elements to configure atomic rings or bond structures.
                  </p>

                  <div className="grid grid-cols-5 gap-1">
                    {["H", "He", "C", "O", "Ne"].map((el) => (
                      <button
                        key={el}
                        type="button"
                        onClick={() => setChemActiveElement(el as any)}
                        className={`py-2 text-xs rounded-xl border font-extrabold cursor-pointer transition border-none ${
                          chemActiveElement === el 
                            ? "bg-pink-600 text-white shadow-xs" 
                            : "bg-slate-50/50 hover:bg-slate-100/85 text-slate-700"
                        }`}
                      >
                        {el}
                      </button>
                    ))}
                  </div>

                  {/* Bohr graphics orbits */}
                  <div className={`h-[200px] border rounded-2xl relative flex items-center justify-center bg-slate-950/20 ${selectedTheme.borderClass}`}>
                    <div className="absolute inset-0 bg-[#ffffff02] bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px]"></div>

                    {/* Concentric Bohr Rings */}
                    <div className={`absolute w-36 h-36 rounded-full border border-pink-500/25 border-dashed ${orbitalRotationActive ? "animate-spin" : ""}`} style={{ animationDuration: "25s" }}></div>
                    <div className={`absolute w-20 h-20 rounded-full border border-emerald-500/20 border-dashed ${orbitalRotationActive ? "animate-spin" : ""}`} style={{ animationDuration: "10s" }}></div>

                    {/* Atom Nucleus cluster */}
                    <div className="absolute w-12 h-12 rounded-full bg-radial from-red-500 to-orange-655 text-white border-2 border-white flex flex-col items-center justify-center shadow-md z-10 font-black text-[10px] leading-none">
                      <Flame className="w-3.5 h-3.5 text-white/90" />
                      <span className="mt-0.5">{chemActiveElement}</span>
                    </div>

                    {/* Distribute electrons around Inner Shell (max 2) */}
                    {Array.from({ length: Math.min(2, currentElementData.atomicNo) }).map((_, idx) => {
                      const angle = (idx * 2 * Math.PI) / 2;
                      const r = 38;
                      const x = r * Math.cos(angle);
                      const y = r * Math.sin(angle);
                      return (
                        <div 
                          key={`ie-${idx}`}
                          className="absolute w-2.5 h-2.5 rounded-full bg-cyan-400 border border-white shadow-md z-15"
                          style={{ transform: `translate(${x}px, ${y}px)` }}
                        />
                      );
                    })}

                    {/* Distribute Valence outer shells */}
                    {Array.from({ length: Math.max(0, currentElementData.atomicNo - 2) }).map((_, idx) => {
                      const count = currentElementData.atomicNo - 2;
                      const angle = (idx * 2 * Math.PI) / count;
                      const r = 70;
                      const x = r * Math.cos(angle);
                      const y = r * Math.sin(angle);
                      return (
                        <div 
                          key={`oe-${idx}`}
                          className="absolute w-2.5 h-2.5 rounded-full bg-pink-500 border border-white shadow-md z-15"
                          style={{ transform: `translate(${x}px, ${y}px)` }}
                        />
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setOrbitalRotationActive(p => !p)}
                      className="absolute bottom-2.5 right-2.5 bg-slate-800 hover:bg-slate-755 font-extrabold p-1 px-2.5 text-[9px] rounded-lg text-white flex items-center gap-1 cursor-pointer h-7 border-none"
                    >
                      <RefreshCw className="w-2.5 h-2.5" />
                      <span>{orbitalRotationActive ? "Pause Spin" : "Spin"}</span>
                    </button>
                  </div>

                  <div className={`p-3 rounded-xl border space-y-1 ${selectedTheme.cardBg} ${selectedTheme.borderClass}`}>
                    <div className="flex justify-between items-center text-xs font-black">
                      <span className={selectedTheme.textPrimary}>{currentElementData.name} ({chemActiveElement})</span>
                      <span className="text-pink-500">Shell: {currentElementData.config}</span>
                    </div>
                    <p className="text-[11.5px] text-slate-400 leading-normal">
                      {currentElementData.desc}
                    </p>
                  </div>
                </div>
              )}

              {/* GENERAL FIELD EXAMPLES */}
              {domain === "general" && (
                <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                  <div>
                    <span className="bg-amber-100 text-amber-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Academic Core
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Textbook Module Breakdown</h3>
                  </div>

                  <p className={`text-xs ${selectedTheme.textPrimary}`}>
                    Socrates structures abstract topics into simple bento configurations. Switch over to other tabs to calibrate numerical equations and timeline maps.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className={`bg-slate-50 border p-3 rounded-2xl space-y-1 ${selectedTheme.borderClass}`}>
                      <Cpu className="w-4 h-4 text-emerald-500" />
                      <h4 className={`text-xs font-black text-slate-800 ${selectedTheme.textPrimary}`}>Core Invariants</h4>
                      <p className="text-[11px] text-slate-400 leading-normal font-bold">
                        Mathematical rules and physics limits that remain static across all experiments.
                      </p>
                    </div>

                    <div className={`bg-slate-50 border p-3 rounded-2xl space-y-1 ${selectedTheme.borderClass}`}>
                      <Compass className="w-4 h-4 text-pink-500" />
                      <h4 className={`text-xs font-black text-slate-800 ${selectedTheme.textPrimary}`}>Variable Calibration</h4>
                      <p className="text-[11px] text-slate-400 leading-normal font-bold">
                        Ratios and scaling factors that adjust output results dynamically.
                      </p>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* TAB 3: EQUATION MATH SANDBOX */}
          {activeTab === "formulas" && (
            <motion.div
              key="tab-formulas"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                <div className={`flex justify-between items-center border-b pb-2.5 ${selectedTheme.borderClass}`}>
                  <div>
                    <span className="bg-indigo-100 text-indigo-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Formulas Solvers
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Equation Calibrator board</h3>
                  </div>
                  <Cpu className="w-4 h-4 text-slate-400" />
                </div>

                <p className={`text-xs text-slate-500 leading-relaxed ${selectedTheme.textPrimary}`}>
                  Adjust inputs below to see matching outputs dynamically generated. This replicates step-by-step math answers from fine-tuned tutor systems.
                </p>

                <div className={`grid grid-cols-2 gap-3 bg-slate-50/50 p-3 rounded-xl border ${selectedTheme.borderClass}`}>
                  <div>
                    <div className="flex justify-between items-center text-[11px] mb-1">
                      <span className={`font-bold ${selectedTheme.textPrimary}`}>Input X value:</span>
                      <span className="text-indigo-650 font-black">{customNodes.length * 2}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden relative">
                      <div className="absolute top-0 bottom-0 left-0 bg-indigo-600" style={{ width: `${Math.min(100, customNodes.length * 12)}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-[11px] mb-1">
                      <span className={`font-bold ${selectedTheme.textPrimary}`}>Concept counts:</span>
                      <span className="text-indigo-650 font-black">{customNodes.length}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden relative">
                      <div className="absolute top-0 bottom-0 left-0 bg-emerald-600" style={{ width: `${Math.min(100, customNodes.length * 15)}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Math Formulas result list */}
                <div className={`border rounded-2xl p-4 bg-slate-950/25 space-y-3 font-mono text-xs ${selectedTheme.borderClass}`}>
                  <p className={`font-sans text-[10px] font-black uppercase text-slate-400 border-b pb-1.5 ${selectedTheme.borderClass}`}>
                    Mathematical Analytical Proofs
                  </p>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Quadratic exponential [x² + counts]:</span>
                    <span className={`bg-indigo-600/10 px-2 py-0.5 border text-indigo-400 font-extrabold rounded ${selectedTheme.borderClass}`}>
                      {Math.pow(customNodes.length * 2, 2) + customNodes.length}
                    </span>
                  </div>

                  <div className={`flex justify-between items-center border-t pt-2 ${selectedTheme.borderClass}`}>
                    <span className="text-slate-400">Concept link permutations [n(n-1)/2]:</span>
                    <span className={`bg-indigo-600/10 px-2 py-0.5 border text-indigo-400 font-extrabold rounded ${selectedTheme.borderClass}`}>
                      {(customNodes.length * (customNodes.length - 1)) / 2} paths
                    </span>
                  </div>

                  <div className={`flex justify-between items-center border-t pt-2 ${selectedTheme.borderClass}`}>
                    <span className="text-slate-400">Theoretical Information Entropy:</span>
                    <span className={`bg-indigo-600/10 px-2 py-0.5 border text-indigo-400 font-extrabold rounded ${selectedTheme.borderClass}`}>
                      {(Math.log2(customNodes.length || 1) * 1.442).toFixed(4)} bits
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: SOCRATIC LAYERS AND SEQUENCES */}
          {activeTab === "layers" && (
            <motion.div
              key="tab-layers"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              <div className={`${selectedTheme.cardBg} rounded-2xl p-4.5 space-y-4`}>
                <div className={`flex justify-between items-center border-b pb-2.5 ${selectedTheme.borderClass}`}>
                  <div>
                    <span className="bg-teal-100 text-teal-850 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">
                      Study Map
                    </span>
                    <h3 className={`text-xs font-black mt-1 ${selectedTheme.textPrimary}`}>Socratic Lesson Timelines</h3>
                  </div>
                  <Layers className="w-4 h-4 text-slate-400" />
                </div>

                <p className={`text-xs text-slate-500 leading-relaxed ${selectedTheme.textPrimary}`}>
                  Chronological phases and critical paths parsed from current tutor dialog logs. Use this visual checklist for rapid revision before exams!
                </p>

                {/* Vertical visual tracking line */}
                <div className={`relative border-l-2 ml-5 pl-5 py-2 space-y-5 border-dashed ${selectedTheme.borderClass}`}>
                  <div className="absolute top-0 -left-[5px] w-2 h-2 rounded-full bg-indigo-500"></div>
                  
                  <div className="relative space-y-0.5 text-xs font-bold">
                    <div className={`absolute -left-[30px] bg-white border-2 text-slate-800 w-5 h-5 rounded-full flex items-center justify-center font-black text-[9px] ${selectedTheme.borderClass}`}>1</div>
                    <h4 className={`font-black ${selectedTheme.textPrimary}`}>Build Base Analogies</h4>
                    <p className="text-[11px] text-slate-400 leading-normal font-semibold">
                      Connect dry formulas with clear physical dimensions. Reference recommended books early.
                    </p>
                  </div>

                  <div className="relative space-y-0.5 text-xs font-bold">
                    <div className={`absolute -left-[30px] bg-white border-2 text-slate-800 w-5 h-5 rounded-full flex items-center justify-center font-black text-[9px] ${selectedTheme.borderClass}`}>2</div>
                    <h4 className={`font-black ${selectedTheme.textPrimary}`}>Interactive Sandbox Calibration</h4>
                    <p className="text-[11px] text-slate-400 leading-normal font-semibold">
                      Adjust limits and ratios on this Napkin AI canvas to visualize mathematical behaviors live.
                    </p>
                  </div>

                  <div className="relative space-y-0.5 text-xs font-bold">
                    <div className={`absolute -left-[30px] bg-white border-2 text-slate-800 w-5 h-5 rounded-full flex items-center justify-center font-black text-[9px] ${selectedTheme.borderClass}`}>3</div>
                    <h4 className={`font-black ${selectedTheme.textPrimary}`}>Complete Socratic Review</h4>
                    <p className="text-[11px] text-slate-400 leading-normal font-semibold">
                      Practice with chat multiple choice matrices. Formulate explanations in your own words.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
