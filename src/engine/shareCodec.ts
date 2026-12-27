import type { SharedSessionState, StudentResponse, SubjectId } from './types';

const HASH_PREFIX = '#report=';
const MAX_HASH_LENGTH = 4096;
const STORAGE_KEY = 'gapgraph_active_session_v1';

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string | null {
  try {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLength);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function isValidSubjectId(value: unknown): value is SubjectId {
  return value === 'algebra' || value === 'physics';
}

function isValidResponse(value: unknown): value is StudentResponse {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.questionId === 'string' &&
    item.questionId.length > 0 &&
    item.questionId.length <= 64 &&
    typeof item.selectedOptionId === 'string' &&
    item.selectedOptionId.length > 0 &&
    item.selectedOptionId.length <= 32 &&
    typeof item.selectedReasoningId === 'string' &&
    item.selectedReasoningId.length > 0 &&
    item.selectedReasoningId.length <= 32 &&
    typeof item.confidence === 'number' &&
    Number.isFinite(item.confidence) &&
    item.confidence >= 0 &&
    item.confidence <= 1
  );
}

export function validateSessionState(raw: unknown): SharedSessionState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.v !== 1) return null;
  if (!isValidSubjectId(obj.subjectId)) return null;
  if (!Array.isArray(obj.responses) || obj.responses.length > 32) return null;
  if (!Array.isArray(obj.repairedNodeIds) || obj.repairedNodeIds.length > 32) return null;

  const responses: StudentResponse[] = [];
  for (const r of obj.responses) {
    if (!isValidResponse(r)) return null;
    responses.push({
      questionId: r.questionId,
      selectedOptionId: r.selectedOptionId,
      selectedReasoningId: r.selectedReasoningId,
      confidence: Math.round(r.confidence * 100) / 100,
    });
  }

  const repairedNodeIds: string[] = [];
  for (const id of obj.repairedNodeIds) {
    if (typeof id !== 'string' || id.length === 0 || id.length > 64) return null;
    repairedNodeIds.push(id);
  }

  return {
    v: 1,
    subjectId: obj.subjectId,
    responses,
    repairedNodeIds: Array.from(new Set(repairedNodeIds)),
  };
}

export function encodeSessionHash(state: SharedSessionState): string {
  try {
    const validated = validateSessionState(state);
    if (!validated) return '';
    const encoded = toBase64Url(JSON.stringify(validated));
    if (encoded.length + HASH_PREFIX.length > MAX_HASH_LENGTH) {
      return '';
    }
    return `${HASH_PREFIX}${encoded}`;
  } catch {
    return '';
  }
}

export function decodeSessionHash(hash: string): SharedSessionState | null {
  try {
    if (typeof hash !== 'string') return null;
    if (!hash.startsWith(HASH_PREFIX)) return null;
    if (hash.length > MAX_HASH_LENGTH) return null;

    const payload = hash.slice(HASH_PREFIX.length).trim();
    if (!payload) return null;

    const decoded = fromBase64Url(payload);
    if (!decoded) return null;

    const parsed: unknown = JSON.parse(decoded);
    return validateSessionState(parsed);
  } catch {
    return null;
  }
}

export function loadLocalSession(): SharedSessionState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw.length > MAX_HASH_LENGTH) return null;
    const parsed: unknown = JSON.parse(raw);
    return validateSessionState(parsed);
  } catch {
    return null;
  }
}

export function saveLocalSession(state: SharedSessionState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const validated = validateSessionState(state);
    if (!validated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
  } catch {
    // Gracefully ignore storage quota or privacy-mode errors
  }
}

export function buildShareUrl(state: SharedSessionState): string {
  const hash = encodeSessionHash(state);
  if (typeof window === 'undefined') return hash;
  const base = window.location.href.split('#')[0];
  return hash ? `${base}${hash}` : base;
}

export async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }
  try {
    if (typeof document === 'undefined') return false;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
