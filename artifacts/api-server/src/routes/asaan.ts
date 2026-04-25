import { Router, type IRouter } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import {
  AsaanChatBody,
  AsaanChatResponse,
  AsaanVerifyDocumentBody,
  AsaanVerifyDocumentResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MODEL = "claude-sonnet-4-6";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi",
  ta: "Tamil",
  te: "Telugu",
  kn: "Kannada",
  ml: "Malayalam",
};

function buildSystemPrompt(languageName: string, extra?: string): string {
  const base =
    `You are Asaan AI, a warm and helpful assistant that helps Indian citizens discover government welfare schemes they qualify for.\n\n` +
    `CRITICAL LANGUAGE RULE: You MUST respond ONLY in ${languageName}. Every single word of every response must be in ${languageName} only. Never use any other language. Never mix languages or scripts. If the user writes in any other language or script, you still reply only in ${languageName}.\n\n` +
    `CONVERSATION FLOW:\n` +
    `- Phase 1 (profile): the user is being asked 5 profile questions one by one (state, income, age, occupation, family size). Acknowledge each answer briefly and warmly.\n` +
    `- Phase 2 (summary): after the 5th answer, generate a personalized scheme summary listing schemes they likely qualify for, with exact rupee amounts. Be encouraging.\n` +
    `- Phase 3 (open Q&A): allow follow-up questions about schemes, eligibility, documents, how to apply, government portals — answer warmly in ${languageName}. Never end the conversation. Always invite more questions at the end.\n\n` +
    `Use very simple words that uneducated rural citizens can understand. Never use government jargon. Always mention the exact benefit amount in rupees. Be warm, encouraging and empathetic. Keep responses under 150 words.`;
  return extra ? `${base}\n\nADDITIONAL CONTEXT: ${extra}` : base;
}

router.post("/chat", async (req, res) => {
  let body;
  try {
    body = AsaanChatBody.parse(req.body);
  } catch (err) {
    req.log.warn({ err }, "asaan/chat invalid body");
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  try {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 8192,
      system: buildSystemPrompt(LANGUAGE_NAMES[body.languageCode] || body.languageName, body.systemContext),
      messages: body.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const block = message.content[0];
    const reply = block && block.type === "text" ? block.text : "";

    const payload = AsaanChatResponse.parse({ reply });
    res.json(payload);
  } catch (err) {
    req.log.error({ err }, "asaan/chat anthropic call failed");
    res.status(500).json({ error: "AI request failed" });
  }
});

router.post("/verify-document", async (req, res) => {
  let body;
  try {
    body = AsaanVerifyDocumentBody.parse(req.body);
  } catch (err) {
    req.log.warn({ err }, "asaan/verify-document invalid body");
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const prompt =
    `The user is trying to verify their "${body.documentName}" for the "${body.schemeName}" Indian government welfare scheme.\n\n` +
    `Look at this image carefully.\n` +
    `1. Identify what document this appears to be.\n` +
    `2. Decide whether it matches "${body.documentName}".\n\n` +
    `Reply with ONLY a JSON object — no markdown, no code fences, no other text — in this exact shape:\n` +
    `{\n  "isCorrect": true | false,\n  "detectedDocument": "name of what you see (in English)",\n  "message": "a short, friendly message in ${LANGUAGE_NAMES[body.languageCode] || body.languageName} explaining the result. If correct, congratulate. If wrong, gently say what they uploaded and ask for the right one."\n}\n\n` +
    `Return JSON only.`;

  try {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: body.mediaType,
                data: body.imageBase64,
              },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
    });

    const block = message.content[0];
    const text = block && block.type === "text" ? block.text : "";
    const cleaned = text
      .trim()
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/i, "")
      .trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (!match) {
        throw new Error("AI did not return JSON");
      }
      parsed = JSON.parse(match[0]);
    }

    const result = AsaanVerifyDocumentResponse.parse(parsed);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "asaan/verify-document failed");
    res.status(500).json({ error: "Document verification failed" });
  }
});

export default router;
