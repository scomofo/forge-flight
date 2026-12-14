import type { Dispatch, SetStateAction } from "react";

export type MasteryCorrections = {
  corrections: Record<string, string>;
  // Older saved attempts contain only filed corrections.
  drafts?: Record<string, string>;
};

export function MasteryCorrection<T extends MasteryCorrections>({
  item: { id, prompt },
  state,
  setState,
}: {
  item: { id: string; prompt: string };
  state: T;
  setState: Dispatch<SetStateAction<T>>;
}) {
  const filed = Boolean(state.corrections[id]?.trim());
  const text = state.drafts?.[id] ?? state.corrections[id] ?? "";

  function update(value: string, submit: boolean) {
    setState((previous) => {
      const corrections = { ...previous.corrections };
      const drafts = { ...previous.drafts };
      if (submit) {
        corrections[id] = value.trim();
        delete drafts[id];
      } else {
        drafts[id] = value;
        delete corrections[id];
      }
      return { ...previous, drafts, corrections };
    });
  }

  return (
    <div className="mt-2">
      <textarea
        className="min-h-24 w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-well-fg ring-1 ring-white/25 placeholder:text-well-dim"
        aria-label={`Correction for ${prompt}`}
        placeholder="Where did you go wrong? Show your corrected reasoning and what you’ll check next time."
        value={text}
        onChange={(event) => update(event.target.value, false)}
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="min-h-11 rounded-lg px-4 text-sm text-well-fg ring-1 ring-white/25 disabled:opacity-50"
          disabled={filed || !text.trim()}
          onClick={() => update(text, true)}
        >
          File correction
        </button>
        <span role="status" className="text-sm text-well-dim">
          {filed ? "Correction filed. File again after editing." : text.trim() ? "Draft" : ""}
        </span>
      </div>
    </div>
  );
}
