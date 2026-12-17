import type { ResolvedKeybindingsConfig } from "@t3tools/contracts";
import { parseKeybindingShortcut } from "@t3tools/shared/keybindings";

import { shortcutConflictKey } from "./keybindings";

const projects = parseKeybindingShortcut("ctrl+o")!;
const editor = parseKeybindingShortcut("ctrl+alt+o")!;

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
