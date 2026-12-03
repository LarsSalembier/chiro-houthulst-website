"use client";

import { createContext, useContext } from "react";
import { ImagePlus, Plus, X } from "lucide-react";
import { cn } from "~/lib/cn";

/**
 * Editing a page in place: the real page, where texts become fields where
 * they stand. Used by the homepage and the Verzekering page in
 * Websitebeheer; visitors get plain text (no context, no fields).
 */
export type PageEdit = {
  /** Site settings being edited, by key. */
  draft: Record<string, unknown>;
  set: (field: string, value: unknown) => void;
  choosePhoto: (field: string) => void;
};

export const PageEditContext = createContext<PageEdit | null>(null);

/** The edit state, or null for visitors. */
export const usePageEdit = () => useContext(PageEditContext);

/**
 * A text on an editable page. Visitors see `children` (with {uren} filled in,
 * split into paragraphs); while editing it becomes a field in the same
 * place and style, holding the raw text.
 */
export function EditText({
  field,
  label,
  multiline,
  hint,
  children,
}: {
  field: string;
  label: string;
  multiline?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  const edit = usePageEdit();
  if (!edit) return <>{children}</>;
  const value = String(edit.draft[field] ?? "");
  const style = cn(
    "rounded-lg bg-transparent outline-2 outline-transparent outline-dashed outline-offset-4 transition-[outline-color]",
    "hover:outline-current/25 focus:outline-current/50 focus:outline-solid",
    "font-[inherit] [color:inherit] [letter-spacing:inherit] [line-height:inherit] [field-sizing:content]",
  );
  return (
    <span className="group/edit relative inline-block max-w-full align-top">
      {multiline ? (
        <textarea
          aria-label={label}
          value={value}
          rows={Math.max(2, value.split("\n").length)}
          onChange={(e) => edit.set(field, e.target.value)}
          className={cn(
            style,
            "block w-full min-w-[min(28rem,80vw)] resize-none",
          )}
        />
      ) : (
        <input
          aria-label={label}
          value={value}
          size={Math.max(2, value.length)}
          onChange={(e) => edit.set(field, e.target.value)}
          className={cn(style, "max-w-full")}
        />
      )}
      {hint && (
        <span className="bg-ink text-paper pointer-events-none absolute top-full left-0 z-10 mt-2 hidden rounded-md px-2 py-1 font-sans text-xs font-normal tracking-normal whitespace-nowrap group-focus-within/edit:block">
          {hint}
        </span>
      )}
    </span>
  );
}

/** A photo on an editable page: while editing, a button on top swaps it. */
export function EditPhoto({
  field,
  initial,
  className,
  children,
}: {
  field: string;
  /** What the server rendered, to know when the draft differs. */
  initial: string;
  className?: string;
  children: React.ReactNode;
}) {
  const edit = usePageEdit();
  if (!edit) return <>{children}</>;
  const src = String(edit.draft[field] ?? "");
  return (
    <div className={cn("group/photo relative", className)}>
      {children}
      {src !== initial && src && (
        // eslint-disable-next-line @next/next/no-img-element -- a fresh pick, not yet optimised
        <img
          src={src}
          alt=""
          className="absolute inset-0 size-full rounded-[2rem] object-cover"
        />
      )}
      <button
        type="button"
        onClick={() => edit.choosePhoto(field)}
        className="press bg-ink/80 hover:bg-ink absolute right-4 bottom-4 inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold text-white"
      >
        <ImagePlus className="size-5" aria-hidden="true" />
        Foto wijzigen
      </button>
    </div>
  );
}

const inputStyle = cn(
  "w-full rounded-lg border border-current/20 bg-transparent px-3 py-2 outline-none",
  "font-[inherit] [color:inherit] focus:border-current/50",
);

/**
 * Blocks with a title and a text (what the insurance covers). Visitors see
 * `children`; while editing, each block is two fields, removable, with a
 * button to add one.
 */
export function EditBlocks({
  field: key,
  label,
  children,
}: {
  field: string;
  label: string;
  children: React.ReactNode;
}) {
  const edit = usePageEdit();
  if (!edit) return <>{children}</>;
  const blocks = (edit.draft[key] ?? []) as { title: string; body: string }[];
  const update = (next: typeof blocks) => edit.set(key, next);
  return (
    <div className="space-y-6">
      <div className="grid gap-x-20 gap-y-8 lg:grid-cols-2">
        {blocks.map((block, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-start gap-2">
              <input
                aria-label={`${label}: titel`}
                value={block.title}
                placeholder="Titel"
                onChange={(e) =>
                  update(
                    blocks.map((b, i) =>
                      i === index ? { ...b, title: e.target.value } : b,
                    ),
                  )
                }
                className={cn(inputStyle, "font-display text-xl font-semibold")}
              />
              <button
                type="button"
                aria-label="Blok verwijderen"
                onClick={() => update(blocks.filter((_, i) => i !== index))}
                className="press hover:bg-ink/5 grid size-11 shrink-0 place-items-center rounded-full"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <textarea
              aria-label={`${label}: uitleg`}
              value={block.body}
              rows={4}
              onChange={(e) =>
                update(
                  blocks.map((b, i) =>
                    i === index ? { ...b, body: e.target.value } : b,
                  ),
                )
              }
              className={cn(
                inputStyle,
                "text-ink-soft resize-y text-lg leading-relaxed",
              )}
            />
          </div>
        ))}
      </div>
      <AddButton onClick={() => update([...blocks, { title: "", body: "" }])}>
        Blok toevoegen
      </AddButton>
    </div>
  );
}

/** Links (text and address); while editing, two fields per link. */
export function EditLinks({
  field: key,
  children,
}: {
  field: string;
  children: React.ReactNode;
}) {
  const edit = usePageEdit();
  if (!edit) return <>{children}</>;
  const links = (edit.draft[key] ?? []) as { label: string; url: string }[];
  const update = (next: typeof links) => edit.set(key, next);
  return (
    <div className="mt-4 space-y-3">
      {links.map((link, index) => (
        <div
          key={index}
          className="grid items-center gap-2 sm:grid-cols-[1fr_1fr_auto]"
        >
          <input
            aria-label="Tekst van de link"
            value={link.label}
            placeholder="Tekst"
            onChange={(e) =>
              update(
                links.map((l, i) =>
                  i === index ? { ...l, label: e.target.value } : l,
                ),
              )
            }
            className={inputStyle}
          />
          <input
            aria-label="Adres van de link"
            type="url"
            value={link.url}
            placeholder="https://…"
            onChange={(e) =>
              update(
                links.map((l, i) =>
                  i === index ? { ...l, url: e.target.value } : l,
                ),
              )
            }
            className={inputStyle}
          />
          <button
            type="button"
            aria-label="Link verwijderen"
            onClick={() => update(links.filter((_, i) => i !== index))}
            className="press hover:bg-ink/5 grid size-11 place-items-center rounded-full"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ))}
      <AddButton onClick={() => update([...links, { label: "", url: "" }])}>
        Link toevoegen
      </AddButton>
    </div>
  );
}

/** Shown only while editing (a button next to the real one, …). */
export function WhileEditing({
  children,
}: {
  children: (edit: PageEdit) => React.ReactNode;
}) {
  const edit = usePageEdit();
  return edit ? <>{children(edit)}</> : null;
}

function AddButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press border-ink/20 hover:border-ink/40 inline-flex min-h-11 items-center gap-2 rounded-full border border-dashed px-4 text-sm font-medium"
    >
      <Plus className="size-4" aria-hidden="true" />
      {children}
    </button>
  );
}

/**
 * Where a photo goes when none is set: nothing on the public site, a tinted
 * box in the photo's shape in the editor, so it can still be picked.
 */
export function PhotoPlaceholder({ className }: { className?: string }) {
  const edit = usePageEdit();
  if (!edit) return null;
  return <div className={cn("bg-ink/[0.06]", className)} aria-hidden="true" />;
}
