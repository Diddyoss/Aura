/**
 * One-off content-bank generator for /discover.
 *
 * Run locally (NOT at build time): `npm run generate-facts`
 * Requires OPENROUTER_API_KEY in .env.local. Computes every number with the
 * lib engines (the model only writes prose), then overwrites
 * lib/data/facts.json. The repo ships with a hand-written seed subset so the
 * app works without ever running this.
 */
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { lifePath, universalDay } from "../lib/numerology";

type Kind = "person" | "event";
interface Seed {
  name: string;
  date: string; // birth date for people, event date for events
  category: "leaders" | "sports" | "history" | "culture";
  kind: Kind;
  hint?: string;
}

// Curated subjects with verified dates — extend freely and re-run.
const SEEDS: Seed[] = [
  { name: "Barack Obama", date: "1961-08-04", category: "leaders", kind: "person" },
  { name: "Winston Churchill", date: "1874-11-30", category: "leaders", kind: "person" },
  { name: "Nelson Mandela", date: "1918-07-18", category: "leaders", kind: "person" },
  { name: "Queen Elizabeth II", date: "1926-04-21", category: "leaders", kind: "person" },
  { name: "Angela Merkel", date: "1954-07-17", category: "leaders", kind: "person" },
  { name: "Mahatma Gandhi", date: "1869-10-02", category: "leaders", kind: "person" },
  { name: "Abraham Lincoln", date: "1809-02-12", category: "leaders", kind: "person" },
  { name: "Napoleon Bonaparte", date: "1769-08-15", category: "leaders", kind: "person" },
  { name: "Martin Luther King Jr.", date: "1929-01-15", category: "leaders", kind: "person" },
  { name: "Jacinda Ardern", date: "1980-07-26", category: "leaders", kind: "person" },
  { name: "John F. Kennedy", date: "1917-05-29", category: "leaders", kind: "person" },
  { name: "Margaret Thatcher", date: "1925-10-13", category: "leaders", kind: "person" },
  { name: "Volodymyr Zelenskyy", date: "1978-01-25", category: "leaders", kind: "person" },
  { name: "Michael Jordan", date: "1963-02-17", category: "sports", kind: "person" },
  { name: "Serena Williams", date: "1981-09-26", category: "sports", kind: "person" },
  { name: "Muhammad Ali", date: "1942-01-17", category: "sports", kind: "person" },
  { name: "Lionel Messi", date: "1987-06-24", category: "sports", kind: "person" },
  { name: "Cristiano Ronaldo", date: "1985-02-05", category: "sports", kind: "person" },
  { name: "Usain Bolt", date: "1986-08-21", category: "sports", kind: "person" },
  { name: "Simone Biles", date: "1997-03-14", category: "sports", kind: "person" },
  { name: "Pelé", date: "1940-10-23", category: "sports", kind: "person" },
  { name: "Roger Federer", date: "1981-08-08", category: "sports", kind: "person" },
  { name: "Tiger Woods", date: "1975-12-30", category: "sports", kind: "person" },
  { name: "LeBron James", date: "1984-12-30", category: "sports", kind: "person" },
  { name: "Katie Ledecky", date: "1997-03-17", category: "sports", kind: "person" },
  { name: "The Moon Landing", date: "1969-07-20", category: "history", kind: "event" },
  { name: "Fall of the Berlin Wall", date: "1989-11-09", category: "history", kind: "event" },
  { name: "India's Independence", date: "1947-08-15", category: "history", kind: "event" },
  { name: "Apollo 13 launch", date: "1970-04-11", category: "history", kind: "event" },
  { name: "D-Day landings", date: "1944-06-06", category: "history", kind: "event" },
  { name: "Wright brothers' first flight", date: "1903-12-17", category: "history", kind: "event" },
  { name: "The 'Miracle on Ice'", date: "1980-02-22", category: "history", kind: "event" },
  { name: "Nelson Mandela's release", date: "1990-02-11", category: "history", kind: "event" },
  { name: "First human in space (Gagarin)", date: "1961-04-12", category: "history", kind: "event" },
  { name: "Signing of the US Declaration of Independence", date: "1776-07-04", category: "history", kind: "event" },
  { name: "Women's suffrage in New Zealand", date: "1893-09-19", category: "history", kind: "event" },
  { name: "The first Olympic Games of the modern era", date: "1896-04-06", category: "history", kind: "event" },
  { name: "CERN's World Wide Web goes public", date: "1993-04-30", category: "history", kind: "event" },
  { name: "Hong Kong handover", date: "1997-07-01", category: "history", kind: "event" },
  { name: "Beyoncé", date: "1981-09-04", category: "culture", kind: "person" },
  { name: "Leonardo da Vinci", date: "1452-04-15", category: "culture", kind: "person" },
  { name: "Frida Kahlo", date: "1907-07-06", category: "culture", kind: "person" },
  { name: "David Bowie", date: "1947-01-08", category: "culture", kind: "person" },
  { name: "Marie Curie", date: "1867-11-07", category: "culture", kind: "person" },
  { name: "Albert Einstein", date: "1879-03-14", category: "culture", kind: "person" },
  { name: "Wolfgang Amadeus Mozart", date: "1756-01-27", category: "culture", kind: "person" },
  { name: "Maya Angelou", date: "1928-04-04", category: "culture", kind: "person" },
  { name: "Alfred Hitchcock", date: "1899-08-13", category: "culture", kind: "person" },
  { name: "Ada Lovelace", date: "1815-12-10", category: "culture", kind: "person" },
  { name: "Hayao Miyazaki", date: "1941-01-05", category: "culture", kind: "person" },
  { name: "Taylor Swift", date: "1989-12-13", category: "culture", kind: "person" },
  { name: "Steven Spielberg", date: "1946-12-18", category: "culture", kind: "person" },
  { name: "Vincent van Gogh", date: "1853-03-30", category: "culture", kind: "person" },
  { name: "Coco Chanel", date: "1883-08-19", category: "culture", kind: "person" },
  { name: "Stevie Wonder", date: "1950-05-13", category: "culture", kind: "person" },
  { name: "Premiere of Star Wars", date: "1977-05-25", category: "culture", kind: "event" },
  { name: "Woodstock opening day", date: "1969-08-15", category: "culture", kind: "event" },
  { name: "The Beatles on Ed Sullivan", date: "1964-02-09", category: "culture", kind: "event" },
  { name: "First iPhone announcement", date: "2007-01-09", category: "culture", kind: "event" },
];

const MODEL = process.env.OPENROUTER_MODEL || "google/gemini-3-flash-preview";

async function factText(seed: Seed, num: number): Promise<string | null> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return null;
  const noun = seed.kind === "person" ? `life path ${num}` : `a universal-day ${num}`;
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "system",
          content:
            "You write short, factual, delightful numerology fact-cards. 2 sentences max. " +
            "Never invent dates or numbers — they are provided. No emoji.",
        },
        {
          role: "user",
          content: `Subject: ${seed.name} (${seed.kind}, ${seed.date}${seed.hint ? `, ${seed.hint}` : ""}). Their number: ${noun}. Write the card text connecting a real, well-known trait or outcome of this ${seed.kind} to the classical meaning of the number ${num}.`,
        },
      ],
      max_tokens: 160,
      temperature: 0.9,
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() ?? null;
}

async function main() {
  if (!process.env.OPENROUTER_API_KEY) {
    // tsx doesn't auto-load .env.local — do it manually.
    try {
      for (const line of readFileSync(join(__dirname, "..", ".env.local"), "utf8").split("\n")) {
        const m = /^([A-Z_]+)=(.*)$/.exec(line.trim());
        if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
      }
    } catch {
      /* no .env.local */
    }
  }
  if (!process.env.OPENROUTER_API_KEY) {
    console.error("OPENROUTER_API_KEY not set (env or .env.local) — aborting, facts.json unchanged.");
    process.exit(1);
  }

  const out: unknown[] = [];
  let id = 1;
  for (const seed of SEEDS) {
    const num = seed.kind === "person" ? lifePath(seed.date) : universalDay(seed.date);
    process.stdout.write(`[${id}/${SEEDS.length}] ${seed.name} → ${num} ... `);
    const text = await factText(seed, num);
    if (!text) {
      console.log("skipped (no response)");
      continue;
    }
    const label = seed.kind === "person" ? `Life Path ${num}` : `a ${num} day`;
    out.push({ id: id++, category: seed.category, title: `${seed.name} — ${label}`, text, number: num });
    console.log("ok");
  }

  const target = join(__dirname, "..", "lib", "data", "facts.json");
  writeFileSync(target, JSON.stringify(out, null, 2) + "\n");
  console.log(`\nWrote ${out.length} facts to ${target}. Review, then commit.`);
}

main();
