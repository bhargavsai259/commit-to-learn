// Edit these to match your repo. NEVER put your token in this file.
export const CONFIG = {
  owner: "bhargavsai259", // ← change this
  repo: "commit-to-learn",
  branch: "main",
  dataPath: "data.json",
  notesDir: "notes",
  pageSize: 50, // rows shown before "Load more"
  weeklyGoalMinutes: 300, // 5h
};

export const TRACKS = ["DSA", "SQL", "System Design"];
export const DIFFICULTIES = ["Easy", "Medium", "Hard"];
export const STATUSES = ["Solved", "With hints", "Couldn't solve"];

// Days until the next revision, after the first try, then after each revision.
export const REVISIT_STEPS = [3, 7, 14, 30];
