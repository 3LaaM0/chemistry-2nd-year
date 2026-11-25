import { LectureSummary } from '@/types';

const API_KEY_STORAGE = 'chemistry_gemini_api_key';
const HISTORY_STORAGE = 'chemistry_lecture_history';
const SELECTED_MODEL_STORAGE = 'chemistry_selected_model';

export const getSavedApiKey = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(API_KEY_STORAGE);
};

export const saveApiKey = (key: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(API_KEY_STORAGE, key.trim());
};

export const clearApiKey = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(API_KEY_STORAGE);
};

export const getSavedModel = (): string => {
  if (typeof window === 'undefined') return 'gemini-2.5-flash';
  return localStorage.getItem(SELECTED_MODEL_STORAGE) || 'gemini-2.5-flash';
};

export const saveSelectedModel = (model: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SELECTED_MODEL_STORAGE, model);
};

export const getLectureHistory = (): LectureSummary[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to parse lecture history', e);
    return [];
  }
};

export const saveLectureSummary = (summary: LectureSummary): void => {
  if (typeof window === 'undefined') return;
  try {
    const history = getLectureHistory();
    const existingIndex = history.findIndex(item => item.id === summary.id);
    let updated: LectureSummary[];
    if (existingIndex >= 0) {
      updated = [...history];
      updated[existingIndex] = summary;
    } else {
      updated = [summary, ...history];
    }
    localStorage.setItem(HISTORY_STORAGE, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save lecture summary', e);
  }
};

export const deleteLectureSummary = (id: string): void => {
  if (typeof window === 'undefined') return;
  try {
    const history = getLectureHistory();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem(HISTORY_STORAGE, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete lecture summary', e);
  }
};
