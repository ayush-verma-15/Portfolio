import { getApp, type AppId } from "@/data/apps";

export type Bounds = { x: number; y: number; width: number; height: number };
export type WindowInstance = {
  id: string;
  appId: AppId;
  bounds: Bounds;
  previousBounds: Bounds | null;
  minimized: boolean;
  maximized: boolean;
};
export type WindowState = {
  windows: WindowInstance[];
  focusOrder: string[];
  activeId: string | null;
  viewport: { width: number; height: number };
};

export type WindowAction =
  | { type: "open"; appId: AppId }
  | { type: "focus"; id: string }
  | { type: "minimize"; id: string }
  | { type: "restore"; id: string }
  | { type: "toggle-maximize"; id: string }
  | { type: "close"; id: string }
  | { type: "move"; id: string; x: number; y: number }
  | { type: "resize"; id: string; width: number; height: number }
  | { type: "viewport"; width: number; height: number };

export const WINDOW_MIN_WIDTH = 340;
export const WINDOW_MIN_HEIGHT = 280;
const WINDOW_MARGIN = 8;

// All positions are relative to the workspace, which starts below the system bar.
function fullBounds(viewport: WindowState["viewport"]): Bounds {
  return { x: 0, y: 0, ...viewport };
}

export function clampBounds(bounds: Bounds, viewport: WindowState["viewport"]): Bounds {
  const width = Math.min(Math.max(WINDOW_MIN_WIDTH, bounds.width), viewport.width);
  const height = Math.min(Math.max(WINDOW_MIN_HEIGHT, bounds.height), viewport.height);
  return {
    x: Math.min(Math.max(0, bounds.x), viewport.width - width),
    y: Math.min(Math.max(0, bounds.y), viewport.height - height),
    width,
    height,
  };
}

function restoredBounds(appId: AppId, viewport: WindowState["viewport"]): Bounds {
  const size = getApp(appId).defaultSize;
  const width = Math.min(size.width, viewport.width - 2 * WINDOW_MARGIN);
  const height = Math.min(size.height, viewport.height - 2 * WINDOW_MARGIN);
  return clampBounds({
    x: Math.round((viewport.width - width) / 2),
    y: Math.round((viewport.height - height) / 2),
    width,
    height,
  }, viewport);
}

export function createInitialWindowState(width = 1440, height = 900): WindowState {
  return { windows: [], focusOrder: [], activeId: null, viewport: { width, height } };
}

function focus(state: WindowState, id: string, restore = false): WindowState {
  const current = state.windows.find((window) => window.id === id);
  if (!current) return state;
  const windows = state.windows.map((window) => window.id === id ? { ...window, minimized: restore ? false : window.minimized } : window);
  const focusOrder = [...state.focusOrder.filter((windowId) => windowId !== id), id];
  return { ...state, windows, focusOrder, activeId: id };
}

function nextActive(state: WindowState, excluding: string): string | null {
  const candidates = state.focusOrder.filter((id) => id !== excluding && state.windows.some((window) => window.id === id && !window.minimized));
  return candidates[candidates.length - 1] ?? null;
}

export function windowReducer(state: WindowState, action: WindowAction): WindowState {
  switch (action.type) {
    case "open": {
      const existing = state.windows.find((window) => window.appId === action.appId);
      if (existing) return focus(state, existing.id, true);
      const window: WindowInstance = {
        id: `window-${action.appId}`,
        appId: action.appId,
        bounds: fullBounds(state.viewport),
        previousBounds: null,
        minimized: false,
        maximized: true,
      };
      return { ...state, windows: [...state.windows, window], focusOrder: [...state.focusOrder, window.id], activeId: window.id };
    }
    case "focus":
      return focus(state, action.id);
    case "minimize": {
      const current = state.windows.find((window) => window.id === action.id);
      if (!current || current.minimized) return state;
      const focusOrder = state.focusOrder.filter((id) => id !== action.id);
      const next = nextActive({ ...state, focusOrder }, action.id);
      return {
        ...state,
        windows: state.windows.map((window) => window.id === action.id ? { ...window, minimized: true } : window),
        focusOrder,
        activeId: next,
      };
    }
    case "restore":
      return focus(state, action.id, true);
    case "toggle-maximize": {
      const current = state.windows.find((window) => window.id === action.id);
      if (!current) return state;
      const maximized = !current.maximized;
      const bounds = maximized
        ? fullBounds(state.viewport)
        : clampBounds(current.previousBounds ?? restoredBounds(current.appId, state.viewport), state.viewport);
      const next = {
        ...state,
        windows: state.windows.map((window) => window.id === action.id
          ? { ...window, bounds, previousBounds: maximized ? window.bounds : null, maximized }
          : window),
      };
      return focus(next, action.id);
    }
    case "close": {
      if (!state.windows.some((window) => window.id === action.id)) return state;
      const windows = state.windows.filter((window) => window.id !== action.id);
      const focusOrder = state.focusOrder.filter((id) => id !== action.id);
      const activeId = state.activeId === action.id ? nextActive({ ...state, windows, focusOrder }, action.id) : state.activeId;
      return { ...state, windows, focusOrder, activeId };
    }
    case "move":
      return {
        ...state,
        windows: state.windows.map((window) => window.id === action.id && !window.maximized
          ? { ...window, bounds: clampBounds({ ...window.bounds, x: action.x, y: action.y }, state.viewport) }
          : window),
      };
    case "resize":
      return {
        ...state,
        windows: state.windows.map((window) => window.id === action.id && !window.maximized
          ? { ...window, bounds: clampBounds({ ...window.bounds, width: action.width, height: action.height }, state.viewport) }
          : window),
      };
    case "viewport": {
      const viewport = { width: action.width, height: action.height };
      return {
        ...state,
        viewport,
        windows: state.windows.map((window) => window.maximized
          ? { ...window, bounds: fullBounds(viewport) }
          : { ...window, bounds: clampBounds(window.bounds, viewport) }),
      };
    }
  }
}

export function getWindowByApp(state: WindowState, appId: AppId) {
  return state.windows.find((window) => window.appId === appId);
}

export function getActiveWindow(state: WindowState) {
  return state.windows.find((window) => window.id === state.activeId && !window.minimized) ?? null;
}
