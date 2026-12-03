import React, { useState } from "react";
import OutfitGearAdvisor from "./OutfitGearAdvisor";

const TABS = [
  { id: "outfit", label: "Outfit & Gear Planner" },
  { id: "activity", label: "Weather Activity Checker" },
];

const WeatherAiAssistant = ({ weather, source = "live" }) => {
  const [activeTab, setActiveTab] = useState("outfit");

  return (
    <div className="mt-6 pt-5 border-t border-slate-200 bg-slate-50/80 rounded-2xl p-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">
            AI Weather Assistant
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            {source === "history"
              ? "Insights from this saved weather snapshot"
              : "Smart guidance for current conditions"}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="AI Weather Assistant tools"
          className="inline-flex rounded-xl bg-slate-200/80 p-1"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-purple-700 text-white shadow-sm"
                    : "text-slate-700 hover:text-purple-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3">
        {activeTab === "outfit" && (
          <OutfitGearAdvisor weather={weather} source={source} />
        )}

        {activeTab === "activity" && (
          <div className="rounded-xl bg-white border border-dashed border-purple-300 p-4 text-center space-y-1.5">
            <p className="text-sm font-semibold text-purple-900">
              Weather Activity &amp; Plan Checker
            </p>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Ready for integration: render{" "}
              <code className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-800 font-mono">
                {"<ActivityPlanChecker weather={weather} source={source} />"}
              </code>{" "}
              here to evaluate outdoor plans against these weather metrics.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherAiAssistant;
