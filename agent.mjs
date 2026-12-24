import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";

const AGENT_NAME = "Noel";
const LETTER = [
  "Dear Noel, I am Aminhardi72.",
  "My Christmas wish is to keep learning and building with AI agents that truly remember me, and to turn small daily experiments into useful things for other people.",
  "Three things about me:",
  "1. I am joining the Advent of 0G calendar on GitHub as Aminhardi72 and love trying new AI tools from code.",
  "2. I live in Indonesia (WIB, Asia/Jakarta), so my December nights are warm, not snowy.",
  "3. I enjoy building and sharing my work publicly so others can learn from it too.",
  "Please reply warmly, remember these facts, and tell me one small first step I can take in January to make this wish real."
].join("\n");

const apiKey = process.env.ZG_API_KEY;
if (!apiKey) throw new Error("ZG_API_KEY is not set");

const messages = [
  { role: "system", content: "You are Noel, a friendly AI agent with long-term memory. Reply warmly and concisely." },
  { role: "user", content: LETTER }
];

const res = await fetch("https://router-api.0g.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": "Bearer " + apiKey,
    "Content-Type": "application/json",
    "X-0G-Source-Id": "advent-of-0g"
  },
  body: JSON.stringify({ model: "0gm-2.0", messages: messages, max_tokens: 2000, temperature: 0.7 })
});

const text = await res.text();
if (!res.ok) throw new Error("0G Router HTTP " + res.status + ": " + text);
const data = JSON.parse(text);
const msg = data.choices[0].message;
const reply = msg.content || msg.reasoning_content || "";
if (!reply) throw new Error("Empty reply from model, finish_reason=" + data.choices[0].finish_reason);

mkdirSync("data", { recursive: true });
const ts = new Date().toISOString();
writeFileSync("data/log.jsonl", JSON.stringify({ ts: ts, role: "user", content: LETTER }) + "\n");
appendFileSync("data/log.jsonl", JSON.stringify({ ts: ts, role: "assistant", content: reply }) + "\n");

console.log("Letter sent to " + AGENT_NAME + ":\n" + LETTER);
console.log("\nReply from " + AGENT_NAME + ":\n" + reply);
console.log("\nFinish reason: " + data.choices[0].finish_reason);
console.log("Usage: " + JSON.stringify(data.usage || null));
