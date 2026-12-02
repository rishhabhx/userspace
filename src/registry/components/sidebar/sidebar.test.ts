import { describe, expect, it } from "vitest"

import {
  filterWorkspaces,
  isShortcut,
  nextIndex,
  shortcutLabel,
} from "./sidebar"

const key = (init: Partial<KeyboardEvent> & { key: string }) => ({
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  ...init,
})

describe("isShortcut", () => {
  it("takes Cmd or Ctrl", () => {
    expect(isShortcut(key({ key: "b", metaKey: true }), "b")).toBe(true)
    expect(isShortcut(key({ key: "b", ctrlKey: true }), "b")).toBe(true)
  })

  it("ignores case", () => {
    expect(isShortcut(key({ key: "B", ctrlKey: true }), "b")).toBe(true)
  })

  it("needs a modifier", () => {
    expect(isShortcut(key({ key: "b" }), "b")).toBe(false)
  })

  it("leaves Shift and Alt combinations alone", () => {
    expect(
      isShortcut(key({ key: "b", metaKey: true, shiftKey: true }), "b")
    ).toBe(false)
    expect(
      isShortcut(key({ key: "b", ctrlKey: true, altKey: true }), "b")
    ).toBe(false)
  })
})

describe("nextIndex", () => {
  it("moves down and wraps", () => {
    expect(nextIndex(0, 3, "ArrowDown")).toBe(1)
    expect(nextIndex(2, 3, "ArrowDown")).toBe(0)
  })

  it("moves up and wraps", () => {
    expect(nextIndex(1, 3, "ArrowUp")).toBe(0)
    expect(nextIndex(0, 3, "ArrowUp")).toBe(2)
  })

  it("starts at an end when nothing has focus", () => {
    expect(nextIndex(-1, 3, "ArrowDown")).toBe(0)
    expect(nextIndex(-1, 3, "ArrowUp")).toBe(2)
  })

  it("jumps with Home and End", () => {
    expect(nextIndex(1, 3, "Home")).toBe(0)
    expect(nextIndex(1, 3, "End")).toBe(2)
  })

  it("ignores other keys and empty lists", () => {
    expect(nextIndex(0, 3, "Enter")).toBeNull()
    expect(nextIndex(-1, 0, "ArrowDown")).toBeNull()
  })
})

describe("filterWorkspaces", () => {
  const workspaces = [
    { id: "acme", name: "Acme", description: "Pro" },
    { id: "initech", name: "Initech", description: "Team" },
  ]

  it("returns everything for an empty query", () => {
    expect(filterWorkspaces(workspaces, "  ")).toBe(workspaces)
  })

  it("matches the name or the description, ignoring case", () => {
    expect(filterWorkspaces(workspaces, "ACM").map((w) => w.id)).toEqual([
      "acme",
    ])
    expect(filterWorkspaces(workspaces, "team").map((w) => w.id)).toEqual([
      "initech",
    ])
  })

  it("returns nothing when nothing matches", () => {
    expect(filterWorkspaces(workspaces, "globex")).toEqual([])
  })
})

describe("shortcutLabel", () => {
  it("reads the way each keyboard does", () => {
    expect(shortcutLabel("b", true)).toBe("⌘B")
    expect(shortcutLabel("b", false)).toBe("Ctrl B")
  })
})
