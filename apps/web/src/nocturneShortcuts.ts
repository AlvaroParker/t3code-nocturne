import type { ResolvedKeybindingsConfig } from "@t3tools/contracts";
import { parseKeybindingShortcut } from "@t3tools/shared/keybindings";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";

import { shortcutConflictKey } from "./keybindings";

const projects = parseKeybindingShortcut("ctrl+o")!;
const editor = parseKeybindingShortcut("ctrl+alt+o")!;

// Capture on the focused input before the palette or global shortcuts can claim the key.
export function handlePickerNavigation(event: ReactKeyboardEvent<HTMLInputElement>) {
  if (
    !event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.shiftKey ||
    event.defaultPrevented ||
    event.nativeEvent.isComposing ||
    event.keyCode === 229
  )
    return;

  const key = event.key.toLowerCase();
  if (key !== "n" && key !== "p") return;
  event.preventDefault();
  event.stopPropagation();

  // Let Base UI move and scroll the active option, including virtualized results.
  const arrow = key === "n" ? "ArrowDown" : "ArrowUp";
  event.currentTarget.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: arrow,
      code: arrow,
      bubbles: true,
      cancelable: true,
      repeat: event.repeat,
    }),
  );
}

// The installed server owns the editable bindings. Only move its stock editor shortcut
// in this frontend, leaving explicit overrides and already occupied shortcuts alone.
export function nocturneShortcuts(
  bindings: ResolvedKeybindingsConfig,
  platform = navigator.platform,
) {
  const projectKey = shortcutConflictKey(projects, platform);
  const editorKey = shortcutConflictKey(editor, platform);
  const occupied = bindings.filter(
    ({ shortcut }) =>
      shortcut.key === "o" && shortcutConflictKey(shortcut, platform) === projectKey,
  );
  const [stock] = occupied;
  if (
    occupied.length !== 1 ||
    stock?.command !== "editor.openFavorite" ||
    !stock.shortcut.modKey ||
    stock.whenAst ||
    bindings.some(
      ({ shortcut }) =>
        shortcut.key === "o" && shortcutConflictKey(shortcut, platform) === editorKey,
    )
  ) {
    return bindings;
  }
  return bindings.map((binding) =>
    binding === stock ? { ...binding, shortcut: editor } : binding,
  );
}

export function projectShortcutAvailable(bindings: ResolvedKeybindingsConfig) {
  return !bindings.some(
    ({ shortcut }) =>
      shortcut.key === "o" && shortcutConflictKey(shortcut) === shortcutConflictKey(projects),
  );
}
