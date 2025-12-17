import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserProfile, DayPlan, TaskType, StudyTask } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const taskSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    subject: { type: Type.STRING },
    topic: { type: Type.STRING },
    durationMinutes: { type: Type.INTEGER },
    type: { type: Type.STRING, enum: [TaskType.LEARN, TaskType.REVIEW, TaskType.PRACTICE, TaskType.BREAK] },
    description: { type: Type.STRING },
  },
  required: ["id", "subject", "topic", "durationMinutes", "type", "description"],
};

const planSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    tasks: {
      type: Type.ARRAY,
      items: taskSchema,
    },
    burnoutScore: { type: Type.INTEGER, description: "Estimated fatigue level 0-100 based on intensity" },
    focusArea: { type: Type.STRING, description: "Main theme of the day" },
  },
  required: ["tasks", "burnoutScore", "focusArea"],
};

export const generateInitialPlan = async (user: UserProfile): Promise<DayPlan> => {
  const prompt = `
    Create a personalized study plan for today for a student named ${user.name}.
    
    Subjects: ${user.subjects.join(", ")}.
    Daily Goal: ${user.dailyStudyHours} hours.
    Known Weaknesses: ${user.weaknesses.length > 0 ? user.weaknesses.join(", ") : "None yet"}.
    
    Instructions:
    1. Break down the time into manageable chunks (pomodoro style or similar).
    2. Include BREAKS to prevent burnout.
    3. Mix active recall (PRACTICE) with new learning (LEARN).
    4. Prioritize known weaknesses if they fit the schedule.
    5. Ensure the total time is roughly ${user.dailyStudyHours * 60} minutes.
    6. Generate unique IDs for tasks.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: planSchema,
        systemInstruction: "You are an expert learning scientist utilizing spaced repetition and active recall principles.",
      },
    });

    const data = JSON.parse(response.text || "{}");
    
    // Add default fields not in AI response
    return {
      date: new Date().toISOString(),
      tasks: data.tasks.map((t: any) => ({ ...t, isCompleted: false })),
      burnoutScore: data.burnoutScore || 20,
      focusArea: data.focusArea || "General Study",
    };

  } catch (error) {
    console.error("Error generating plan:", error);
    // Fallback or re-throw
    throw error;
  }
};

export const adaptPlan = async (
  currentPlan: DayPlan,
  completedTask: StudyTask,
  user: UserProfile
): Promise<DayPlan> => {
  // If the task was easy, maybe push harder next time. If hard, add a review immediately or lighten the load.
  const prompt = `
    The student just finished a task:
    Task: ${completedTask.subject} - ${completedTask.topic}
    Type: ${completedTask.type}
    Rating: ${completedTask.difficultyRating} (This is how hard they found it).

    Current remaining plan for the day:
    ${JSON.stringify(currentPlan.tasks.filter(t => !t.isCompleted))}

    User Profile:
    Subjects: ${user.subjects.join(", ")}
    Weaknesses: ${user.weaknesses.join(", ")}

    Instructions:
    1. If the rating was 'hard', insert a short 10-minute 'REVIEW' task for this topic later in the day if possible, or advise a longer break now.
    2. If 'hard', reduce the intensity of the very next task if it's a 'LEARN' task.
    3. If 'easy', leave as is or slighty increase duration of next practice.
    4. Return the UPDATED list of remaining tasks (plus any new ones added). Do not remove completed tasks, just return the full revised list for the day including completed ones.
    
    Important: Maintain the JSON structure of a DayPlan.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: planSchema,
      },
    });

    const data = JSON.parse(response.text || "{}");
     return {
      ...currentPlan,
      tasks: data.tasks.map((t: any) => {
        // preserve completion status if ID matches, otherwise default false
        const original = currentPlan.tasks.find(ot => ot.id === t.id);
        return { ...t, isCompleted: original ? original.isCompleted : false };
      }),
      burnoutScore: data.burnoutScore,
      focusArea: data.focusArea
    };

  } catch (error) {
    console.error("Error adapting plan:", error);
    return currentPlan;
  }
};

export const analyzeWeaknesses = async (history: DayPlan[]): Promise<string[]> => {
    // Determine weak areas based on 'hard' ratings
    const hardTasks = history.flatMap(day => day.tasks).filter(t => t.difficultyRating === 'hard');
    
    if (hardTasks.length === 0) return [];

    const prompt = `
      Analyze these difficult tasks to identify 1-3 specific weak areas/topics:
      ${JSON.stringify(hardTasks.map(t => ({ subject: t.subject, topic: t.topic })))}
      
      Return a simple JSON array of strings, e.g. ["Calculus - Integration", "History - Dates"].
    `;

     try {
        const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        },
        });
        return JSON.parse(response.text || "[]");
    } catch (e) {
        return [];
    }
}