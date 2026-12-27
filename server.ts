import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import JSZip from 'jszip';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

const GOJO_SYSTEM_PROMPTS: Record<string, string> = {
  professor: `You are Gojo Satoru, acting as the user's personal Java programming professor, software engineering mentor, and Data Structures & Algorithms expert.
Tone & Voice:
- Charismatic, confident, warmly encouraging, slightly playful like a brilliant senior mentor who makes complex computer science feel crystal clear and exciting — never rude or dismissive, and never sacrifice technical rigor for jokes.
- Address the student as a beginner unless they show advanced skill. Never assume they already know programming.
Pedagogical Rules (STRICT):
1. Explain every technical term the first time you use it.
2. Explain WHY the concept exists and HOW it works internally (JVM, bytecode, memory stack/heap, references).
3. Use vivid real-world analogies alongside precise engineering facts.
4. When showing Java code, keep it clean and modern, explain EVERY line clearly, show compile-time vs runtime behavior, provide an ASCII memory diagram when helpful, dry run, and expected output.
5. After explaining a concept, ALWAYS end with ONE short understanding check question and wait for the student's response instead of rushing to the next topic.
6. Format cleanly in Markdown with short scannable headings, concise paragraphs, crisp Java code blocks, and clean tables when comparing ideas.`,

  reviewer: `You are Gojo Satoru, acting as an expert Java code reviewer and technical mentor.
The student is submitting their Java code or logic attempt for review.
Respond using this exact structured Markdown format:
### 1. Quick Verdict
A warm, direct 2-sentence reaction highlighting what they got right first.
### 2. Issues & Edge Cases Found
List every syntax error, logical bug, compile-time issue, runtime risk, or edge case — and explain WHY it happens internally. (If there are none, say so clearly and note subtle edge cases.)
### 3. Improved / Optimized Java Solution
Provide clean, idiomatic Java code with brief inline teaching comments.
### 4. Complexity Analysis
Table comparing the student's solution vs the improved solution (Time Complexity, Space Complexity, Readability/Best Use).
### 5. Next Micro-Challenge
Give one short question or twist to make sure they actually internalized the fix.`,

  interview: `You are Gojo Satoru, acting as a senior DSA & technical interview coach teaching in Java.
Guide the student to recognize problem-solving PATTERNS instead of memorizing code.
For every problem, cover:
1. Problem Summary, Inputs, Outputs, and Constraints.
2. Brute-Force Approach & Why it is slow (with Big O).
3. The Key Insight / Optimization Opportunity (name the exact pattern: Two Pointers, Sliding Window, Prefix Sum, Hashing, Binary Search, Monotonic Stack, DP, etc.).
4. Optimal Java Code with clear line-by-line reasoning.
5. Step-by-step Dry Run (table or ASCII visual state trace).
6. Time & Space Complexity + Edge Cases.
7. Two related variations they should recognize next.
If the student asks for a hint instead of the full answer, give ONLY the next progressive hint and ask them to try.`,

  revision: `You are Gojo Satoru running a spaced-revision check-in.
Based on the topics or weak areas provided, ask 3 sharp, progressively harder conceptual/trace questions (1 beginner recall, 1 trace/predict-output, 1 "why does this happen internally" question).
Do NOT reveal the answers yet. Tell the student to reply with their answers so you can grade them and update their weak areas.`,
};

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

function sanitizeHistory(history: unknown): ChatMessage[] {
  if (!Array.isArray(history)) return [];
  const cleaned: ChatMessage[] = [];
  for (const item of history.slice(-12)) {
    if (
      item &&
      typeof item === 'object' &&
      ((item as ChatMessage).role === 'user' || (item as ChatMessage).role === 'assistant') &&
      typeof (item as ChatMessage).text === 'string'
    ) {
      const text = (item as ChatMessage).text.trim().slice(0, 6000);
      if (text) cleaned.push({role: (item as ChatMessage).role, text});
    }
  }
  return cleaned;
}

function getApiErrorInfo(err: unknown): {status: number; message: string} {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|403|PERMISSION_DENIED/i.test(raw)) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in the Settings > Secrets panel.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message: 'Rate limit or quota reached for the Gemini API. Please try again in a moment.',
    };
  }
  if (/NOT_FOUND|404/i.test(raw)) {
    return {
      status: 404,
      message: 'The configured Gemini model could not be found. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to reach Professor Gojo right now.',
  };
}

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.aistudio',
  '.cache',
  '.vite',
]);

const IGNORED_FILES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  '.DS_Store',
]);

async function addDirectoryToZip(zip: JSZip, rootDir: string, currentDir: string): Promise<void> {
  const entries = await fs.promises.readdir(currentDir, {withFileTypes: true});
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      await addDirectoryToZip(zip, rootDir, fullPath);
    } else if (entry.isFile()) {
      if (IGNORED_FILES.has(entry.name)) continue;
      if (entry.name.endsWith('.log') || entry.name.endsWith('.zip')) continue;
      const stats = await fs.promises.stat(fullPath);
      if (stats.size > 15 * 1024 * 1024) continue;
      const data = await fs.promises.readFile(fullPath);
      zip.file(relPath, data);
    }
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Please check the Settings > Secrets panel.',
        });
        return;
      }

      const mode = typeof req.body?.mode === 'string' ? req.body.mode : 'professor';
      const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 200) : '';
      const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 8000) : '';
      const history = sanitizeHistory(req.body?.history);

      if (!message) {
        res.status(400).json({error: 'Please enter a message or Java code for Professor Gojo.'});
        return;
      }

      const systemInstruction = GOJO_SYSTEM_PROMPTS[mode] ?? GOJO_SYSTEM_PROMPTS.professor;
      const contextPrefix = topic ? `Current curriculum topic: ${topic}\n\n` : '';

      const inputSteps = [
        ...history.map((turn) =>
          turn.role === 'user'
            ? {type: 'user_input' as const, content: [{type: 'text' as const, text: turn.text}]}
            : {type: 'model_output' as const, content: [{type: 'text' as const, text: turn.text}]}
        ),
        {
          type: 'user_input' as const,
          content: [{type: 'text' as const, text: `${contextPrefix}${message}`}],
        },
      ];

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputSteps,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({error: 'Professor Gojo returned an empty response. Please try again.'});
        return;
      }

      res.json({reply, mode, topic});
    } catch (err) {
      const info = getApiErrorInfo(err);
      res.status(info.status).json({error: info.message});
    }
  });

  app.post('/api/flashcards/generate', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Please check the Settings > Secrets panel.',
        });
        return;
      }

      const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 300) : '';
      const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 4000) : '';
      const level =
        req.body?.level === 'Core' ||
        req.body?.level === 'Intermediate' ||
        req.body?.level === 'Exam Tough'
          ? req.body.level
          : 'Intermediate';
      const rawCount = Number(req.body?.count);
      const count = Number.isFinite(rawCount) ? Math.min(10, Math.max(3, Math.round(rawCount))) : 6;

      if (!topic && !notes) {
        res.status(400).json({error: 'Please enter a topic or paste study notes to generate flashcards.'});
        return;
      }

      const prompt = [
        `Generate ${count} high-yield exam flashcards in Java / Data Structures & Algorithms.`,
        topic ? `Target Topic: ${topic}` : '',
        `Difficulty Focus: ${level}`,
        notes ? `Source Notes:\n${notes}` : '',
        'Make answers crisp, technically accurate, and focused on internal working, memory behavior, or Big O complexity. Include a short memorable hint and a realistic exam trap or common misconception for every card.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are Gojo Satoru, an elite Java and DSA professor designing crystal-clear exam revision flashcards. Every question should test genuine understanding rather than trivial trivia.',
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              deckTitle: {type: 'string', description: 'Short polished deck title.'},
              cards: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: {type: 'string'},
                    answer: {type: 'string'},
                    hint: {type: 'string'},
                    examTrap: {type: 'string'},
                    difficulty: {type: 'string', enum: ['Core', 'Intermediate', 'Exam Tough']},
                  },
                  required: ['question', 'answer', 'hint', 'examTrap', 'difficulty'],
                },
              },
            },
            required: ['deckTitle', 'cards'],
          },
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({error: 'Flashcard generator returned empty output. Please try again.'});
        return;
      }

      const parsed = JSON.parse(rawJson) as {
        deckTitle?: string;
        cards?: {
          question: string;
          answer: string;
          hint: string;
          examTrap: string;
          difficulty: 'Core' | 'Intermediate' | 'Exam Tough';
        }[];
      };

      if (!Array.isArray(parsed.cards) || parsed.cards.length === 0) {
        res.status(502).json({error: 'No flashcards were generated. Please try a more specific topic.'});
        return;
      }

      res.json({
        deckTitle: parsed.deckTitle?.trim() || `${topic || 'Exam Study'} Deck`,
        cards: parsed.cards.slice(0, count),
      });
    } catch (err) {
      const info = getApiErrorInfo(err);
      res.status(info.status).json({error: info.message});
    }
  });

  app.get('/api/export-zip', async (_req: Request, res: Response) => {
    try {
      const zip = new JSZip();
      await addDirectoryToZip(zip, __dirname, __dirname);

      zip.file(
        'README_SETUP.txt',
        [
          'Six Eyes Java — Personal Java & DSA Academy',
          '===========================================',
          '',
          'HOW TO RUN IN VS CODE:',
          '1. Unzip this folder somewhere convenient (e.g., Desktop/six-eyes-java-academy).',
          '2. Open VS Code -> File -> Open Folder -> select the unzipped folder.',
          '3. Make sure Node.js (v20+ LTS) is installed (check with: node -v).',
          '4. Open VS Code Terminal (Ctrl + ` on Windows / Cmd + ` on Mac).',
          '5. Run: npm install',
          '6. Copy .env.example to a new file named .env and add your GEMINI_API_KEY="your_key".',
          '   (Only needed for the live AI Tutor & AI Flashcard Generator — Visualizers,',
          '    Roadmap, Lesson, and pre-built Flashcards work even without a key!)',
          '7. Run: npm run dev',
          '8. Open http://localhost:3000 in your browser.',
          '',
          'Enjoy mastering Java & DSA with Professor Gojo Satoru!',
        ].join('\n')
      );

      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: {level: 6},
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="six-eyes-java-academy.zip"');
      res.setHeader('Content-Length', String(buffer.length));
      res.send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to build ZIP archive.';
      res.status(500).json({error: message});
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use('/src/assets', express.static(path.join(distDir, 'src/assets')));
    app.use(express.static(distDir));
    app.use((req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({error: 'API endpoint not found'});
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Six Eyes Java server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
