export const storageKey = 'alhamdulillah.progress.v1';
const empty = () => ({ letters: [], scores: {} });
let memory = empty();
let storageAvailable = true;

function normalize(value) {
  const result = empty();
  if (Array.isArray(value?.letters)) {
    result.letters = [...new Set(value.letters.filter(id => typeof id === 'string'))];
  }
  for (const [id, score] of Object.entries(value?.scores ?? {})) {
    if (/^[a-z-]+$/.test(id) && Number.isInteger(score) && score >= 0 && score <= 100) {
      result.scores[id] = score;
    }
  }
  return result;
}

export function readProgress() {
  if (!storageAvailable) return memory;
  try {
    memory = normalize(JSON.parse(localStorage.getItem(storageKey)));
  } catch (error) {
    if (error instanceof SyntaxError) memory = empty();
    else storageAvailable = false;
  }
  return memory;
}

export function updateProgress(change) {
  memory = change(readProgress());
  if (storageAvailable) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(memory));
    } catch {
      storageAvailable = false;
    }
  }
  return storageAvailable;
}

export const passScore = 75;
export const completed = (progress, id) => (progress.scores[id] ?? 0) >= passScore;
