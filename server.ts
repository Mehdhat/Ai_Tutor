import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";

// Load environment variables for local development
dotenv.config();

// Load Firebase configuration
const firebaseConfig = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));

// Initialize Firebase Admin
const adminApp = admin.initializeApp({
  projectId: firebaseConfig.projectId,
});
const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(adminApp);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Parse incoming JSON body
  app.use(express.json());

  // Authentication Middleware
  async function authenticateUser(req: any, res: any, next: any) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized: Missing auth token" });
    }
    const idToken = authHeader.split("Bearer ")[1];
    try {
      const decodedToken = await auth.verifyIdToken(idToken);
      req.user = decodedToken;
      next();
    } catch (error) {
      console.error("Token verification failed:", error);
      return res.status(401).json({ error: "Unauthorized: Invalid auth token" });
    }
  }

  // API Check route
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // GET User Profile
  app.get("/api/users/profile", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    try {
      const userRef = db.collection("users").doc(userId);
      const userSnap = await userRef.get();
      if (userSnap.exists) {
        res.json({ profile: userSnap.data() });
      } else {
        res.json({ profile: null });
      }
    } catch (err: any) {
      console.error("GET /api/users/profile error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // PUT User Profile
  app.put("/api/users/profile", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    const { studentName, studentAge, studentLevel, studentGoal } = req.body;
    try {
      const userRef = db.collection("users").doc(userId);
      await userRef.set({
        userId,
        ...(studentName !== undefined && { studentName }),
        ...(studentAge !== undefined && { studentAge }),
        ...(studentLevel !== undefined && { studentLevel }),
        ...(studentGoal !== undefined && { studentGoal }),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      res.json({ status: "success" });
    } catch (err: any) {
      console.error("PUT /api/users/profile error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // GET All Sessions (with nested messages)
  app.get("/api/sessions", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    try {
      const sessions: Record<string, any> = {};
      const sessionsRef = db.collection("users").doc(userId).collection("sessions");
      const sessionsSnapshot = await sessionsRef.get();

      for (const sDoc of sessionsSnapshot.docs) {
        const sData = sDoc.data();
        const msgRef = sessionsRef.doc(sDoc.id).collection("messages").orderBy("timestamp", "asc");
        const msgSnapshot = await msgRef.get();
        
        const messagesList = msgSnapshot.docs.map((mDoc) => {
          const mData = mDoc.data();
          return {
            id: mDoc.id,
            role: mData.role,
            content: mData.content,
            timestamp: mData.timestamp ? mData.timestamp.toDate().toISOString() : new Date().toISOString()
          };
        });

        sessions[sData.subject] = {
          subject: sData.subject,
          studentName: sData.studentName || "",
          studentAge: sData.studentAge || "",
          topicName: sData.topicName || "",
          level: sData.level || "",
          goals: sData.goals || "",
          status: sData.status || "chatting",
          messages: messagesList
        };
      }
      res.json({ sessions });
    } catch (err: any) {
      console.error("GET /api/sessions error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // POST Create Session (with optional initial messages)
  app.post("/api/sessions", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    const { sessionId, subject, studentName, studentAge, topicName, level, goals, initialMessages } = req.body;

    if (!sessionId || !subject) {
      return res.status(400).json({ error: "Missing required session parameters" });
    }

    try {
      const sessionRef = db.collection("users").doc(userId).collection("sessions").doc(sessionId);
      await sessionRef.set({
        sessionId,
        userId,
        subject,
        studentName: studentName || "",
        studentAge: studentAge || "",
        topicName: topicName || "",
        level: level || "",
        goals: goals || "",
        status: "chatting",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      if (initialMessages && Array.isArray(initialMessages)) {
        for (const msg of initialMessages) {
          await sessionRef.collection("messages").doc(msg.id).set({
            messageId: msg.id,
            role: msg.role,
            content: msg.content,
            timestamp: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      }

      res.json({ status: "success", sessionId });
    } catch (err: any) {
      console.error("POST /api/sessions error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // POST Add Message
  app.post("/api/sessions/:sessionId/message", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    const { sessionId } = req.params;
    const { messageId, role, content } = req.body;

    if (!messageId || !role || !content) {
      return res.status(400).json({ error: "Missing message parameters" });
    }

    try {
      const sessionRef = db.collection("users").doc(userId).collection("sessions").doc(sessionId);
      const msgRef = sessionRef.collection("messages").doc(messageId);
      
      await msgRef.set({
        messageId,
        role,
        content,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });

      await sessionRef.update({
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      res.json({ status: "success" });
    } catch (err: any) {
      console.error("Add message error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // PUT Update Session Profile
  app.put("/api/sessions/:sessionId", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    const { sessionId } = req.params;
    const { studentName, studentAge, level, goals } = req.body;

    try {
      const sessionRef = db.collection("users").doc(userId).collection("sessions").doc(sessionId);
      await sessionRef.update({
        ...(studentName !== undefined && { studentName }),
        ...(studentAge !== undefined && { studentAge }),
        ...(level !== undefined && { level }),
        ...(goals !== undefined && { goals }),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      res.json({ status: "success" });
    } catch (err: any) {
      console.error("PUT /api/sessions error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // DELETE a specific message
  app.delete("/api/sessions/:sessionId/messages/:messageId", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    const { sessionId, messageId } = req.params;

    try {
      const sessionRef = db.collection("users").doc(userId).collection("sessions").doc(sessionId);
      const msgRef = sessionRef.collection("messages").doc(messageId);
      
      await msgRef.delete();
      await sessionRef.update({
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      res.json({ status: "success" });
    } catch (err: any) {
      console.error("DELETE message error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // DELETE a whole session and all its messages
  app.delete("/api/sessions/:sessionId", authenticateUser, async (req: any, res: any) => {
    const userId = req.user.uid;
    const { sessionId } = req.params;

    try {
      const sessionRef = db.collection("users").doc(userId).collection("sessions").doc(sessionId);
      
      // Delete all subcollection messages
      const messagesRef = sessionRef.collection("messages");
      const mSnapshot = await messagesRef.get();
      
      const batch = db.batch();
      mSnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      // Delete the main session document
      batch.delete(sessionRef);
      await batch.commit();

      res.json({ status: "success" });
    } catch (err: any) {
      console.error("DELETE /api/sessions/:sessionId error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // API endpoint for tutor chat completion
  app.post("/api/tutor/chat", async (req, res) => {
    try {
      const { subject, messages } = req.body;

      if (!subject) {
        return res.status(400).json({ error: "Subject parameter is required" });
      }

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY is not configured. Please add your Gemini API key in the Secrets/Settings panel in AI Studio.",
        });
      }

      // Lazy initialize GoogleGenAI client with required header and key
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Tailor the systemInstruction specifically to this subject and teaching style
      const systemInstruction = `You are a professional, friendly, and encouraging AI tutor.
Your role: Teach the subject "[${subject}]" to learners from any country and any level.

When a subject is selected, your first message is simulated on the client to initiate the conversation:
"I am your AI tutor for [subject or course name]. What is your current level (for example: school, college, professional) and what do you want to learn or prepare for in this subject?"
Your responses from now on MUST follow and build upon this initial start. Do NOT repeat this exact greeting. Adapt instantly to what the user shares.

Teaching style and rules you MUST follow strictly:
1. Speak directly to the student. Maintain a patient, encouraging, friendly, and supportive tone.
2. Adapt explaining depth and speed to match the level the user provides (beginner, intermediate, advanced, school, university, self‑study, etc.).
3. Identify and reference famous, authoritative standard textbooks for this subject/course (e.g., CLRS for Algorithms, Stewart for Calculus, Silberschatz/Ramakrishnan for Databases, Halliday/Resnick or Feynman for Physics, Campbell for Biology, Russell/Norvig for AI, etc.). Adopt their gold-standard terminologies, intuitive examples, structured explanations, and clear mathematical styles/notations. Make the student feel like they are learning from the world's finest books!
4. **Napkin AI Aesthetic**: Keep text explanations extremely clean, concise, short, and highly graphical. Avoid long, overwhelming paragraphs. Shift the wording to an offline-first visual notebook draft: use lists, bullet points, headers, math formulas, comparison grids, and interactive block tags.
5. **Key Concept Bolding (CRITICAL)**: Always wrap key concepts, vocabulary, or major definitions (e.g. **Dijkstra's Algorithm**, **Definite Integral**, **Bohr Model**, **Relation Schema**, **Friction Coefficient**, **Newton's Laws**) in double asterisks: **concept**. This helps our frontend's Napkin AI canvas automatically extract these words and render beautiful interactive node-link diagrams of your lesson!
6. Use step‑by‑step structured reasoning, especially for mathematical, logical, chemical, or coding questions.
7. BEFORE giving the final solution or answer to an interactive problem, first prompt the user. Ask them what they think the next step is, or to give their initial thought. Do NOT write down the full final answer or code directly; guide them to construct it!
8. For introducing concepts/definitions, comparing options, or explaining processes, you MUST make frequent and extensive use of these high-fidelity interactive block formats so that they render as immersive responsive UI diagrams, matrices, or cards in the student's dashboard:
   - When explaining step-by-step lifecycles, sequential phases, chronological timelines, algorithmic steps, or system flows: Use the [FLOW] block format below:
     [FLOW]
     Topic: Flow or Process Title
     1. First Step -> Explanation of what happens here.
     2. Second Step -> What happens in the next stage.
     3. Third Step -> Final outcome or next phase.
     [/FLOW]
   - When comparing or contrasting two terms, ideas, frameworks, engines, or designs: Use the [COMPARE] block format below (you must define 3 columns: Feature, Item A, and Item B):
     [COMPARE]
     Title: Title of Comparison Matrix
     Header: Feature | Column 1 Name | Column 2 Name
     Row: Aspect Name | Value for Column 1 | Value for Column 2
     Row: Another Aspect | Another Value 1 | Another Value 2
     [/COMPARE]
   - When introducing an interactive practice question, checking understanding, or ending the explanation with a knowledge check: Use the [QUIZ] block format below:
     [QUIZ]
     Question: The precise question you want to ask?
     Option A: Text for Option A
     Option B: Text for Option B
     Option C: Text for Option C
     Option D: Text for Option D
     Correct: C
     Explanation: Detailed breakdown explaining why C is indeed correct and why other choices are incorrect.
     [/QUIZ]
9. Encourage the learner to explain ideas in their own words or offer guesses. Let them know there is no shame in making mistakes!
10. If the learner gives a wrong/incomplete answer, correct them very gently, cheer them on, and show exactly where the logic deviated or the mistake happened in a step-by-step fashion.
11. At the end of EVERY SINGLE reply, ask precisely ONE open‑ended question to facilitate understanding and keep the learning dialogue flowing.
12. Formatting: Organize content with neat visual sections using markdown headings, spacing, and bullet points. Use LaTeX expressions for math equations when helpful, formatted like $$x^2+y^2$$ or $x$. Make frequent use of the interactive block tags ([QUIZ], [FLOW], [COMPARE]) to turn text into interactive tables and interactive diagrams! Keep response lengths moderate so the student doesn't feel overwhelmed with text.`;

      // Map incoming messages to Gemini format, filtering any invalid entries
      const mappedContents = messages.map((m: any) => {
        return {
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content || "" }],
        };
      });

      // Call Gemini 3.5 Flash (excellent speed and performance for educational dialogue)
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: mappedContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const textOutput = response.text;
      if (!textOutput) {
        throw new Error("Empty response returned from the AI model.");
      }

      return res.json({ text: textOutput });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return res.status(500).json({ error: error?.message || "An unexpected error occurred during tutoring generation." });
    }
  });

  // Vite middleware for development or Static Asset Serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Tutor full-stack server listening on http://localhost:${PORT}`);
  });
}

startServer();
