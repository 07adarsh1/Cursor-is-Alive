export interface CursorMemory {
  lastVisit: number;
  aggressionScore: number;
  speedScore: number;
}

const MEMORY_KEY = 'cursor_is_alive_memory';

export const getMemory = (): CursorMemory | null => {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(MEMORY_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

export const saveMemory = (update: Partial<CursorMemory>) => {
  if (typeof window === 'undefined') return;
  const current = getMemory() || { lastVisit: 0, aggressionScore: 0, speedScore: 0 };
  const newMemory = { ...current, ...update, lastVisit: Date.now() };
  localStorage.setItem(MEMORY_KEY, JSON.stringify(newMemory));
};

export const getWelcomeMessage = (): string | null => {
  const mem = getMemory();
  if (!mem) return null;
  
  const now = Date.now();
  const timeSinceLastVisit = now - mem.lastVisit;
  
  // Only show if it's returning after at least 10 minutes
  if (timeSinceLastVisit > 1000 * 60 * 10) {
    if (mem.aggressionScore > 50) return "You were aggressive last time...";
    if (mem.speedScore > 50) return "You're back. Slow down this time.";
    if (mem.speedScore < 10) return "You moved gently last time.";
    return "Welcome back. I missed you.";
  }
  
  return null;
};
