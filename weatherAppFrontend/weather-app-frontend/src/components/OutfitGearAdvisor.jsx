import React, { useEffect, useRef, useState } from "react";
import { getOutfitAndGearAdvice } from "../services/outfitAdvisorService";

const VIBE_OPTIONS = [
  "Everyday / Commute",
  "Active / Outdoor",
  "Evening / Smart",
];

const OutfitGearAdvisor = ({ weather, source = "live" }) => {
  const [selectedVibe, setSelectedVibe] = useState(VIBE_OPTIONS[0]);
  const [customNote, setCustomNote] = useState("");
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const abortControllerRef = useRef(null);

  // Clear stale advice if the displayed weather record changes
  useEffect(() => {
    setAdvice(null);
    setErrorMsg("");
  }, [weather?.weatherId, weather?.id, weather?.temp, weather?.updatedOn, source]);

  // Cancel any in-flight request on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleGenerateAdvice = async ({ vibeOverride, noteOverride } = {}) => {
    const activeVibe = vibeOverride !== undefined ? vibeOverride : selectedVibe;
    const activeNote = noteOverride !== undefined ? noteOverride : customNote;

    setIsOpen(true);
    setLoading(true);
    setErrorMsg("");

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await getOutfitAndGearAdvice({
        weather,
        source,
        vibe: activeVibe || "General",
        customNote: activeNote,
        signal: controller.signal,
      });
      setAdvice(result);
    } catch (err) {
      if (err.name === "AbortError") return;
      setErrorMsg(err.message || "Unable to generate outfit & gear advice.");
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (vibe) => {
    setSelectedVibe(vibe);
    setCustomNote("");
    handleGenerateAdvice({ vibeOverride: vibe, noteOverride: "" });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customNote.trim() && !selectedVibe) return;
    handleGenerateAdvice({
      vibeOverride: customNote.trim() ? "" : selectedVibe,
      noteOverride: customNote,
    });
  };

  return (
    <div className="space-y-3">
      {/* Quick preset context chips + primary trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Style or activity context"
        >
          {VIBE_OPTIONS.map((vibe) => {
            const active = !customNote.trim() && selectedVibe === vibe;
            return (
              <button
                key={vibe}
                type="button"
                onClick={() => handleChipClick(vibe)}
                disabled={loading}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer disabled:opacity-60 ${
                  active
                    ? "bg-purple-100 border-purple-400 text-purple-900"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-purple-50 hover:border-purple-200"
                }`}
              >
                {vibe}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleGenerateAdvice()}
          disabled={loading}
          className="px-3.5 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-600 focus:bg-purple-600 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 shrink-0"
        >
          {loading ? "Styling..." : advice ? "Refresh Outfit" : "Get Outfit & Gear"}
        </button>
      </div>

      {/* Hybrid custom question / activity input */}
      <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
          placeholder="Or type your plan (e.g., 45-min dog walk, outdoor brunch)..."
          aria-label="Ask what to wear or describe your activity"
          disabled={loading}
          className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition"
        />
        <button
          type="submit"
          disabled={loading || !customNote.trim()}
          className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 focus:bg-purple-600 text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          Ask
        </button>
      </form>

      {/* Expanded recommendation panel */}
      {isOpen && (
        <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
          {loading && (
            <p className="text-sm text-slate-600">
              Checking temperature, wind, humidity, and conditions...
            </p>
          )}

          {!loading && errorMsg && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
              {errorMsg}
            </p>
          )}

          {!loading && !errorMsg && advice && (
            <>
              <p className="text-sm font-semibold text-slate-900">
                {advice.headline}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <p className="text-xs font-semibold text-purple-900 mb-1.5">
                    Outfit
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-slate-800">
                    {advice.outfit.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <p className="text-xs font-semibold text-purple-900 mb-1.5">
                    Daily Gear
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-slate-800">
                    {advice.gear.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {advice.tip && (
                <p className="text-xs text-slate-700 bg-purple-50 border border-purple-100 rounded-lg px-3 py-2">
                  <span className="font-semibold text-purple-900">Tip: </span>
                  {advice.tip}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default OutfitGearAdvisor;