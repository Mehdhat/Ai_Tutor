export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string | Date;
}

export interface TutorSession {
  subject: string; // The course or topic name
  studentName: string;
  studentAge: string;
  topicName: string;
  level: string;
  goals: string;
  messages: Message[];
  status: "setup" | "chatting";
}

export interface IntakeData {
  studentName: string;
  studentAge: string;
  courseName: string;
  topicName: string;
  skillLevel: string;
  goals: string;
}

export interface PresetSubject {
  id: string;
  name: string;
  category: "Math" | "Science" | "Programming" | "History" | "Business" | "Art & Language";
  icon: string; // Name of Lucide icon
  description: string;
  themeColor: string; // Tailwind bg color class
  borderColor: string; // Tailwind border focus class
  textAccent: string; // Tailwind text color class
  placeholder: string;
}
