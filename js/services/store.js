// Holds all entries in memory.
// Visitors read the static files. You (unlocked) read through the API, which is
// always up to date, even before GitHub Pages finishes rebuilding.
// A copy is cached in localStorage so the page appears instantly next time.

import { CONFIG } from "../config.js";
import { isOwner } from "./token.js";
import * as github from "./github.js";
import { todayISO, nextRevisit } from "../utils/dates.js";

const CACHE_KEY = "ctl_data_cache_v1";
const NOTE_CACHE_KEY = "ctl_note_cache_v1";
const EMPTY = { version: 1, updatedAt: null, entries: [] };

let data = structuredClone(EMPTY);
let loaded = false;
const notes = new Map(); // id -> markdown text
const pendingNotes = new Map(); // id -> Promise

// ---------- reading ----------

const byNewest = (a, b) => b.date.localeCompare(a.date) || (b.createdAt || "").localeCompare(a.createdAt || "");

export const getEntries = () => [...data.entries].sort(byNewest);
export const getEntry = (id) => data.entries.find((e) => e.id === id);
export const isLoaded = () => loaded;

function persist() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked */
  }
}

/** Show the last known data immediately. Returns true if there was a cache. */
export function loadCached() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached?.entries) {
      data = cached;
      loaded = true;
      return true;
    }
  } catch {
    /* bad cache: ignore */
  }
  return false;
}

function parseData(text) {
  const parsed = JSON.parse(text);
  if (Array.isArray(parsed)) return { ...EMPTY, entries: parsed }; // allow a plain list too
  return { ...EMPTY, ...parsed, entries: parsed.entries || [] };
}

async function fetchStatic(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.text();
}

/** Load the newest data. */
export async function refresh() {
  let text = null;
  if (isOwner()) {
    try {
      text = await github.readFile(CONFIG.dataPath);
    } catch (err) {
      console.warn("API read failed, using the published file", err);
    }
  }
  if (text === null) text = await fetchStatic(CONFIG.dataPath);

  const fresh = text ? parseData(text) : structuredClone(EMPTY);
  // If this device saved something newer than the published copy, keep it until Pages catches up.
  if (!(data.updatedAt && fresh.updatedAt && data.updatedAt > fresh.updatedAt)) data = fresh;
  loaded = true;
  persist();
  return data;
}

function noteCache() {
  try {
    return JSON.parse(sessionStorage.getItem(NOTE_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

/** The markdown notes for an entry ("" if none). Cached after the first load. */
export function getNote(entry) {
  if (!entry?.notesFile) return Promise.resolve("");
  if (notes.has(entry.id)) return Promise.resolve(notes.get(entry.id));
  const saved = noteCache()[entry.id];
  if (saved && saved.updatedAt === entry.updatedAt) {
    notes.set(entry.id, saved.text);
    return Promise.resolve(saved.text);
  }
  if (pendingNotes.has(entry.id)) return pendingNotes.get(entry.id);

  const p = (async () => {
    let text = null;
    if (isOwner()) {
      try {
        text = await github.readFile(entry.notesFile);
      } catch (err) {
        console.warn("API note read failed", err);
      }
    }
    if (text === null) text = (await fetchStatic(entry.notesFile)) ?? "";
    notes.set(entry.id, text);
    rememberNote(entry, text);
    return text;
  })().finally(() => pendingNotes.delete(entry.id));

  pendingNotes.set(entry.id, p);
  return p;
}

function rememberNote(entry, text) {
  try {
    const all = noteCache();
    all[entry.id] = { updatedAt: entry.updatedAt, text };
    sessionStorage.setItem(NOTE_CACHE_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

/** Start loading a note early, e.g. when the mouse is over its row. */
export function prefetchNote(entry) {
  getNote(entry).catch(() => {});
}

// ---------- writing ----------

export function uniqueId(base) {
  let id = base || "entry";
  let n = 2;
  while (getEntry(id)) id = `${base}-${n++}`;
  return id;
}

/**
 * Save one entry. Pass `note` (a string) to also write its markdown file.
 * Everything goes into a single commit.
 */
export async function saveEntry(entry, { note, message } = {}) {
  const now = new Date().toISOString();
  const updated = { ...entry, updatedAt: now, createdAt: entry.createdAt || now };
  const writeNote = typeof note === "string" && (note.trim() !== "" || Boolean(updated.notesFile));
  if (writeNote && !updated.notesFile) updated.notesFile = `${CONFIG.notesDir}/${updated.id}.md`;

  let next;
  await github.commitFiles(async () => {
    const latestText = await github.readFile(CONFIG.dataPath);
    const latest = latestText ? parseData(latestText) : structuredClone(EMPTY);
    const i = latest.entries.findIndex((e) => e.id === updated.id);
    if (i >= 0) latest.entries[i] = updated;
    else latest.entries.push(updated);
    latest.entries.sort(byNewest);
    latest.updatedAt = now;
    next = latest;

    const files = [{ path: CONFIG.dataPath, content: JSON.stringify(latest, null, 2) + "\n" }];
    if (writeNote) files.push({ path: updated.notesFile, content: note.endsWith("\n") ? note : note + "\n" });
    return files;
  }, message || `Update: ${updated.title}`);

  data = next;
  persist();
  if (writeNote) {
    notes.set(updated.id, note);
    rememberNote(updated, note);
  }
  return updated;
}

/** Delete an entry and its notes file in one commit. */
export async function deleteEntry(id) {
  const entry = getEntry(id);
  if (!entry) throw new Error("Entry not found");
  const now = new Date().toISOString();

  let next;
  await github.commitFiles(async () => {
    const latestText = await github.readFile(CONFIG.dataPath);
    const latest = latestText ? parseData(latestText) : structuredClone(EMPTY);
    latest.entries = latest.entries.filter((e) => e.id !== id);
    latest.updatedAt = now;
    next = latest;

    const files = [{ path: CONFIG.dataPath, content: JSON.stringify(latest, null, 2) + "\n" }];
    // Only delete the note if it really exists, or GitHub rejects the commit.
    if (entry.notesFile && (await github.readFile(entry.notesFile)) !== null) {
      files.push({ path: entry.notesFile, delete: true });
    }
    return files;
  }, `Delete: ${entry.title}`);

  data = next;
  persist();
  notes.delete(id);
  try {
    const all = noteCache();
    delete all[id];
    sessionStorage.setItem(NOTE_CACHE_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

/** Mark today's revision as done and schedule the next one. */
export async function markRevised(id, result = "Revised") {
  const entry = getEntry(id);
  if (!entry) throw new Error("Entry not found");
  const today = todayISO();
  const revisions = [...(entry.revisions || []), { date: today, result }];
  return saveEntry(
    { ...entry, revisions, revisit: nextRevisit(today, revisions.length) },
    { message: `Revise: ${entry.title}` }
  );
}
