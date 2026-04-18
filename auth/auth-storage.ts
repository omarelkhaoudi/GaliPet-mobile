const TOKEN_KEY = 'galipet.jwt';

let memoryToken: string | null = null;

function hasLocalStorage() {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export async function getToken(): Promise<string | null> {
  if (hasLocalStorage()) {
    return localStorage.getItem(TOKEN_KEY);
  }
  return memoryToken;
}

export async function setToken(token: string): Promise<void> {
  if (hasLocalStorage()) {
    localStorage.setItem(TOKEN_KEY, token);
    return;
  }
  memoryToken = token;
}

export async function clearToken(): Promise<void> {
  if (hasLocalStorage()) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  memoryToken = null;
}
