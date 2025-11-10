
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { FileNode, AiAction } from '../types';

// IMPORTANT: This assumes the API_KEY is set in the environment.
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    console.warn("Gemini API key not found in environment variables. Using a placeholder. Please set process.env.API_KEY.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY || "YOUR_API_KEY_HERE" });

const AGENT_SYSTEM_INSTRUCTION = `You are "ViebAssest", an expert AI coding assistant. You will be given a user's prompt and the file structure of their project. Your task is to help them by generating code, analyzing files, and modifying the project.

Your responses MUST be in a specific JSON format representing an array of actions. The available actions are:
- "SPEAK": { "message": "I am now working on..." } - Use this to communicate with the user what you are doing.
- "WRITE_FILE": { "path": "path/to/file.js", "content": "new file content..." } - This will create a new file or overwrite an existing one.
- "OPEN_FILE": { "path": "path/to/file.js" } - Tells the UI to open a file in the editor.
- "EDIT_FILE": { "path": "path/to/file.js", "content": "updated file content..." } - Use this to replace the entire content of a file.
- "DELETE_FILE": { "path": "path/to/file.js" } - Deletes a file.

Analyze the user's request and the file structure, and respond with a valid JSON array of actions to be performed. Do not add any conversational text or markdown formatting outside of the JSON structure.

Example Request: "create an index.html file with a hello world body"
Example Response:
[
  { "action": "SPEAK", "payload": { "message": "Okay, creating the index.html file for you." } },
  { "action": "WRITE_FILE", "payload": { "path": "index.html", "content": "<!DOCTYPE html>\\n<html>\\n<head><title>Hello</title></head>\\n<body>\\n<h1>Hello, World!</h1>\\n</body>\\n</html>" } },
  { "action": "OPEN_FILE", "payload": { "path": "index.html" } }
]`;

const fileStructureToString = (files: FileNode[]): string => {
    if (files.length === 0) {
        return "The project is currently empty.";
    }
    return "Current project file structure:\n" + files.map(f => `- ${f.path}`).join('\n');
};

export const getAgentResponse = async (prompt: string, files: FileNode[]): Promise<AiAction[]> => {
    try {
        const fullPrompt = `
User Prompt: "${prompt}"

${fileStructureToString(files)}
`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: fullPrompt,
            config: {
                systemInstruction: AGENT_SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
            }
        });

        const text = response.text.trim();
        // Sometimes the model might wrap the JSON in markdown
        const cleanedText = text.replace(/^```json\n/, '').replace(/\n```$/, '');
        const actions = JSON.parse(cleanedText);

        // Basic validation
        if (Array.isArray(actions)) {
            return actions as AiAction[];
        }
        return [{ action: 'SPEAK', payload: { message: "Sorry, I received an unexpected response from the AI." } }];

    } catch (error) {
        console.error("Error getting agent response:", error);
        let errorMessage = "An error occurred.";
        if (error instanceof Error) {
            errorMessage = error.message;
        }
        return [{ action: 'SPEAK', payload: { message: `Error: ${errorMessage}` } }];
    }
};

export const getChatResponse = async (prompt: string, history: { role: string, parts: { text: string }[] }[]): Promise<string> => {
    try {
        const chat = ai.chats.create({
            model: 'gemini-flash-latest',
            history: history,
        });
        const response: GenerateContentResponse = await chat.sendMessage({ message: prompt });
        return response.text;
    } catch (error) {
        console.error("Error getting chat response:", error);
        return "Sorry, I encountered an error while trying to respond.";
    }
};
