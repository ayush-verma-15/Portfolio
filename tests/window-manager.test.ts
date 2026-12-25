import { describe, expect, it } from "vitest";
import { createInitialWindowState, windowReducer, clampBounds } from "@/lib/window-manager";

describe("window manager", () => {
  it("keeps one window per app and focuses an existing window", () => {
    let state = createInitialWindowState(1440, 900);
    state = windowReducer(state, { type: "open", appId: "projects" });
    const projectId = state.activeId;
    state = windowReducer(state, { type: "open", appId: "resume" });
    state = windowReducer(state, { type: "open", appId: "projects" });
    expect(state.windows).toHaveLength(2);
    expect(state.activeId).toBe(projectId);
    expect(new Set(state.windows.map((item) => item.appId)).size).toBe(state.windows.length);
  });

  it("traces open, minimize, restore, and close while preserving focus order", () => {
    let state = createInitialWindowState(1440, 900);
    state = windowReducer(state, { type: "open", appId: "projects" });
    const projectsId = state.activeId!;
    state = windowReducer(state, { type: "open", appId: "resume" });
    const resumeId = state.activeId!;
    expect(state.focusOrder).toEqual([projectsId, resumeId]);

    state = windowReducer(state, { type: "minimize", id: resumeId });
    expect(state.activeId).toBe(projectsId);
    expect(state.windows.find((item) => item.id === resumeId)?.minimized).toBe(true);
    expect(state.focusOrder).toEqual([projectsId]);

    state = windowReducer(state, { type: "open", appId: "projects" });
    expect(state.activeId).toBe(projectsId);
    state = windowReducer(state, { type: "restore", id: resumeId });
    expect(state.activeId).toBe(resumeId);
    expect(state.windows.find((item) => item.id === resumeId)?.minimized).toBe(false);

    state = windowReducer(state, { type: "close", id: resumeId });
    expect(state.windows.map((item) => item.id)).toEqual([projectsId]);
    expect(state.activeId).toBe(projectsId);
  });

  it("keeps the entire window in the workspace after moving or resizing", () => {
    const viewport = { width: 1366, height: 720 };
    expect(clampBounds({ x: -200, y: 900, width: 2000, height: 1200 }, viewport))
      .toEqual({ x: 0, y: 0, ...viewport });
    expect(clampBounds({ x: 1250, y: 900, width: 820, height: 620 }, viewport))
      .toEqual({ x: 546, y: 100, width: 820, height: 620 });
  });

  it("opens maximized and follows changes to the available workspace", () => {
    let state = windowReducer(createInitialWindowState(1120, 500), { type: "open", appId: "home" });
    expect(state.windows[0]).toMatchObject({
      maximized: true, bounds: { x: 0, y: 0, width: 1120, height: 500 },
    });
    state = windowReducer(state, { type: "viewport", width: 390, height: 798 });
    expect(state.windows[0].bounds).toEqual({ x: 0, y: 0, width: 390, height: 798 });
  });

  it("restores the actual previous bounds after maximize", () => {
    let state = windowReducer(createInitialWindowState(1440, 900), { type: "open", appId: "projects" });
    const id = state.activeId!;
    state = windowReducer(state, { type: "toggle-maximize", id });
    state = windowReducer(state, { type: "move", id, x: 12, y: 15 });
    const before = state.windows[0].bounds;
    state = windowReducer(state, { type: "toggle-maximize", id });
    expect(state.windows[0].maximized).toBe(true);
    state = windowReducer(state, { type: "toggle-maximize", id });
    expect(state.windows[0].bounds).toEqual(before);
  });
});
