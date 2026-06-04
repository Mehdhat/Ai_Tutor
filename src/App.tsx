import React, { useState, useEffect, useRef } from "react";
import * as LucideIcons from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Message, TutorSession, IntakeData } from "./types";
import SubjectSelection from "./components/SubjectSelection";
import NapkinAICanvas from "./components/NapkinAICanvas";
import { jsPDF } from "jspdf";
import { 
  db, auth, loginWithGoogle, logoutUser, handleFirestoreError, OperationType 
} from "./firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { 
  collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, orderBy, serverTimestamp 
} from "firebase/firestore";

// --- INTERACTIVE STUDY DIAGRAMS AND DIAGRAM COMPONENTS ---

interface QuizProps {
  content: string;
}

function InteractiveQuiz({ content }: QuizProps) {
  const cleanContent = content.replace("[QUIZ]", "").replace("[/QUIZ]", "").trim();
  const lines = cleanContent.split("\n");
  
  let question = "";
  const options: { key: string; text: string }[] = [];
  let correctKey = "";
  let explanation = "";

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("Question:")) {
      question = trimmed.replace("Question:", "").trim();
    } else if (trimmed.startsWith("Option A:")) {
      options.push({ key: "A", text: trimmed.replace("Option A:", "").trim() });
    } else if (trimmed.startsWith("Option B:")) {
      options.push({ key: "B", text: trimmed.replace("Option B:", "").trim() });
    } else if (trimmed.startsWith("Option C:")) {
      options.push({ key: "C", text: trimmed.replace("Option C:", "").trim() });
    } else if (trimmed.startsWith("Option D:")) {
      options.push({ key: "D", text: trimmed.replace("Option D:", "").trim() });
    } else if (trimmed.startsWith("Correct:")) {
      correctKey = trimmed.replace("Correct:", "").trim();
    } else if (trimmed.startsWith("Explanation:")) {
      explanation = trimmed.replace("Explanation:", "").trim();
    }
  });

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleSelect = (key: string) => {
    if (selectedOption) return;
    setSelectedOption(key);
    setShowExplanation(true);
  };

  return (
    <div className="my-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 md:p-6 shadow-xs max-w-2xl mx-auto font-sans transition-all duration-300">
      <div className="flex items-center gap-2 mb-4 animate-pulse">
        <span className="bg-indigo-100 text-indigo-700 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Practice Challenge
        </span>
        <span className="text-xs text-slate-400 font-medium">• Select an option to check understanding</span>
      </div>
      
      <h4 className="text-slate-900 font-extrabold text-base md:text-lg leading-snug mb-5">
        {question || "Select the correct option below:"}
      </h4>

      <div className="space-y-3">
        {options.map((opt) => {
          const isSelected = selectedOption === opt.key;
          const isCorrect = opt.key === correctKey;
          const isWrongSelection = isSelected && !isCorrect;
          
          let optionStyle = "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300";
          let badgeStyle = "bg-slate-100 text-slate-500 border border-slate-200";

          if (selectedOption) {
            if (isCorrect) {
              optionStyle = "bg-emerald-50 border-emerald-300 text-emerald-950 ring-1 ring-emerald-400 shadow-xs";
              badgeStyle = "bg-emerald-500 text-white border border-emerald-500";
            } else if (isWrongSelection) {
              optionStyle = "bg-rose-50 border-rose-300 text-rose-950 ring-1 ring-rose-400 shadow-xs";
              badgeStyle = "bg-rose-500 text-white border border-rose-500";
            } else {
              optionStyle = "bg-white border-slate-100 text-slate-400 opacity-60";
              badgeStyle = "bg-slate-50 text-slate-300 border border-slate-100";
            }
          }

          return (
            <button
              key={opt.key}
              onClick={() => handleSelect(opt.key)}
              disabled={selectedOption !== null}
              className={`w-full text-left p-4 rounded-xl border text-sm font-semibold flex items-center gap-3.5 transition-all duration-200 cursor-pointer ${optionStyle}`}
            >
              <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${badgeStyle}`}>
                {opt.key}
              </span>
              <span className="flex-1">{opt.text}</span>
              {selectedOption && isCorrect && (
                <span className="text-emerald-700 font-bold text-xs shrink-0 bg-emerald-100 px-2 py-1 rounded-md">✓ Correct</span>
              )}
              {selectedOption && isWrongSelection && (
                <span className="text-rose-700 font-bold text-xs shrink-0 bg-rose-100 px-2 py-1 rounded-md">✗ Incorrect</span>
              )}
            </button>
          );
        })}
      </div>

      {showExplanation && (
        <div className="mt-5 p-4.5 bg-indigo-50/70 border border-indigo-100 rounded-xl space-y-1.5 transition-all duration-300">
          <p className="text-xs font-black text-indigo-950 flex items-center gap-1.5 uppercase tracking-wider">
            <LucideIcons.BookOpen className="w-3.5 h-3.5 text-indigo-600" />
            Super-Tutor Explanation
          </p>
          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
            {explanation || "Good job trying the question out! Continue to explore details."}
          </p>
        </div>
      )}
    </div>
  );
}

interface FlowProps {
  content: string;
}

function InteractiveFlow({ content }: FlowProps) {
  const cleanContent = content.replace("[FLOW]", "").replace("[/FLOW]", "").trim();
  const lines = cleanContent.split("\n");
  
  let topic = "Interactive Process Diagram";
  const steps: { number: number; title: string; desc: string }[] = [];

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("Topic:")) {
      topic = trimmed.replace("Topic:", "").trim();
    } else {
      const match = trimmed.match(/^(\d+)\.\s*([^->]+)->\s*(.+)$/);
      if (match) {
        steps.push({
          number: parseInt(match[1]),
          title: match[2].trim(),
          desc: match[3].trim()
        });
      }
    }
  });

  const [activeStep, setActiveStep] = useState<number>(1);

  return (
    <div className="my-6 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-xs max-w-2xl mx-auto font-sans">
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Interactive Diagram
        </span>
        <span className="text-xs text-slate-400 font-medium">• Click nodes to inspect process steps</span>
      </div>

      <h4 className="text-slate-800 font-extrabold text-base md:text-lg mb-5 border-b border-slate-100 pb-2.5 tracking-tight flex items-center gap-2">
        <LucideIcons.GitFork className="w-4 h-4 text-amber-600 rotate-90" />
        {topic}
      </h4>

      {/* Visual Timeline Nodes Row */}
      <div className="relative flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 md:gap-2 mb-6">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-slate-100 hidden md:block" />
        
        {steps.map((step) => {
          const isActive = activeStep === step.number;
          return (
            <button
              key={step.number}
              onClick={() => setActiveStep(step.number)}
              className="relative z-10 flex-1 flex md:flex-col items-center gap-3.5 md:gap-2 p-3 rounded-xl border md:border-0 md:bg-transparent text-left md:text-center cursor-pointer transition-all duration-200 group"
              style={{
                borderColor: isActive ? "var(--color-indigo-200)" : "var(--color-slate-100)",
                backgroundColor: isActive ? "var(--color-indigo-50/20)" : "transparent"
              }}
            >
              <div
                className={`w-9 h-9 rounded-full font-black text-xs flex items-center justify-center shrink-0 border-2 transition-all duration-300 sm:shadow-xs ${
                  isActive
                    ? "bg-indigo-600 border-indigo-600 text-white scale-110 shadow-md shadow-indigo-600/10"
                    : "bg-white border-slate-200 text-slate-500 group-hover:border-slate-400 group-hover:text-slate-800"
                }`}
              >
                {step.number}
              </div>

              <div className="flex-1 md:flex-none">
                <p className={`text-xs font-extrabold tracking-tight transition-all duration-200 leading-tight ${
                  isActive ? "text-indigo-900 font-black" : "text-slate-500 group-hover:text-slate-800"
                }`}>
                  {step.title}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 hidden max-md:block line-clamp-1">
                  {step.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {steps.length > 0 && (
        <div className="p-4.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 relative overflow-hidden transition-all duration-300">
          <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[9px] uppercase font-black px-3 py-1 rounded-br-lg shadow-xs">
            Step {activeStep} of {steps.length}
          </div>
          
          <div className="pt-2">
            <h5 className="font-extrabold text-slate-900 text-sm md:text-base flex items-center gap-1.5">
              {steps.find(s => s.number === activeStep)?.title}
            </h5>
            <p className="text-slate-600 text-xs md:text-sm leading-relaxed mt-1.5 pl-0.5">
              {steps.find(s => s.number === activeStep)?.desc}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

interface CompareProps {
  content: string;
}

function InteractiveCompare({ content }: CompareProps) {
  const cleanContent = content.replace("[COMPARE]", "").replace("[/COMPARE]", "").trim();
  const lines = cleanContent.split("\n");

  let title = "Comparison Matrix";
  let columns: string[] = [];
  const rows: { aspect: string; column1: string; column2: string }[] = [];

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("Title:")) {
      title = trimmed.replace("Title:", "").trim();
    } else if (trimmed.startsWith("Header:")) {
      const parts = trimmed.replace("Header:", "").split("|").map(p => p.trim());
      if (parts.length >= 3) {
        columns = [parts[1], parts[2]];
      }
    } else if (trimmed.startsWith("Row:")) {
      const parts = trimmed.replace("Row:", "").split("|").map(p => p.trim());
      if (parts.length >= 3) {
        rows.push({
          aspect: parts[0],
          column1: parts[1],
          column2: parts[2]
        });
      }
    }
  });

  const [hoveredColumn, setHoveredColumn] = useState<number | null>(null);

  if (columns.length < 2) {
    columns = ["Option A", "Option B"];
  }

  return (
    <div className="my-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 md:p-6 shadow-xs max-w-2xl mx-auto font-sans">
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-teal-100 text-teal-850 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Comparison Matrix
        </span>
        <span className="text-xs text-slate-400 font-medium">• Analyze contrasting elements side-by-side</span>
      </div>

      <h4 className="text-slate-900 font-extrabold text-base md:text-lg mb-5 flex items-center gap-2">
        <LucideIcons.Columns className="w-4 h-4 text-teal-600" />
        {title}
      </h4>

      <div className="border border-slate-250 rounded-xl bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="min-w-[550px] md:min-w-full divide-y divide-slate-200 border-collapse table-fixed">
            <thead>
              <tr className="bg-slate-50/80">
                <th className="w-1/3 px-4 py-3 bg-slate-100/30 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider border-r border-slate-150">
                  Feature
                </th>
                
                <th 
                  onMouseEnter={() => setHoveredColumn(1)}
                  onMouseLeave={() => setHoveredColumn(null)}
                  className={`w-1/3 px-3 py-3 text-center text-xs font-extrabold uppercase tracking-wide border-r border-slate-150 transition-colors duration-200 ${
                    hoveredColumn === 1 ? "bg-indigo-50/50 text-indigo-700" : "text-slate-700"
                  }`}
                >
                  {columns[0]}
                </th>
                
                <th 
                  onMouseEnter={() => setHoveredColumn(2)}
                  onMouseLeave={() => setHoveredColumn(null)}
                  className={`w-1/3 px-3 py-3 text-center text-xs font-extrabold uppercase tracking-wide transition-colors duration-200 ${
                    hoveredColumn === 2 ? "bg-indigo-50/50 text-indigo-700" : "text-slate-700"
                  }`}
                >
                  {columns[1]}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {rows.map((row, index) => (
                <tr key={index} className="hover:bg-slate-50/10 transition-colors duration-150">
                  <td className="px-4 py-3 text-xs font-extrabold text-slate-800 bg-slate-50/30 border-r border-slate-150">
                    {row.aspect}
                  </td>
                  
                  <td 
                    onMouseEnter={() => setHoveredColumn(1)}
                    onMouseLeave={() => setHoveredColumn(null)}
                    className={`px-3 py-3 text-xs md:text-sm text-slate-650 border-r border-slate-150 transition-colors duration-200 ${
                      hoveredColumn === 1 ? "bg-indigo-50/15 font-semibold text-slate-900" : ""
                    }`}
                  >
                    {row.column1}
                  </td>
                  
                  <td 
                    onMouseEnter={() => setHoveredColumn(2)}
                    onMouseLeave={() => setHoveredColumn(null)}
                    className={`px-3 py-3 text-xs md:text-sm text-slate-650 transition-colors duration-200 ${
                      hoveredColumn === 2 ? "bg-indigo-50/15 font-semibold text-slate-900" : ""
                    }`}
                  >
                    {row.column2}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Subscript and Superscript parsing utility for math formulas
function renderSubSup(str: string): React.ReactNode[] | string {
  const parts: React.ReactNode[] = [];
  let currentKey = 0;
  
  // Match either sub: _([0-9a-zA-Z]) or _{([^}]+)} or sup: \^([0-9a-zA-Z]) or \^{([^}]+)}
  const subSupRegex = /(_([0-9a-zA-Z])|_{([^}]+)}|\^([0-9a-zA-Z])|\^{([^}]+)})/g;
  let lastIdx = 0;
  let m;
  
  while ((m = subSupRegex.exec(str)) !== null) {
    const prevText = str.substring(lastIdx, m.index);
    if (prevText) {
      parts.push(<span key={`tx-${currentKey++}`}>{prevText}</span>);
    }
    
    const fullMatch = m[1];
    if (fullMatch.startsWith("_")) {
      const subVal = m[2] || m[3];
      parts.push(
        <sub key={`sub-${currentKey++}`} className="text-[11px] align-sub font-semibold font-sans text-indigo-700 select-all">
          {subVal}
        </sub>
      );
    } else if (fullMatch.startsWith("^")) {
      const supVal = m[4] || m[5];
      parts.push(
        <sup key={`sup-${currentKey++}`} className="text-[10px] align-super font-semibold font-sans text-indigo-700 select-all">
          {supVal}
        </sup>
      );
    }
    
    lastIdx = subSupRegex.lastIndex;
  }
  
  const postText = str.substring(lastIdx);
  if (postText) {
    parts.push(<span key={`tx-${currentKey++}`}>{postText}</span>);
  }
  
  return parts.length > 0 ? parts : str;
}

// Convert LaTeX math formula keywords into high-contrast unicode symbols and styled span nodes
function renderCleanMath(formula: string): React.ReactNode {
  let content = formula;
  
  const replacements: [RegExp, string][] = [
    [/\\rightarrow/g, " → "],
    [/\\leftarrow/g, " ← "],
    [/\\implies/g, " ⇒ "],
    [/\\sigma/g, "σ"],
    [/\\pi/g, "π"],
    [/\\times/g, " × "],
    [/\\div/g, " ÷ "],
    [/\\cup/g, " ∪ "],
    [/\\cap/g, " ∩ "],
    [/\\in/g, " ∈ "],
    [/\\notin/g, " ∉ "],
    [/\\subseteq/g, " ⊆ "],
    [/\\subset/g, " ⊂ "],
    [/\\geq/g, " ≥ "],
    [/\\leq/g, " ≤ "],
    [/\\ge/g, " ≥ "],
    [/\\le/g, " ≤ "],
    [/\\neq/g, " ≠ "],
    [/\\approx/g, " ≈ "],
    [/\\alpha/g, "α"],
    [/\\beta/g, "β"],
    [/\\gamma/g, "γ"],
    [/\\mu/g, "μ"],
    [/\\theta/g, "θ"],
    [/\\lambda/g, "λ"]
  ];

  for (const [regex, val] of replacements) {
    content = content.replace(regex, val);
  }

  const elements: React.ReactNode[] = [];
  let currentKey = 0;
  
  // Parse out the \text{...} elements
  const textTokenRegex = /\\text\{([^\}]+)\}/g;
  let lastIndex = 0;
  let match;
  
  while ((match = textTokenRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore.trim()) {
      elements.push(
        <span key={`m-${currentKey++}`} className="font-serif italic text-indigo-950 font-medium px-0.5 select-all">
          {renderSubSup(textBefore)}
        </span>
      );
    } else if (textBefore) {
      elements.push(<span key={`m-${currentKey++}`} className="select-all">{textBefore}</span>);
    }
    
    const txt = match[1];
    elements.push(
      <span key={`t-${currentKey++}`} className="font-sans font-semibold text-slate-800 mx-1 select-all">
        {txt}
      </span>
    );
    lastIndex = textTokenRegex.lastIndex;
  }
  
  const textAfter = content.substring(lastIndex);
  if (textAfter.trim()) {
    elements.push(
      <span key={`m-${currentKey++}`} className="font-serif italic text-indigo-950 font-medium px-0.5 select-all">
        {renderSubSup(textAfter)}
      </span>
    );
  } else if (textAfter) {
    elements.push(<span key={`m-${currentKey++}`} className="select-all">{textAfter}</span>);
  }

  return (
    <span className="inline-flex items-center flex-wrap gap-0.5 select-all">
      {elements.length > 0 ? elements : renderSubSup(content)}
    </span>
  );
}

export default function App() {
  // Firebase Auth & loading state variables
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Global tutoring sessions list matching Firestore history
  const [sessions, setSessions] = useState<Record<string, TutorSession>>({});

  // Current session being tutored
  const [activeSubject, setActiveSubject] = useState<string | null>(null);

  // Active session parameters
  const currentSession = activeSubject ? sessions[activeSubject] : null;

  // Sidebar controls or glossary drawer
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [isAdaptationOpen, setIsAdaptationOpen] = useState(false);
  const [isNapkinOpen, setIsNapkinOpen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    let lastWidth = window.innerWidth;
    const handleResize = () => {
      const currentWidth = window.innerWidth;
      const wasMobile = lastWidth < 768;
      const isMobileNow = currentWidth < 768;
      const wasTablet = lastWidth < 1024;
      const isTabletNow = currentWidth < 1024;

      if (wasMobile !== isMobileNow) {
        setIsSidebarOpen(!isMobileNow);
      }
      if (wasTablet !== isTabletNow) {
        setIsNapkinOpen(!isTabletNow);
      }
      lastWidth = currentWidth;
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Suggested quick next-step responses or drafts
  const [userDraft, setUserDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Student profile matching user metadata schema
  const [studentName, setStudentName] = useState("Alex Morgan");
  const [studentAge, setStudentAge] = useState("");
  const [studentLevel, setStudentLevel] = useState("University Freshman");
  const [studentGoal, setStudentGoal] = useState("Prepare for examinations and master fundamentals");

  // Helper for authenticated backend API requests
  const apiCall = async (url: string, options: RequestInit = {}) => {
    let token = "";
    if (auth.currentUser) {
      try {
        token = await auth.currentUser.getIdToken();
      } catch (e) {
        console.error("Error getting user authorization token", e);
      }
    }
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };
    return fetch(url, {
      ...options,
      headers
    });
  };

  // Auth State Listener & DB initializers
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        setErrorMessage(null);
        try {
          // 1. Fetch or Create User Profile metadata via API
          const profileRes = await apiCall("/api/users/profile");
          let nm = u.displayName || "Alex Morgan";
          let ag = "";
          let lvl = "University Undergraduate";
          let gl = "Prepare for examinations and master fundamentals";

          if (profileRes.ok) {
            const profileData = await profileRes.json();
            if (profileData.profile) {
              nm = profileData.profile.studentName || nm;
              ag = profileData.profile.studentAge !== undefined ? profileData.profile.studentAge : ag;
              lvl = profileData.profile.studentLevel || lvl;
              gl = profileData.profile.studentGoal || gl;
            } else {
              // Creating a new profile via PUT API
              await apiCall("/api/users/profile", {
                method: "PUT",
                body: JSON.stringify({
                  studentName: nm,
                  studentAge: ag,
                  studentLevel: lvl,
                  studentGoal: gl
                })
              });
            }
          }

          setStudentName(nm);
          setStudentAge(ag);
          setStudentLevel(lvl);
          setStudentGoal(gl);

          // 2. Fetch User Sessions via API
          const sessionsRes = await apiCall("/api/sessions");
          if (sessionsRes.ok) {
            const data = await sessionsRes.json();
            // Convert timestamps back to Date object
            const loadedSessions: Record<string, TutorSession> = {};
            for (const key of Object.keys(data.sessions)) {
              const sess = data.sessions[key];
              loadedSessions[key] = {
                ...sess,
                messages: sess.messages.map((m: any) => ({
                  ...m,
                  timestamp: new Date(m.timestamp)
                }))
              };
            }
            setSessions(loadedSessions);
          } else {
            throw new Error(`Failed to fetch sessions from server code ${sessionsRes.status}`);
          }
        } catch (err) {
          console.error("Failed loading user database entries", err);
          setErrorMessage("Unable to load study history. Please try refreshing or check your connection.");
        }
      } else {
        setUser(null);
        setSessions({});
        setActiveSubject(null);
      }
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  // Helper to persist profile configs to Firestore and synchronize with any active session
  const persistUserProfile = async (name: string, age: string, level: string, goal: string) => {
    if (!auth.currentUser) return;
    try {
      await apiCall("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify({
          studentName: name,
          studentAge: age,
          studentLevel: level,
          studentGoal: goal
        })
      });

      // If there is an active session, update its document with the new name and age preferences too
      if (activeSubject) {
        const sessionId = activeSubject.replace(/[^a-zA-Z0-9_\-]/g, "_").toLowerCase();
        await apiCall(`/api/sessions/${sessionId}`, {
          method: "PUT",
          body: JSON.stringify({
            studentName: name,
            studentAge: age,
            level: level,
            goals: goal
          })
        });

        // Update local state for all modified properties in the session list
        setSessions((prev) => {
          if (!prev[activeSubject]) return prev;
          return {
            ...prev,
            [activeSubject]: {
              ...prev[activeSubject],
              studentName: name,
              studentAge: age,
              level: level,
              goals: goal
            }
          };
        });
      }
    } catch (error) {
      console.error("Profile sync inside server failed", error);
      setErrorMessage("Unable to sync profile changes. Please try again.");
    }
  };

  // Auth Button triggers
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setErrorMessage(null);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Google Authentication login cancelled or blocked by popup blocker.");
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await logoutUser();
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  // Auto-scroll logic for chat messages
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentSession?.messages, isLoading]);


  // Handle intake form submit
  const handleIntakeSubmit = async (data: IntakeData) => {
    if (!auth.currentUser) {
      setErrorMessage("Please login to create a tutor session.");
      return;
    }
    const sessionKey = `${data.courseName} - ${data.topicName}`;
    const sessionId = sessionKey.replace(/[^a-zA-Z0-9_\-]/g, "_").toLowerCase();
    
    // Core starting question structured exactly as required
    const initialAssistantContent = `I am your AI tutor for **${data.courseName}**. What is your current level (for example: school, college, professional) and what do you want to learn or prepare for in this subject?`;

    const initialAssistantMessage: Message = {
      id: "init-message",
      role: "assistant",
      content: initialAssistantContent,
      timestamp: new Date()
    };

    const initialUserMessage: Message = {
      id: "usr-intro",
      role: "user",
      content: `Hello! I am ${data.studentName}, age ${data.studentAge}. My current tier or level in this subject is "${data.skillLevel}". I want to study and prepare for "${data.topicName}". My main learning targets are: ${data.goals || "Build solid theoretical intuition and solve dynamic practice problems"}. Ready to start!`,
      timestamp: new Date()
    };

    const freshSession: TutorSession = {
      subject: sessionKey,
      studentName: data.studentName,
      studentAge: data.studentAge,
      topicName: data.topicName,
      level: data.skillLevel,
      goals: data.goals || "Master the concepts",
      status: "chatting",
      messages: [initialAssistantMessage, initialUserMessage],
    };

    // Save profile to local state and Firestore
    setStudentName(data.studentName);
    setStudentAge(data.studentAge);
    setStudentLevel(data.skillLevel);
    setStudentGoal(data.goals || "Master the concepts");
    await persistUserProfile(data.studentName, data.studentAge, data.skillLevel, data.goals || "Master the concepts");

    // Write Session document & messages via API
    try {
      await apiCall("/api/sessions", {
        method: "POST",
        body: JSON.stringify({
          sessionId,
          subject: sessionKey,
          studentName: data.studentName,
          studentAge: data.studentAge,
          topicName: data.topicName,
          level: data.skillLevel,
          goals: data.goals || "Master the concepts",
          initialMessages: [
            {
              id: initialAssistantMessage.id,
              role: initialAssistantMessage.role,
              content: initialAssistantMessage.content
            },
            {
              id: initialUserMessage.id,
              role: initialUserMessage.role,
              content: initialUserMessage.content
            }
          ]
        })
      });
    } catch (err) {
      console.error("API starting session creation failed", err);
      setErrorMessage("Unable to initialize new study session. Please try again.");
      return;
    }

    // Update sessions state
    const updatedSessions = {
      ...sessions,
      [sessionKey]: freshSession
    };
    setSessions(updatedSessions);
    setActiveSubject(sessionKey);
    setErrorMessage(null);

    // Call API immediately to generate tutor's tailored opening response
    setIsLoading(true);
    try {
      const response = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          subject: sessionKey,
          messages: [initialAssistantMessage, initialUserMessage]
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }

      const resData = await response.json();
      
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: resData.text,
        timestamp: new Date()
      };

      // Save bot response via API
      try {
        await apiCall(`/api/sessions/${sessionId}/message`, {
          method: "POST",
          body: JSON.stringify({
            messageId: botMessage.id,
            role: botMessage.role,
            content: botMessage.content
          })
        });
      } catch (err) {
        console.error("API bot message write failed", err);
      }

      setSessions((prev) => {
        if (!prev[sessionKey]) return prev;
        return {
          ...prev,
          [sessionKey]: {
            ...prev[sessionKey],
            messages: [initialAssistantMessage, initialUserMessage, botMessage]
          }
        };
      });

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to contact your tutor. Please inspect your connection or API configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  // Switch to a different session
  const handleSwitchSubject = (subjectName: string) => {
    setActiveSubject(subjectName);
    setErrorMessage(null);
  };

  // Delete a specific session
  const handleDeleteSession = async (subjectName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (auth.currentUser) {
      const sessionId = subjectName.replace(/[^a-zA-Z0-9_\-]/g, "_").toLowerCase();
      try {
        const res = await apiCall(`/api/sessions/${sessionId}`, {
          method: "DELETE"
        });
        if (!res.ok) {
          throw new Error("Failed to delete session from server db");
        }
      } catch (err) {
        console.error("Failed to delete session document", err);
        setErrorMessage("Unable to delete study session. Please check your network and try again.");
        return;
      }
    }

    const updated = { ...sessions };
    delete updated[subjectName];
    setSessions(updated);
    if (activeSubject === subjectName) {
      const remainingKeys = Object.keys(updated);
      setActiveSubject(remainingKeys.length > 0 ? remainingKeys[0] : null);
    }
  };

  // Reset current session by completely deleting it from Firestore & state so they can recreate or select a different one
  const handleResetSession = async () => {
    if (!activeSubject || !currentSession) return;
    const subjectToDelete = activeSubject;
    
    if (auth.currentUser) {
      const sessionId = subjectToDelete.replace(/[^a-zA-Z0-9_\-]/g, "_").toLowerCase();
      try {
        const res = await apiCall(`/api/sessions/${sessionId}`, {
          method: "DELETE"
        });
        if (!res.ok) {
          throw new Error("Failed to delete option in backend database");
        }
      } catch (err) {
        console.error("Failed to delete session resources during reset", err);
        setErrorMessage("Unable to clear study session. Please check your network and try again.");
        return;
      }
    }

    // Clear from local state
    const updated = { ...sessions };
    delete updated[subjectToDelete];
    setSessions(updated);
    
    // Go back to the Course Selection / Intake form!
    setActiveSubject(null);
    setErrorMessage(null);
  };

  // Delete an individual message from Firestore and local state
  const handleDeleteMessageItem = async (messageId: string) => {
    if (!activeSubject || !currentSession) return;
    if (!confirm("Are you sure you want to delete this message?")) return;

    const sessionId = activeSubject.replace(/[^a-zA-Z0-9_\-]/g, "_").toLowerCase();

    if (auth.currentUser) {
      try {
        const res = await apiCall(`/api/sessions/${sessionId}/messages/${messageId}`, {
          method: "DELETE"
        });
        if (!res.ok) {
          throw new Error("Failed to delete message in backend DB");
        }
      } catch (err) {
        console.error("Failed to delete message", err);
        setErrorMessage("Unable to delete the message. Please try again.");
        return;
      }
    }

    // Filter out the message locally
    const filteredMessages = currentSession.messages.filter((msg) => msg.id !== messageId);
    setSessions((prev) => ({
      ...prev,
      [activeSubject]: {
        ...prev[activeSubject],
        messages: filteredMessages
      }
    }));
  };

  // Send a educational response to the server
  const handleSendMessage = async (e?: React.FormEvent, directText?: string) => {
    if (e) e.preventDefault();
    const textToSend = directText || userDraft.trim();
    if (!textToSend || !activeSubject || isLoading || !auth.currentUser) return;

    const sessionId = activeSubject.replace(/[^a-zA-Z0-9_\-]/g, "_").toLowerCase();

    // Create user message
    const userMessage: Message = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    // Save User message via API
    try {
      const res = await apiCall(`/api/sessions/${sessionId}/message`, {
        method: "POST",
        body: JSON.stringify({
          messageId: userMessage.id,
          role: "user",
          content: userMessage.content
        })
      });
      if (!res.ok) {
        throw new Error("Failed to save message to server");
      }
    } catch (err) {
      console.error("API user message write failed", err);
      setErrorMessage("Unable to send message. Please check your connection and try again.");
      return;
    }

    // Update session state locally with user response
    const updatedMessages = [...(currentSession?.messages || []), userMessage];
    setSessions((prev) => ({
      ...prev,
      [activeSubject]: {
        ...prev[activeSubject],
        messages: updatedMessages
      }
    }));

    setUserDraft("");
    setIsLoading(true);
    setErrorMessage(null);

    // Try parsing adaptational metadata (level, goal) if this is the first response
    let detectedLevel = currentSession?.level;
    let detectedGoal = currentSession?.goals;

    if (!detectedLevel) {
      // Very simple regex or text matches to extract level the student tells us
      const textLower = textToSend.toLowerCase();
      if (textLower.includes("school") || textLower.includes("high school") || textLower.includes("10th") || textLower.includes("9th") || textLower.includes("grade")) {
        detectedLevel = "High School";
      } else if (textLower.includes("college") || textLower.includes("university") || textLower.includes("freshman") || textLower.includes("undergrad")) {
        detectedLevel = "University / College";
      } else if (textLower.includes("pro") || textLower.includes("professional") || textLower.includes("worker") || textLower.includes("job")) {
        detectedLevel = "Professional Space";
      } else {
        detectedLevel = "Self-Study Learner";
      }
      
      // Update global profile
      setStudentLevel(detectedLevel);
      await persistUserProfile(studentName, studentAge, detectedLevel, studentGoal);
    }

    try {
      // Send chat history to backend
      const response = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          subject: activeSubject,
          messages: updatedMessages
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();
      
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: data.text,
        timestamp: new Date()
      };

      // Save bot response via API
      try {
        await apiCall(`/api/sessions/${sessionId}/message`, {
          method: "POST",
          body: JSON.stringify({
            messageId: botMessage.id,
            role: "assistant",
            content: botMessage.content
          })
        });
      } catch (err) {
        console.error("API bot message write failed", err);
      }

      setSessions((prev) => ({
        ...prev,
        [activeSubject]: {
          ...prev[activeSubject],
          level: detectedLevel,
          goals: detectedGoal || "Master active concepts",
          messages: [...updatedMessages, botMessage]
        }
      }));

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to contact your tutor. Please inspect your connection or API configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  // Convert current Socratic session discussion into a professional PDF with interactive diagram styling and clean matrices
  const handleDownloadPDF = () => {
    if (!currentSession) return;
    
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const cleanMarkdownText = (text: string): string => {
      return text
        .replace(/\$\$\$/g, "")
        .replace(/\$\$/g, "")
        .replace(/\$/g, "")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/__([^_]+)__/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/^### (.*$)/gim, "$1")
        .replace(/^## (.*$)/gim, "$1")
        .replace(/^# (.*$)/gim, "$1")
        .trim();
    };

    let y = 20;
    const marginX = 15;
    const pageWidth = 210;
    const pageHeight = 297;
    const printableWidth = pageWidth - (2 * marginX); // 180mm

    const checkPageBreak = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - 20) {
        doc.addPage();
        y = 20;
        return true;
      }
      return false;
    };

    // Sub-render: draw normal text card inside PDF
    const drawTextBlock = (text: string, isBot: boolean) => {
      const cleanContent = cleanMarkdownText(text);
      if (!cleanContent) return;
      
      const splitBody = doc.splitTextToSize(cleanContent, printableWidth - 8);
      const rowLineHeight = 4.5;
      const initialHeight = 6;
      const totalTextHeight = initialHeight + (splitBody.length * rowLineHeight) + 4;

      checkPageBreak(Math.min(totalTextHeight, 35));

      if (isBot) {
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
      } else {
        doc.setFillColor(240, 253, 250);
        doc.setDrawColor(204, 251, 241);
      }
      doc.setLineWidth(0.3);

      let currentBlockY = y;
      doc.rect(marginX, currentBlockY, printableWidth, Math.min(totalTextHeight - 2, pageHeight - y - 10), "FD");

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);

      let innerTextY = currentBlockY + 5;
      splitBody.forEach((line: string) => {
        if (innerTextY > pageHeight - 15) {
          doc.addPage();
          y = 20;
          currentBlockY = y;
          innerTextY = y + 5;
          const remainingLinesCount = splitBody.length - splitBody.indexOf(line);
          const remHeight = (remainingLinesCount * rowLineHeight) + 6;
          doc.setFillColor(isBot ? 248 : 240, isBot ? 250 : 253, isBot ? 252 : 250);
          doc.setDrawColor(isBot ? 226 : 204, isBot ? 232 : 251, isBot ? 240 : 241);
          doc.rect(marginX, currentBlockY, printableWidth, Math.min(remHeight, pageHeight - y - 10), "FD");
          doc.setFont("Helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(51, 65, 85);
        }
        doc.text(line, marginX + 4, innerTextY);
        innerTextY += rowLineHeight;
      });

      y = innerTextY + 2;
    };

    // Sub-render: draw high-fidelity quiz challenge card
    const drawQuizBlock = (quizText: string) => {
      const lines = quizText.split("\n");
      let question = "";
      const options: {key: string; val: string}[] = [];
      let correct = "";
      let explanation = "";

      lines.forEach(l => {
        const line = l.trim();
        if (line.startsWith("Question:") || line.startsWith("Topic:")) {
          question = line.substring(line.indexOf(":") + 1).trim();
        } else if (line.startsWith("Option ")) {
          const match = line.match(/^Option\s+([A-D]):\s*(.*)$/i);
          if (match) {
            options.push({key: match[1].toUpperCase(), val: match[2].trim()});
          }
        } else if (line.startsWith("Correct:")) {
          correct = line.substring(8).trim();
        } else if (line.startsWith("Explanation:")) {
          explanation = line.substring(12).trim();
        }
      });

      const cleanQuestion = cleanMarkdownText(question || "Concept Quiz Challenge");
      const splitQuestion = doc.splitTextToSize(cleanQuestion, printableWidth - 14);
      const cleanExplanation = cleanMarkdownText(explanation || "No explanation provided.");
      const splitExplanation = doc.splitTextToSize(`Explanation: ${cleanExplanation}`, printableWidth - 14);

      const headerHeight = 11;
      const questionHeight = splitQuestion.length * 4.5;
      const optionsHeight = options.length * 6 + 3;
      const footerHeight = 8 + (splitExplanation.length * 4.5);
      const totalQuizHeight = headerHeight + questionHeight + optionsHeight + footerHeight + 8;

      checkPageBreak(totalQuizHeight);

      // Warm amber container box for quizzes
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(245, 158, 11); // amber-500
      doc.setLineWidth(0.5);
      doc.rect(marginX, y, printableWidth, totalQuizHeight - 4, "FD");

      // Badge
      doc.setFillColor(245, 158, 11);
      doc.rect(marginX + 5, y + 4, 30, 5, "F");
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text("QUIZ CHALLENGE", marginX + 6.5, y + 7.5);

      // Question text
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      let textY = y + 14;
      splitQuestion.forEach((line: string) => {
        doc.text(line, marginX + 6, textY);
        textY += 4.5;
      });

      // Options listing
      textY += 1.5;
      options.forEach((opt) => {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(217, 119, 6);
        doc.rect(marginX + 8, textY - 3, 5, 4.5, "FD");

        doc.setFont("Helvetica", "bold");
        doc.setTextColor(217, 119, 6);
        doc.text(opt.key, marginX + 9.5, textY + 0.5);

        doc.setFont("Helvetica", "normal");
        doc.setTextColor(51, 65, 85);
        const splitOpt = doc.splitTextToSize(opt.val, printableWidth - 24);
        doc.text(splitOpt[0] || "", marginX + 16, textY + 0.5);
        textY += 6;
      });

      // Divider line
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(0.25);
      doc.line(marginX + 6, textY, marginX + printableWidth - 6, textY);
      textY += 5;

      // Solution explanation footer
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(180, 83, 9);
      doc.text(`Correct Solution: Option ${correct}`, marginX + 6, textY);
      textY += 4.5;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(78, 51, 12);
      splitExplanation.forEach((line: string) => {
        doc.text(line, marginX + 6, textY);
        textY += 4;
      });

      y += totalQuizHeight + 2;
    };

    // Sub-render: draw process steps flow diagram
    const drawFlowBlock = (flowText: string) => {
      const lines = flowText.split("\n");
      let topic = "";
      const steps: {title: string; desc: string}[] = [];

      lines.forEach(l => {
        const line = l.trim();
        if (line.startsWith("Topic:")) {
          topic = line.substring(6).trim();
        } else if (line.startsWith("Step ")) {
          const parts = line.split(":");
          if (parts.length >= 2) {
            const stepVal = parts.slice(1).join(":").trim();
            const subParts = stepVal.split("|");
            steps.push({
              title: subParts[0]?.trim() || "",
              desc: subParts[1]?.trim() || ""
            });
          }
        }
      });

      const cleanTopic = cleanMarkdownText(topic || "Process Flowchart");
      const stepBoxHeight = 15;
      const arrowSpacing = 7;
      const stepsCount = steps.length;
      const flowContainerHeight = 15 + (stepsCount * stepBoxHeight) + ((stepsCount - 1) * arrowSpacing) + 10;

      checkPageBreak(flowContainerHeight);

      // Indigo visual block container
      doc.setFillColor(238, 242, 255); // indigo-50
      doc.setDrawColor(99, 102, 241); // indigo-500
      doc.setLineWidth(0.5);
      doc.rect(marginX, y, printableWidth, flowContainerHeight - 4, "FD");

      // Badge Header
      doc.setFillColor(99, 102, 241);
      doc.rect(marginX + 5, y + 4, 30, 5, "F");
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text("PROCESS DIAGRAM", marginX + 6.5, y + 7.5);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(30, 41, 59);
      doc.text(cleanTopic, marginX + 38, y + 8);

      let stepY = y + 14;
      steps.forEach((step, idx) => {
        // Step rounded container style
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(129, 140, 248);
        doc.rect(marginX + 10, stepY, printableWidth - 20, stepBoxHeight, "FD");

        // Primary tag highlight
        doc.setFillColor(99, 102, 241);
        doc.rect(marginX + 10, stepY, 12, stepBoxHeight, "F");

        doc.setFont("Helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(255, 255, 255);
        doc.text(`${idx + 1}`, marginX + 14.5, stepY + 9.5);

        // Content
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text(cleanMarkdownText(step.title), marginX + 25, stepY + 5.5);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        const descWords = cleanMarkdownText(step.desc);
        const splitDesc = doc.splitTextToSize(descWords, printableWidth - 38);
        doc.text(splitDesc[0] || "", marginX + 25, stepY + 10.5);

        stepY += stepBoxHeight;

        // Visual flowchart connector arrow pointing downwards
        if (idx < stepsCount - 1) {
          doc.setDrawColor(99, 102, 241);
          doc.setLineWidth(0.8);
          const arrowX = marginX + 10 + (printableWidth - 20) / 2;
          doc.line(arrowX, stepY, arrowX, stepY + arrowSpacing);
          doc.line(arrowX - 1.5, stepY + arrowSpacing - 1.5, arrowX, stepY + arrowSpacing);
          doc.line(arrowX + 1.5, stepY + arrowSpacing - 1.5, arrowX, stepY + arrowSpacing);
          stepY += arrowSpacing;
        }
      });

      y += flowContainerHeight + 2;
    };

    // Sub-render: draw clean grid comparison matrix
    const drawCompareBlock = (compareText: string) => {
      const lines = compareText.split("\n");
      let headers: string[] = [];
      const rows: string[][] = [];

      lines.forEach(l => {
        const line = l.trim();
        if (line.startsWith("Header:")) {
          headers = line.substring(7).split("|").map(s => s.trim());
        } else if (line.startsWith("Row:")) {
          const rowCells = line.substring(4).split("|").map(s => s.trim());
          rows.push(rowCells);
        }
      });

      if (headers.length === 0) return;

      const headerHeight = 9;
      const rowHeight = 8;
      const totalCompareHeight = 15 + headerHeight + (rows.length * rowHeight) + 8;

      checkPageBreak(totalCompareHeight);

      // Emerald container box
      doc.setFillColor(240, 253, 244); // green-50
      doc.setDrawColor(16, 185, 129); // green-500
      doc.setLineWidth(0.5);
      doc.rect(marginX, y, printableWidth, totalCompareHeight - 4, "FD");

      // Badge
      doc.setFillColor(16, 185, 129);
      doc.rect(marginX + 5, y + 4, 30, 5, "F");
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text("COMPARISON MATRIX", marginX + 6.5, y + 7.5);

      let gridY = y + 12;
      const colWidth = (printableWidth - 12) / headers.length;

      // Header row
      doc.setFillColor(16, 185, 129);
      doc.rect(marginX + 6, gridY, printableWidth - 12, headerHeight, "F");

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      headers.forEach((hdr, idx) => {
        doc.text(cleanMarkdownText(hdr), marginX + 8 + (idx * colWidth), gridY + 6);
      });

      gridY += headerHeight;

      // Zebra matrix rows
      rows.forEach((row, rIdx) => {
        if (rIdx % 2 === 0) {
          doc.setFillColor(255, 255, 255);
        } else {
          doc.setFillColor(220, 252, 231); // green-100
        }
        doc.rect(marginX + 6, gridY, printableWidth - 12, rowHeight, "F");

        doc.setDrawColor(16, 185, 129);
        doc.setLineWidth(0.15);
        doc.line(marginX + 6, gridY + rowHeight, marginX + printableWidth - 6, gridY + rowHeight);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);

        row.forEach((cell, cIdx) => {
          doc.text(cleanMarkdownText(cell), marginX + 8 + (cIdx * colWidth), gridY + 5);
        });

        gridY += rowHeight;
      });

      y += totalCompareHeight + 2;
    };

    // Header Title
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(16, 185, 129); // emerald style
    doc.text("AI Dost", marginX, y);
    y += 8;

    // Subtitle
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // slate text
    doc.text("Interactive Academic Session Report", marginX, y);
    doc.text(new Date().toLocaleDateString(), pageWidth - marginX - 25, y);
    y += 6;

    // Draw horizontal separator line
    doc.setDrawColor(226, 232, 240); // border gray
    doc.setLineWidth(0.5);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 10;

    // Student & Subject Metadata Box
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(marginX, y, printableWidth, 38, "F");
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.rect(marginX, y, printableWidth, 38, "D");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59); // slate-800
    
    doc.text(`Student: ${studentName || "Adaptive Student"}`, marginX + 6, y + 8);
    doc.text(`Age/Grade: ${studentAge || "N/A"}`, marginX + 6, y + 15);
    doc.text(`Academic Tier: ${currentSession.level || studentLevel}`, marginX + 6, y + 22);
    doc.text(`Subject Focus: ${currentSession.subject}`, marginX + 6, y + 29);

    // Right-aligned goal summary in metadata box
    const goalsClean = cleanMarkdownText(currentSession.goals || studentGoal);
    const splitGoals = doc.splitTextToSize(`Target: ${goalsClean}`, printableWidth / 2 - 10);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(splitGoals, marginX + printableWidth / 2 + 4, y + 8);
    
    y += 48;

    // Section title
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text("Conversation Dialogue Logs", marginX, y);
    y += 8;

    // Dialogue history
    currentSession.messages.forEach((msg) => {
      const isBot = msg.role === "assistant";
      const roleLabel = isBot ? "AI Dost (Tutor):" : `${studentName || "Student"}:`;
      const timestampStr = new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      let headerDrawn = false;
      const checkMessageHeader = () => {
        if (!headerDrawn) {
          checkPageBreak(12);
          doc.setFont("Helvetica", "bold");
          doc.setFontSize(9.5);
          doc.setTextColor(isBot ? 79 : 4, isBot ? 70 : 120, isBot ? 229 : 87);
          
          doc.text(`●  ${roleLabel.toUpperCase()}`, marginX, y + 4.5);
          
          doc.setFont("Helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(148, 163, 184);
          doc.text(timestampStr, pageWidth - marginX - 18, y + 4);
          y += 7;
          headerDrawn = true;
        }
      };

      if (!isBot) {
        checkMessageHeader();
        drawTextBlock(msg.content, false);
      } else {
        const parts = msg.content.split(/(\[QUIZ\][\s\S]+?\[\/QUIZ\]|\[FLOW\][\s\S]+?\[\/FLOW\]|\[COMPARE\][\s\S]+?\[\/COMPARE\])/);
        parts.forEach((part) => {
          if (!part || !part.trim()) return;

          if (part.startsWith("[QUIZ]") && part.endsWith("[/QUIZ]")) {
            checkMessageHeader();
            drawQuizBlock(part);
          } else if (part.startsWith("[FLOW]") && part.endsWith("[/FLOW]")) {
            checkMessageHeader();
            drawFlowBlock(part);
          } else if (part.startsWith("[COMPARE]") && part.endsWith("[/COMPARE]")) {
            checkMessageHeader();
            drawCompareBlock(part);
          } else {
            checkMessageHeader();
            drawTextBlock(part, true);
          }
        });
      }
    });

    // Save File
    const safeSubjectName = currentSession.subject.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    doc.save(`ai_dost_session_${safeSubjectName}.pdf`);
  };

  // Auto-generate Active Formulas or Concepts Sheet by scanning assistant messages
  const extractFormulasAndDefinitions = () => {
    if (!currentSession) return [];
    
    const results: { text: string; type: "formula" | "rule" }[] = [];
    const formulaRegex = /\$\$([^$]+)\$\$/g;
    const ruleRegex = /(Intuition:|Example:|Rule:)\s*([^\n.]+)/gi;

    currentSession.messages.forEach((msg) => {
      if (msg.role === "assistant") {
        let match;
        // Search inside double dollars
        while ((match = formulaRegex.exec(msg.content)) !== null) {
          const formulaVal = match[1].trim();
          if (!results.some(r => r.text === formulaVal)) {
            results.push({ text: formulaVal, type: "formula" });
          }
        }

        // Search key quotes or bulleted formulas
        const inlineMatches = msg.content.match(/\$[^\$]+\$/g);
        if (inlineMatches) {
          inlineMatches.forEach((ib) => {
            const clean = ib.replace(/\$/g, "").trim();
            if (clean.length > 3 && clean.length < 50 && !results.some(r => r.text === clean)) {
              results.push({ text: clean, type: "formula" });
            }
          });
        }
      }
    });

    return results.slice(-6); // Keep the 6 latest items
  };

  const activeFormulas = extractFormulasAndDefinitions();

  // Helper to render Lucide Icons
  const renderLucideIcon = (name: string, className: string = "w-4 h-4") => {
    const Icon = (LucideIcons as any)[name];
    if (Icon) {
      return <Icon className={className} />;
    }
    return <LucideIcons.BookOpen className={className} />;
  };

  // Custom text parsing to support LaTeX styled math equations $$eqn$$ or $eqn$ and interactive blocks
  const parseMathAndTextBlocks = (text: string) => {
    // Replace $$formula$$ with display HTML blocks, $formula$ with styled inline typography
    // Support custom Interactive Quiz, Flow charts, and Comparison tables inside the lesson content
    const parts = text.split(/(\$\$[^\$]+\$\$|\$[^\$]+\$|\[QUIZ\][\s\S]+?\[\/QUIZ\]|\[FLOW\][\s\S]+?\[\/FLOW\]|\[COMPARE\][\s\S]+?\[\/COMPARE\])/);
    
    return parts.map((part, index) => {
      if (!part) return null;

      if (part.startsWith("$$") && part.endsWith("$$")) {
        const formula = part.slice(2, -2).trim();
        return (
          <div 
            key={index} 
            className="my-5 py-4 px-6 bg-indigo-50 border-l-4 border-indigo-600 rounded-xl font-sans text-center text-base md:text-lg text-indigo-950 shadow-xs tracking-wide overflow-x-auto flex items-center justify-center min-h-[50px] leading-relaxed select-all"
          >
            {renderCleanMath(formula)}
          </div>
        );
      } else if (part.startsWith("$") && part.endsWith("$")) {
        const formula = part.slice(1, -1).trim();
        return (
          <span 
            key={index} 
            className="mx-1 px-1.5 py-0.5 bg-slate-50 text-indigo-950 font-sans text-sm md:text-base border border-slate-150 rounded-md inline-flex items-center align-middle select-all font-medium whitespace-normal"
          >
            {renderCleanMath(formula)}
          </span>
        );
      } else if (part.startsWith("[QUIZ]") && part.endsWith("[/QUIZ]")) {
        return <InteractiveQuiz key={index} content={part} />;
      } else if (part.startsWith("[FLOW]") && part.endsWith("[/FLOW]")) {
        return <InteractiveFlow key={index} content={part} />;
      } else if (part.startsWith("[COMPARE]") && part.endsWith("[/COMPARE]")) {
        return <InteractiveCompare key={index} content={part} />;
      }
      
      return (
        <ReactMarkdown 
          key={index} 
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({node, ...props}) => <p className="mb-3 leading-relaxed text-slate-700 text-sm md:text-base last:mb-0" {...props} />,
            h1: ({node, ...props}) => <h1 className="text-xl font-bold text-slate-900 mt-4 mb-2 first:mt-0" {...props} />,
            h2: ({node, ...props}) => <h2 className="text-lg font-bold text-slate-900 mt-3 mb-2" {...props} />,
            h3: ({node, ...props}) => <h3 className="text-base font-bold text-slate-900 mt-2 mb-1" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 space-y-1 text-slate-700" {...props} />,
            ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-4 space-y-1 text-slate-700" {...props} />,
            li: ({node, ...props}) => <li className="text-sm md:text-base" {...props} />,
            strong: ({node, ...props}) => <strong className="font-semibold text-slate-900" {...props} />,
            blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-emerald-500 pl-4 py-1 italic bg-emerald-500/5 my-3 rounded-r-lg text-slate-700" {...props} />,
            code: ({node, ...props}) => <code className="bg-slate-100 text-pink-600 px-1 py-0.5 rounded font-mono text-xs sm:text-sm border border-slate-200" {...props} />,
            pre: ({node, ...props}) => <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl overflow-x-auto font-mono text-xs sm:text-sm shadow-inner my-4" {...props} />,
            table: ({node, ...props}) => (
              <div className="overflow-x-auto w-full my-3 border border-slate-200 rounded-lg">
                <table className="min-w-[500px] md:min-w-full divide-y divide-slate-200" {...props} />
              </div>
            ),
            th: ({node, ...props}) => <th className="bg-slate-50 px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider" {...props} />,
            td: ({node, ...props}) => <td className="px-4 py-2 text-sm text-slate-700 border-t border-slate-100" {...props} />
          }}
        >
          {part}
        </ReactMarkdown>
      );
    });
  };

  // Subject colors helper
  const getSubjectColorClasses = (subject: string) => {
    const s = subject.toLowerCase();
    if (s.includes("math") || s.includes("algebra") || s.includes("calculus")) {
      return { bg: "bg-blue-600", textBg: "bg-blue-50 text-blue-700 border-blue-100", accent: "text-blue-600", ring: "ring-blue-500" };
    }
    if (s.includes("python") || s.includes("program") || s.includes("code") || s.includes("algorithm")) {
      return { bg: "bg-emerald-600", textBg: "bg-emerald-50 text-emerald-700 border-emerald-100", accent: "text-emerald-600", ring: "ring-emerald-500" };
    }
    if (s.includes("chemistry") || s.includes("beaker") || s.includes("science")) {
      return { bg: "bg-amber-600", textBg: "bg-amber-50 text-amber-700 border-amber-100", accent: "text-amber-600", ring: "ring-amber-500" };
    }
    if (s.includes("history") || s.includes("globe")) {
      return { bg: "bg-rose-600", textBg: "bg-rose-50 text-rose-700 border-rose-100", accent: "text-rose-600", ring: "ring-rose-500" };
    }
    return { bg: "bg-indigo-600", textBg: "bg-indigo-50 text-indigo-700 border-indigo-100", accent: "text-indigo-600", ring: "ring-indigo-500" };
  };

  const colors = currentSession ? getSubjectColorClasses(currentSession.subject) : { bg: "bg-indigo-600", textBg: "bg-indigo-50 text-indigo-700 border-indigo-100", accent: "text-indigo-600", ring: "ring-indigo-500" };

  if (authLoading) {
    return (
      <div id="auth-loading-spinner" className="h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF5FF] to-[#E9D5FF] font-sans">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-12 h-12 border-4 border-[#8B5CF6] border-t-transparent rounded-full animate-spin shadow-inner"></div>
          <div>
            <p className="text-[#3B0764] font-extrabold text-lg">AI Dost</p>
            <p className="text-[#8B5CF6] text-xs mt-1 animate-pulse font-medium">Loading your personalized notebook...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div id="auth-login-screen" className="h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#FAF5FF] via-[#F3E8FF] to-[#E9D5FF] font-sans p-4 relative overflow-hidden">
        {/* Decorative Grid Pattern */}
        <div className="absolute inset-0 opacity-40 pointers-events-none [background-image:linear-gradient(rgba(139,92,246,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.04)_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div className="w-full max-w-md bg-white/95 backdrop-blur-md border border-[#E9D5FF] rounded-3xl p-8 md:p-10 shadow-xl shadow-purple-500/5 text-center relative overflow-hidden transition-all duration-300">
          {/* Subtle background blur accent */}
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#D8B4FE]/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-[#C084FC]/20 rounded-full blur-3xl"></div>

          <div className="relative z-10 flex flex-col items-center">
            {/* Elegant App Logo */}
            <div className="w-16 h-16 bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] rounded-3xl flex items-center justify-center text-white font-extrabold text-3xl shadow-lg shadow-purple-500/20 mb-6">
              Λ
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-[#3B0764] tracking-tight">Welcome to AI Dost</h1>
            <p className="text-sm text-[#581C87]/80 mt-2 max-w-sm leading-relaxed">
              Your personalized AI study companion and adaptive Socratic tutor designed to master any subject.
            </p>

            {errorMessage && (
              <div className="w-full mt-6 p-4 bg-red-50/90 border border-red-100 rounded-xl text-xs text-red-700 flex items-start gap-2.5 text-left">
                <LucideIcons.AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Google Authentication */}
            <div className="w-full mt-8">
              <button
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 bg-[#8B5CF6] text-white font-bold text-sm py-4 px-6 rounded-xl hover:bg-[#7C3AED] focus:outline-none transition-all duration-200 cursor-pointer shadow-md shadow-purple-500/10 active:scale-98"
              >
                {/* Google Icon Vector */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </div>

            <div className="mt-10 border-t border-[#F3E8FF] pt-6 w-full text-center">
              <span className="text-[10px] text-[#A855F7] uppercase bg-white px-3 font-semibold tracking-wider relative -top-8.5">
                Secure Authentication
              </span>
              <p className="text-[11px] text-[#8B5CF6]/80 leading-normal max-w-xs mx-auto">
                By continuing, you can access your personalized dashboard, track your learning progress, and sync your notebook securely across all devices.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="lumina-app-root" className="h-screen w-full flex bg-slate-50 overflow-hidden font-sans text-slate-800 relative">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/40 md:hidden z-30 backdrop-blur-xs transition-all duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside 
        id="control-sidebar"
        className={`bg-white border-r border-slate-200 flex flex-col transition-all duration-300 fixed md:relative inset-y-0 left-0 h-full z-40 md:z-20 shadow-xl md:shadow-none ${
          isSidebarOpen 
            ? "w-72 md:w-80 translate-x-0" 
            : "w-0 -translate-x-full md:translate-x-0 p-0 overflow-hidden border-r-0 md:w-0"
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${colors.bg} rounded-xl flex items-center justify-center text-white font-extrabold text-xl shadow-lg transition-colors`}>
              Λ
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900 block">AI Dost</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Dynamic Tutor</span>
            </div>
          </div>
          
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition"
            title="Hide Sidebar"
          >
            <LucideIcons.ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Active Course State */}
          {currentSession && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Topic</span>
                <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 font-medium rounded-full">Active</span>
              </div>
              <div className={`p-4 rounded-2xl border ${colors.textBg} shadow-xs`}>
                <p className="text-sm font-bold text-slate-900 leading-snug">{currentSession.subject}</p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <LucideIcons.User className="w-3.5 h-3.5 text-slate-400" />
                  Level: <span className="font-semibold text-slate-700">{studentLevel}</span>
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                  {/* Dynamic calculation of level progress metrics */}
                  <div className={`h-full min-w-[20%] transition-all duration-500 ${colors.bg}`} style={{ width: `${Math.min(currentSession.messages.length * 8, 100)}%` }}></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
                  <span>Progress metric</span>
                  <span>{currentSession.messages.length} interactions</span>
                </div>
              </div>
            </div>
          )}

          {/* Sessions List */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">My Courses & Topics</span>
              <button 
                onClick={() => setActiveSubject(null)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition"
                title="Teach a new Subject"
              >
                <LucideIcons.Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {Object.keys(sessions).length === 0 ? (
                <p className="text-xs text-slate-400 italic">No topic sessions yet. Initialize one below or select from presets.</p>
              ) : (
                Object.values(sessions).map((sess) => {
                  const isActive = sess.subject === activeSubject;
                  const cTheme = getSubjectColorClasses(sess.subject);
                  return (
                    <div
                      key={sess.subject}
                      onClick={() => handleSwitchSubject(sess.subject)}
                      className={`group flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        isActive
                          ? `bg-slate-900 text-white border-slate-900 shadow-xs`
                          : "bg-white text-slate-700 hover:bg-slate-50 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${isActive ? "bg-amber-400" : cTheme.bg}`} />
                        <span className="text-xs font-bold truncate max-w-[140px] md:max-w-[170px]">{sess.subject}</span>
                      </div>
                      <button
                        onClick={(e) => handleDeleteSession(sess.subject, e)}
                        className="opacity-60 md:opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition cursor-pointer"
                        title="Delete Session"
                      >
                        <LucideIcons.Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>



          {/* Active Learning Milestones */}
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">Teaching Milestones</span>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-xs text-slate-600">
                <div className="mt-0.5 rounded-full bg-emerald-100 p-0.5 text-emerald-600 shrink-0">
                  <LucideIcons.Check className="w-3 h-3 stroke-[3]" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Identify Student Level</span>
                  <span className="text-slate-400">Adaptive calibration complete</span>
                </div>
              </li>
              <li className={`flex items-start gap-2.5 text-xs ${currentSession?.messages && currentSession.messages.length > 2 ? "text-slate-600" : "text-slate-400"}`}>
                <div className={`mt-0.5 rounded-full p-0.5 shrink-0 ${currentSession?.messages && currentSession.messages.length > 2 ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                  <LucideIcons.Check className="w-3 h-3 stroke-[3]" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Concept Intuitions</span>
                  <span className="text-slate-400">Simplifying through examples</span>
                </div>
              </li>
              <li className={`flex items-start gap-2.5 text-xs ${currentSession?.messages && currentSession.messages.length > 4 ? "text-slate-600" : "text-slate-400"}`}>
                <div className={`mt-0.5 rounded-full p-0.5 shrink-0 ${currentSession?.messages && currentSession.messages.length > 4 ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                  <LucideIcons.Layers className="w-3 h-3" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Guided Active Problem</span>
                  <span className="text-slate-400">Solving step-by-step together</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
        {/* Sidebar Footer student profile card */}
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold shrink-0 uppercase">
              {studentName ? studentName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "ST"}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold text-slate-900 truncate">{studentName || "Adaptive Student"}</p>
              <p className="text-[10px] text-slate-500 font-medium pb-0.5">Age: {studentAge || "N/A"}</p>
              <div className="flex items-center gap-2 mt-1">
                <button 
                  onClick={() => setIsAdaptationOpen(!isAdaptationOpen)}
                  className="text-[10px] text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 transition cursor-pointer"
                >
                  <span>Edit preferences</span>
                  <LucideIcons.Settings className="w-2.5 h-2.5" />
                </button>
                <span className="text-[10px] text-slate-300">|</span>
                <button 
                  onClick={handleSignOut}
                  className="text-[10px] text-red-600 hover:text-red-800 font-medium flex items-center gap-1 transition cursor-pointer"
                  title="Sign out of your account"
                >
                  <span>Sign Out</span>
                  <LucideIcons.LogOut className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
          </div>
 
          {/* Adaptation config popover inside sidebar */}
          {isAdaptationOpen && (
            <div className="mt-3 p-3 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-sm transform transition-all duration-200">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Your Name</label>
                <input 
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500 text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Age</label>
                <input 
                  type="text"
                  value={studentAge}
                  onChange={(e) => setStudentAge(e.target.value)}
                  className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500 text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Set Your Academic Tier</label>
                <select 
                  value={studentLevel}
                  onChange={(e) => setStudentLevel(e.target.value)}
                  className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Middle School Student">Middle School Student</option>
                  <option value="High School / College Prep">High School / AP Prep</option>
                  <option value="University Undergraduate">University Undergraduate</option>
                  <option value="Professional / Graduate Tier">Professional / Researcher</option>
                  <option value="Self-Directed Beginner">Self-Directed Beginner</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Core Learning Target</label>
                <input 
                  type="text"
                  value={studentGoal}
                  onChange={(e) => setStudentGoal(e.target.value)}
                  placeholder="e.g. Master equations, solve exams"
                  className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500 text-slate-800"
                />
              </div>
              <button
                onClick={async () => {
                  setIsAdaptationOpen(false);
                  await persistUserProfile(studentName, studentAge, studentLevel, studentGoal);
                }}
                className="w-full text-[10px] bg-slate-900 text-white font-bold py-1.5 rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                Apply & Close
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN WRAPPER CONTAINER */}
      <div className="flex-1 w-full min-w-full md:min-w-0 md:flex-1 flex flex-col relative h-full">
        
        {/* HEADER AREA */}
        <header className="h-20 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8 z-20 shadow-2xs">
          
          <div className="flex items-center gap-3 min-w-0">
            {/* Sidebar toggle for responsive width */}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition shrink-0"
              title={isSidebarOpen ? "Collapse navigation" : "Expand navigation"}
            >
              <LucideIcons.Menu className="w-5 h-5" />
            </button>

            {currentSession ? (
              <div className="min-w-0">
                <span className="text-[10px] tracking-wider uppercase font-extrabold text-indigo-600 block">Sleek Tutorial Module</span>
                <h1 className="font-extrabold text-sm md:text-base text-slate-900 truncate flex items-center gap-1.5">
                  <span className="truncate">{currentSession.subject}</span>
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                </h1>
              </div>
            ) : (
              <div className="min-w-0">
                <span className="text-[10px] tracking-wide font-semibold text-slate-400 uppercase block">Active Workspace</span>
                <h1 className="font-extrabold text-sm md:text-base text-slate-900 truncate">Select Subject Course</h1>
              </div>
            )}
          </div>

          {/* Quick learning assistance tools */}
          {currentSession && (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsNapkinOpen(!isNapkinOpen)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1 cursor-pointer shadow-2xs ${
                  isNapkinOpen 
                    ? "bg-amber-50 text-amber-800 border-amber-200 ring-1 ring-amber-300" 
                    : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                }`}
                title="Toggle Napkin AI Visual Studio Canvas"
              >
                <LucideIcons.Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                <span className="hidden sm:inline font-bold">Napkin AI Canvas</span>
              </button>

              <button 
                onClick={handleDownloadPDF}
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                title="Download full conversation as PDF"
              >
                <LucideIcons.Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-bold">Download PDF</span>
              </button>

              <button 
                onClick={handleResetSession}
                className="px-3 py-1.5 text-xs font-semibold bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition flex items-center gap-1 cursor-pointer"
                title="Reset active dialogue"
              >
                <LucideIcons.RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-bold">Reset Tutorial</span>
              </button>
            </div>
          )}
        </header>

        {/* APP BODY (CHAT OR SUBJECT SELECTION) */}
        <div className="flex-1 overflow-hidden relative flex flex-col lg:flex-row">
          
          {/* Main workspace */}
          <div className="flex-1 flex flex-col h-full min-w-0 bg-slate-50/50">
            
            {/* If no subject is active, show the beautiful preset selection screen */}
            {!currentSession ? (
              <div className="flex-1 overflow-y-auto">
                <SubjectSelection 
                  onSubmit={handleIntakeSubmit} 
                  initialName={studentName}
                  initialAge={studentAge}
                />
              </div>
            ) : (
              <>
                {/* Chat Message Scroll Window */}
                <div id="messages-window" className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6">
                  
                  {/* Tutor Guidelines Welcome Alert Bar */}
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex gap-3 text-amber-900/80 text-xs leading-relaxed max-w-3xl mx-auto shadow-2xs">
                    <p className="font-sans">
                      💡 <strong>Active Tutoring Mode:</strong> Your AI Dost tutor uses structured, Socratic reasoning. It is programmed to present <strong>1-sentence intuitions</strong> first and prompt you to deduce the next step to build genuine academic confidence and intuition.
                    </p>
                  </div>

                  {currentSession.messages.map((message) => {
                    const isBot = message.role === "assistant";
                    return (
                      <div
                        key={message.id}
                        id={`msg-node-${message.id}`}
                        className={`flex gap-4 max-w-3xl mx-auto animate-slide-up ${
                          isBot ? "flex-row" : "flex-row-reverse"
                        }`}
                      >
                        {/* Avatar */}
                        <div 
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-extrabold text-sm shadow-xs ${
                            isBot 
                              ? `${colors.bg} text-white` 
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {isBot ? "Ω" : "U"}
                        </div>

                        {/* Content Card */}
                        <div 
                          className={`group/msg p-5 rounded-2xl shadow-xs border relative ${
                            isBot 
                              ? "bg-white border-slate-200 text-slate-800 rounded-tl-none flex-1 min-w-0" 
                              : `${colors.bg} text-white border-transparent rounded-tr-none max-w-[85%] sm:max-w-[70%]`
                          }`}
                        >
                          {/* Individual Message Delete Button */}
                          <button
                            onClick={() => handleDeleteMessageItem(message.id)}
                            className={`absolute top-3 right-3 p-1 rounded-md transition duration-200 cursor-pointer opacity-100 md:opacity-0 md:group-hover/msg:opacity-100 ${
                              isBot
                                ? "text-slate-300 hover:text-red-600 hover:bg-slate-100"
                                : "text-white/50 hover:text-white hover:bg-white/10"
                            }`}
                            title="Delete this message"
                          >
                            <LucideIcons.Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Formatting parse math parameters with custom parser */}
                          <div className={`prose prose-slate max-w-none text-sm md:text-[15px] leading-relaxed break-words pr-6 ${!isBot ? "[&_p]:text-white/95" : ""}`}>
                            {isBot ? parseMathAndTextBlocks(message.content) : message.content}
                          </div>
                          
                          {/* Timestamp / footer indicator */}
                          <div className={`text-[9px] mt-3 uppercase tracking-wider font-bold ${
                            isBot ? "text-slate-400" : "text-white/60"
                          }`}>
                            {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing / Loading animation indicator */}
                  {isLoading && (
                    <div className="flex gap-4 max-w-3xl mx-auto animate-pulse">
                      <div className={`w-9 h-9 rounded-xl ${colors.bg} flex items-center justify-center text-white font-bold shrink-0`}>
                        Ω
                      </div>
                      <div className="bg-white border border-slate-200 p-5 rounded-2xl rounded-tl-none shadow-2xs max-w-md">
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          <span className="text-xs text-slate-400 font-bold ml-2">Calculating pedagogical logic...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Backend Configure Error UI Block */}
                  {errorMessage && (
                    <div className="max-w-3xl mx-auto bg-red-50 border border-red-200 rounded-2xl p-5 text-red-900 shadow-sm">
                      <div className="flex items-center gap-3 text-red-600 font-bold text-sm mb-2">
                        <LucideIcons.AlertTriangle className="w-5 h-5 shrink-0" />
                        <span>System Sync Error</span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed mb-4">
                        {errorMessage}
                      </p>
                      <div className="bg-white p-4 rounded-xl border border-red-100 text-xs text-slate-500 space-y-1">
                        <div className="font-bold text-slate-700">How to authorize:</div>
                        <p>1. Ensure your AI Studio environment has a configured <strong>GEMINI_API_KEY</strong> secret.</p>
                        <p>2. Configure variables or values via the Secrets side drawer in the main AI Studio UI settings.</p>
                      </div>
                      <button 
                        onClick={() => handleSendMessage()}
                        className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition shadow-xs cursor-pointer"
                      >
                        Retry API generation call
                      </button>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Socratic Interactive Helper Options (MCQ, Next Steps) */}
                <div className="px-6 md:px-8 pt-2 pb-0 bg-transparent flex justify-center max-w-3xl mx-auto w-full">
                  <div className="w-full flex flex-wrap gap-2 justify-center items-center">
                    {currentSession.messages.length <= 1 && (
                      <div className="flex flex-col sm:flex-row gap-2 w-full justify-center">
                        <button
                          onClick={() => handleSendMessage(undefined, "I am a high school student. Ready to learn!")}
                          className="px-4 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-full hover:border-indigo-400 text-slate-700 transition shadow-2xs hover:shadow-xs cursor-pointer"
                        >
                          🏫 High School student
                        </button>
                        <button
                          onClick={() => handleSendMessage(undefined, "I am a college undergraduate looking to prepare for midterm exams.")}
                          className="px-4 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-full hover:border-indigo-400 text-slate-700 transition shadow-2xs hover:shadow-xs cursor-pointer"
                        >
                          🎓 College freshman / prep
                        </button>
                        <button
                          onClick={() => handleSendMessage(undefined, "I am a self-directed professional mastering advanced concepts.")}
                          className="px-4 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-full hover:border-indigo-400 text-slate-700 transition shadow-2xs hover:shadow-xs cursor-pointer"
                        >
                          💼 Professional self-study
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Input Bar Section */}
                <div className="p-4 md:p-6 bg-white border-t border-slate-200 shrink-0">
                  <form 
                    onSubmit={handleSendMessage} 
                    id="message-input-form"
                    className="max-w-3xl mx-auto flex items-center gap-3 bg-slate-100 p-2 rounded-2xl focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 border border-transparent focus-within:border-indigo-500/40 transition-all shadow-xs"
                  >
                    <input
                      type="text"
                      id="user-chat-input"
                      value={userDraft}
                      onChange={(e) => setUserDraft(e.target.value)}
                      placeholder={isLoading ? "Tutor is analyzing your logic..." : "Explain your reasoning or propose the next step here..."}
                      disabled={isLoading}
                      className="flex-1 bg-transparent border-none outline-none focus:outline-none focus:ring-0 px-4 text-sm text-slate-800 placeholder-slate-400 disabled:cursor-not-allowed"
                    />
                    
                    <button
                      type="submit"
                      disabled={!userDraft.trim() || isLoading}
                      className={`w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md transition-all cursor-pointer ${
                        userDraft.trim() && !isLoading
                          ? `${colors.bg} hover:shadow-lg hover:scale-105`
                          : "bg-slate-300 shadow-none cursor-not-allowed"
                      }`}
                      title="Submit Answer"
                    >
                      <LucideIcons.Send className="w-5 h-5" />
                    </button>
                  </form>
                  <p className="text-[10px] text-center text-slate-400 mt-3 uppercase tracking-wide">
                    Explain with reasoning first • Press enter to send • LaTeX formulas ($...$) supported
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Napkin AI Visual Workspace Panel */}
          {currentSession && isNapkinOpen && (
            <div className="fixed lg:relative inset-y-0 right-0 z-40 lg:inset-auto lg:h-full w-full max-w-full md:max-w-2xl lg:max-w-none lg:w-auto flex flex-col shadow-2xl lg:shadow-none bg-white lg:bg-transparent">
              {/* Optional overlay background click-to-dismiss on smaller screens */}
              <div 
                className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-30 lg:hidden"
                onClick={() => setIsNapkinOpen(false)}
              />
              <div className="relative z-40 h-full flex flex-col">
                <NapkinAICanvas 
                  session={currentSession} 
                  studentLevel={studentLevel} 
                  colors={colors} 
                  onClose={() => setIsNapkinOpen(false)}
                />
              </div>
            </div>
          )}



        </div>
      </div>

    </div>
  );
}
