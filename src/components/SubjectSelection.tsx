import React, { useState } from "react";
import { IntakeData } from "../types";
import * as LucideIcons from "lucide-react";

interface SubjectSelectionProps {
  onSubmit: (data: IntakeData) => void;
  initialName?: string;
  initialAge?: string;
}

export default function SubjectSelection({ onSubmit, initialName = "", initialAge = "" }: SubjectSelectionProps) {
  const [formData, setFormData] = useState<IntakeData>({
    studentName: initialName,
    studentAge: initialAge,
    courseName: "",
    topicName: "",
    skillLevel: "College Undergraduate",
    goals: "",
  });

  // Keep state synchronized with the profile details loaded from Firebase
  React.useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      studentName: prev.studentName || initialName,
      studentAge: prev.studentAge || initialAge,
    }));
  }, [initialName, initialAge]);

  const [errors, setErrors] = useState<Partial<Record<keyof IntakeData, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof IntakeData, string>> = {};
    if (!formData.studentName.trim()) newErrors.studentName = "Please enter your name";
    if (!formData.studentAge.trim()) newErrors.studentAge = "Please enter your age";
    if (!formData.courseName.trim()) newErrors.courseName = "Please enter a course name";
    if (!formData.topicName.trim()) newErrors.topicName = "Please enter a topic name";
    if (!formData.skillLevel.trim()) newErrors.skillLevel = "Please select a skill level";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (key: keyof IntakeData, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  return (
    <div id="subject-selection-container" className="max-w-2xl mx-auto px-4 py-8 md:py-16">
      {/* Sleek Theme Header */}
      <div className="text-center mb-10 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-50/70 text-indigo-700 rounded-full text-xs font-semibold tracking-wide border border-indigo-100 mb-4 shadow-2xs">
          <LucideIcons.Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
          Interactive 1-on-1 Socratic Learning
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
          Configure Your Learning Course
        </h1>
        <p className="text-sm md:text-base text-slate-500 max-w-lg mx-auto leading-relaxed">
          Tell AI Dost about yourself, your course, and your learning goals. We will customize every step to fit your personal academic pace and style.
        </p>
      </div>

      {/* Interactive Form Card */}
      <div className="bg-white border border-slate-200 shadow-lg rounded-2xl overflow-hidden p-6 md:p-8 animate-slide-up">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="border-b border-slate-100 pb-4 mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <LucideIcons.User className="w-4 h-4" />
              1. Personal Details
            </h3>
            <p className="text-slate-400 text-[11px] mt-0.5">Used to personalize address and adjust explanation density.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Student Name */}
            <div className="sm:col-span-2">
              <label htmlFor="studentName" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="studentName"
                value={formData.studentName}
                onChange={(e) => handleInputChange("studentName", e.target.value)}
                placeholder="e.g. Alex Morgan"
                className={`w-full px-3.5 py-2.5 bg-slate-50 text-slate-800 text-sm border ${
                  errors.studentName ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                } rounded-xl focus:bg-white focus:outline-none focus:ring-4 transition-all`}
              />
              {errors.studentName && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1 mt-1">
                  <LucideIcons.AlertCircle className="w-3 h-3" /> {errors.studentName}
                </p>
              )}
            </div>

            {/* Age */}
            <div>
              <label htmlFor="studentAge" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Age / Grade <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="studentAge"
                value={formData.studentAge}
                onChange={(e) => handleInputChange("studentAge", e.target.value)}
                placeholder="e.g. 19 or Grade 12"
                className={`w-full px-3.5 py-2.5 bg-slate-50 text-slate-800 text-sm border ${
                  errors.studentAge ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                } rounded-xl focus:bg-white focus:outline-none focus:ring-4 transition-all`}
              />
              {errors.studentAge && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1 mt-1">
                  <LucideIcons.AlertCircle className="w-3 h-3" /> {errors.studentAge}
                </p>
              )}
            </div>
          </div>

          <div className="border-b border-slate-100 pb-4 mb-2 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <LucideIcons.BookOpen className="w-4 h-4" />
              2. Curriculum Course & Topic
            </h3>
            <p className="text-slate-400 text-[11px] mt-0.5">Define your subject, topic target, and level focus.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Course Name */}
            <div>
              <label htmlFor="courseName" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Course / Subject <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="courseName"
                value={formData.courseName}
                onChange={(e) => handleInputChange("courseName", e.target.value)}
                placeholder="e.g. Applied Calculus I, chemistry"
                className={`w-full px-3.5 py-2.5 bg-slate-50 text-slate-800 text-sm border ${
                  errors.courseName ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                } rounded-xl focus:bg-white focus:outline-none focus:ring-4 transition-all`}
              />
              {errors.courseName && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                  <LucideIcons.AlertCircle className="w-3 h-3" /> {errors.courseName}
                </p>
              )}
            </div>

            {/* Topic Name */}
            <div>
              <label htmlFor="topicName" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Specific Topic Focus <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="topicName"
                value={formData.topicName}
                onChange={(e) => handleInputChange("topicName", e.target.value)}
                placeholder="e.g. Power Rule, SN1 reactions"
                className={`w-full px-3.5 py-2.5 bg-slate-50 text-slate-800 text-sm border ${
                  errors.topicName ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                } rounded-xl focus:bg-white focus:outline-none focus:ring-4 transition-all`}
              />
              {errors.topicName && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                  <LucideIcons.AlertCircle className="w-3 h-3" /> {errors.topicName}
                </p>
              )}
            </div>
          </div>

          <div>
            {/* Skill Level Selection */}
            <label htmlFor="skillLevel" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Academic level / Skill Tier <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                id="skillLevel"
                value={formData.skillLevel}
                onChange={(e) => handleInputChange("skillLevel", e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 text-slate-800 text-sm border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
              >
                <option value="Middle School Student">Middle School Student (Age 11-14)</option>
                <option value="High School / College Prep">High School / AP Prep (Age 14-18)</option>
                <option value="College Undergraduate">College / University Undergraduate</option>
                <option value="Professional / Graduate Tier">Professional / Graduate Level</option>
                <option value="Self-Directed Beginner">Self-Directed Beginner Learner</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                <LucideIcons.ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div>
            {/* Goals */}
            <label htmlFor="goals" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Specific Learn Targets or Objectives <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              id="goals"
              rows={2}
              value={formData.goals}
              onChange={(e) => handleInputChange("goals", e.target.value)}
              placeholder="e.g. Master the steps before my midterm exam next week, write real code examples, prepare for competition..."
              className="w-full px-3.5 py-2.5 bg-slate-50 text-slate-800 text-sm border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder-slate-400 resize-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-100 hover:shadow-lg active:scale-[0.99]"
            >
              <span>Initialize Interactive Session</span>
              <LucideIcons.ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </form>
      </div>

      {/* Decorative reassurance text under the form */}
      <p className="text-center text-[11px] text-slate-400 mt-6 uppercase tracking-wider">
        ⚡ Socratic Step-by-Step interactive feedback • LaTeX & Symbols Rendered beautifully
      </p>
    </div>
  );
}
