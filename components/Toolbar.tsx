"use client";

import { useEditorState, type Editor } from "@tiptap/react";

import {
  BoldIcon,
  BulletListIcon,
  ItalicIcon,
  NumberedListIcon,
  RedoIcon,
  UnderlineIcon,
  UndoIcon,
} from "@/components/icons";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? "⌘" : "Ctrl+";

export function Toolbar({ editor }: { editor: Editor }) {
  // Re-render only when one of these values changes, not on every keystroke.
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      h1: editor.isActive("heading", { level: 1 }),
      h2: editor.isActive("heading", { level: 2 }),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  const run = (command: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) =>
    command(editor.chain().focus()).run();

  return (
    <div role="group" aria-label="Formatting" className="flex items-center gap-0.5">
      <ToolButton label={`Undo (${mod}Z)`} disabled={!state.canUndo} onClick={() => run((c) => c.undo())}>
        <UndoIcon />
      </ToolButton>
      <ToolButton label={`Redo (${mod}${isMac ? "⇧Z" : "Y"})`} disabled={!state.canRedo} onClick={() => run((c) => c.redo())}>
        <RedoIcon />
      </ToolButton>
      <Divider />
      <ToolButton label={`Bold (${mod}B)`} active={state.bold} onClick={() => run((c) => c.toggleBold())}>
        <BoldIcon />
      </ToolButton>
      <ToolButton label={`Italic (${mod}I)`} active={state.italic} onClick={() => run((c) => c.toggleItalic())}>
        <ItalicIcon />
      </ToolButton>
      <ToolButton label={`Underline (${mod}U)`} active={state.underline} onClick={() => run((c) => c.toggleUnderline())}>
        <UnderlineIcon />
      </ToolButton>
      <Divider />
      <ToolButton label="Heading 1" active={state.h1} onClick={() => run((c) => c.toggleHeading({ level: 1 }))}>
        <span className="text-[13px] font-semibold">H1</span>
      </ToolButton>
      <ToolButton label="Heading 2" active={state.h2} onClick={() => run((c) => c.toggleHeading({ level: 2 }))}>
        <span className="text-[13px] font-semibold">H2</span>
      </ToolButton>
      <Divider />
      <ToolButton label="Bulleted list" active={state.bulletList} onClick={() => run((c) => c.toggleBulletList())}>
        <BulletListIcon />
      </ToolButton>
      <ToolButton label="Numbered list" active={state.orderedList} onClick={() => run((c) => c.toggleOrderedList())}>
        <NumberedListIcon />
      </ToolButton>
    </div>
  );
}

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      // Keep the text selection in the editor when clicking a button.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-35 [&_svg]:size-[18px] ${
        active ? "bg-accent-soft text-accent" : "text-ink-muted hover:bg-line/60 hover:text-ink disabled:hover:bg-transparent"
      }`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-line" />;
