// Advent of 0G - Door II (25 Dec): The Toy Factory
// Noel, my own agent: a multi-turn chat app that keeps the whole
// conversation and logs every turn to data/log.jsonl.
// New feature for Door II: the Toybench wish list. Any message that says
// "add to my wish list: <thing>" is collected into data/wish-list.json,
// and Noel is asked to quote the list back before the chat ends.
import { appendFile, mkdir, writeFile } from "node:fs/promises";

type Role = "system" | "user" | "assistant";
interface Message { role: Role; content: string }

const AGENT_NAME = "Noel";
const MODEL = "0gm-2.0";
const LOG_FILE = "data/log.jsonl";
const WISH_LIST_FILE = "data/wish-list.json";

const apiKey = process.env.ZG_API_KEY;
if (!apiKey) {
  console.error("ZG_API_KEY is not set. Create a key at pc.0g.ai and export it first.");
  process.exit(1);
}

// My own system prompt for Door II: Noel the toy-maker.
const messages: Message[] = [
  {
    role: "system",
    content:
      "You are Noel, my personal Christmas toy-maker and build companion in the Toy Factory. " +
      "You remember what I tell you across our conversation, you keep a Toybench wish list of " +
      "things I ask you to add, and you quote my own words back exactly when I ask. " +
      "Answer warmly and briefly, in at most three sentences.",
  },
];

const wishList: string[] = [];

function collectWish(text: string): void {
  const match = text.match(/add to my wish list:\s*(.+)/i);
  if (match) wishList.push(match[1].trim());
}

async function logTurn(role: Role, content: string): Promise<void> {
  await mkdir("data", { recursive: true });
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    door: 2,
    agent: AGENT_NAME,
    model: MODEL,
    role,
    content,
  });
  await appendFile(LOG_FILE, line + "\n", "utf8");
}

async function say(text: string): Promise<string> {
  collectWish(text);
  messages.push({ role: "user", content: text });
  await logTurn("user", text);
  console.log("Me: " + text);
  const res = await fetch("https://router-api.0g.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + apiKey,
      "X-0G-Source-Id": "advent-of-0g",
    },
    body: JSON.stringify({ model: MODEL, messages, max_tokens: 2000 }),
  });
  if (!res.ok) {
    throw new Error("0GM-2.0 call failed: " + res.status + " " + (await res.text()));
  }
  const data: any = await res.json();
  const reply: string = data.choices?.[0]?.message?.content || data.choices?.[0]?.message?.reasoning_content || "";
  messages.push({ role: "assistant", content: reply });
  await logTurn("assistant", reply);
  console.log(AGENT_NAME + ": " + reply);
  return reply;
}

// A real conversation: six messages, all from this code, one history.
await say("Merry Christmas, Noel! It is 25 December and we are in the Toy Factory for Door II. Do you remember my Christmas wish from my letter yesterday?");
await say("Please add to my wish list: a small robot reindeer toy that I can program. What should its first trick be?");
await say("Please add to my wish list: a wooden train set for my desk. How will you remember this list tomorrow?");
await say("I build small AI tools after work and I want this agent to grow with me over the seven doors. Give me a tiny plan for today in three steps.");
await say("What have we put on my Toybench wish list so far? Please quote my exact words for each item.");
await say("Thank you, Noel. Please summarise our conversation today and my wish list in two sentences, so tomorrow you can remind me.");

await writeFile(WISH_LIST_FILE, JSON.stringify({ agent: AGENT_NAME, door: 2, wishList }, null, 2) + "\n", "utf8");
console.log("Toybench wish list saved to " + WISH_LIST_FILE + ": " + JSON.stringify(wishList));
console.log("Every turn was appended to " + LOG_FILE + ".");
