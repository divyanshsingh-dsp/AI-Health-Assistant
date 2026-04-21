import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = 3000;
const API_KEY = "AIzaSyAVrjYZxXFbG-y6YNp-NJvBf_pLrMQuMhk";

app.post("/chat", async (req, res) => {
    const { message, history } = req.body;

    let prompt = "";

    if (!message.startsWith("User answers")) {
        // STEP 1: Generate questions
        prompt = `
You are an AI medical assistant.

User symptoms: ${message}

Generate follow-up questions in STRICT JSON format:
[
 { "question": "Temperature (°F)", "type": "number" },
 { "question": "Duration (days)", "type": "number" },
 { "question": "Patient Type (Adult/Child)", "type": "text" },
 { "question": "Other Symptoms", "type": "text" },
 { "question": "Medicine Taken", "type": "text" }
]

ONLY return JSON.
`;
    } else {
        // STEP 2: Final analysis
        prompt = `
You are an advanced AI doctor.

${message}

Give:
- Severity (Minor/Moderate/Severe)
- Risk Score (0-100)
- Reasoning
- Advice
- When to visit hospital

Keep it clean.
`;
    }

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=AIzaSyAVrjYZxXFbG-y6YNp-NJvBf_pLrMQuMhk`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            }
        );

        const data = await response.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

        res.json({ reply });

    } catch (err) {
        res.json({ reply: "Server error" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Running at http://localhost:${PORT}`);
});