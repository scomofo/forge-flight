import { hangarSaves, useForge } from "@/forge/store";

export function SaveNotice({ missionId }: { missionId: string }) {
  const status = useForge((s) => s.saveStatus[missionId]);
  if (!status || status === "saving") return null;

  function download() {
    const run = useForge.getState().runs[missionId];
    const blob = new Blob([JSON.stringify(run, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${missionId}-draft.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function load() {
    if (
      status === "conflict" &&
      !window.confirm(
        "Replace this tab’s draft with the saved design? Download the draft first if you want to keep it.",
      )
    )
      return;
    hangarSaves?.refresh({ discard: missionId });
    useForge.getState().ensure(missionId);
  }

  const unavailable = status === "unavailable";
  return (
    <div role="alert" className="rounded-lg border border-brass/60 bg-panel p-4 text-sm text-bone">
      <p className="font-medium text-brass">
        {unavailable
          ? "This mission couldn’t be saved in your browser."
          : "Another tab saved this mission."}
      </p>
      <p className="mt-1 text-dust">
        {status === "changed"
          ? "Load the latest design before editing. This tab still shows the earlier version."
          : "Download your draft before leaving to keep this tab’s design, reflection and ledger."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {status !== "changed" && (
          <button
            type="button"
            className="min-h-11 rounded-lg bg-brass px-3 text-brass-ink"
            onClick={download}
          >
            Download draft
          </button>
        )}
        <button
          type="button"
          className="min-h-11 rounded-lg bg-panel-2 px-3"
          onClick={unavailable ? () => hangarSaves?.save(missionId) : load}
        >
          {unavailable ? "Retry save" : "Load saved design"}
        </button>
      </div>
    </div>
  );
}
