"use client";

import { useState } from "react";
import { Plus, TrendingUp, Ruler, Scale, X, Pickaxe } from "lucide-react";
import { CartoonCard, CartoonButton } from "../cartoon-card";
import { useData } from "@/lib/data-context";
import { format } from "date-fns";
import { Confetti } from "../floating-decorations";
import { useAchievement } from "../achievement-toast";
import { playBlockBreak } from "@/lib/sounds";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export function GrowthTab() {
  const { selectedChildId, getChildData, deleteGrowthRecord } = useData();
  const { showAchievement } = useAchievement();
  const [showForm, setShowForm] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const childData = selectedChildId ? getChildData(selectedChildId) : null;

  if (!selectedChildId || !childData?.child) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-center">
        <p className="text-xl text-[oklch(0.7_0.02_90)] uppercase font-bold">
          Select a miner from home
        </p>
      </div>
    );
  }

  const chartData = [...childData.growthRecords]
    .reverse()
    .map((record) => ({
      date: format(new Date(record.date), "MMM"),
      height: record.height,
      weight: record.weight,
    }));

  const latestRecord = childData.growthRecords[0];

  return (
    <div className="space-y-6 pb-4 animate-slide-up">
      <Confetti trigger={showConfetti} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            className="flex h-12 w-12 items-center justify-center border-4 border-[oklch(0.5_0.1_200)] bg-[oklch(0.7_0.15_200)]"
            style={{ imageRendering: 'pixelated' }}
          >
            <TrendingUp className="h-6 w-6 text-[oklch(0.98_0_0)]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">Growth</h2>
            <p className="text-base text-[oklch(0.7_0.02_90)]">
              Track {childData.child.nickname || childData.child.name}
            </p>
          </div>
        </div>
        <CartoonButton color="diamond" onClick={() => setShowForm(true)}>
          <Plus className="h-5 w-5" />
        </CartoonButton>
      </div>

      {/* Latest Stats */}
      {latestRecord && (
        <div className="grid grid-cols-2 gap-4">
          <CartoonCard color="diamond" animated={false}>
            <div className="flex items-center gap-3">
              <Ruler className="h-8 w-8 text-[oklch(0.98_0_0)]" />
              <div>
                <p className="text-3xl font-bold text-[oklch(0.98_0_0)]">
                  {latestRecord.height}
                </p>
                <p className="text-base text-[oklch(0.85_0.02_90)] uppercase">cm tall</p>
              </div>
            </div>
          </CartoonCard>
          <CartoonCard color="grass" animated={false}>
            <div className="flex items-center gap-3">
              <Scale className="h-8 w-8 text-[oklch(0.98_0_0)]" />
              <div>
                <p className="text-3xl font-bold text-[oklch(0.98_0_0)]">
                  {latestRecord.weight}
                </p>
                <p className="text-base text-[oklch(0.85_0.02_90)] uppercase">kg</p>
              </div>
            </div>
          </CartoonCard>
        </div>
      )}

      {/* Growth Chart */}
      {chartData.length > 1 && (
        <CartoonCard color="stone" animated={false}>
          <h3 className="mb-4 text-xl font-bold text-[oklch(0.98_0_0)] uppercase">Growth Chart</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 14, fill: "oklch(0.85 0.02 90)" }} 
                  stroke="oklch(0.6 0.02 90)"
                />
                <YAxis 
                  tick={{ fontSize: 14, fill: "oklch(0.85 0.02 90)" }} 
                  stroke="oklch(0.6 0.02 90)" 
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.45 0.08 55)",
                    border: "4px solid oklch(0.3 0.04 55)",
                    borderRadius: "0",
                    color: "oklch(0.98 0 0)",
                  }}
                />
                <Line
                  type="linear"
                  dataKey="height"
                  stroke="oklch(0.7 0.15 200)"
                  strokeWidth={4}
                  dot={{ fill: "oklch(0.7 0.15 200)", strokeWidth: 0, r: 6 }}
                  name="Height (cm)"
                />
                <Line
                  type="linear"
                  dataKey="weight"
                  stroke="oklch(0.55 0.18 140)"
                  strokeWidth={4}
                  dot={{ fill: "oklch(0.55 0.18 140)", strokeWidth: 0, r: 6 }}
                  name="Weight (kg)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CartoonCard>
      )}

      {/* Records List */}
      <div>
        <h3 className="mb-3 text-xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">All Records</h3>
        {childData.growthRecords.length === 0 ? (
          <CartoonCard color="dirt" animated={false}>
            <p className="text-center text-[oklch(0.8_0.02_90)] text-lg uppercase">
              No records yet. Add the first one!
            </p>
          </CartoonCard>
        ) : (
          <div className="space-y-3">
            {childData.growthRecords.map((record) => (
              <CartoonCard
                key={record.id}
                color="dirt"
                className="animate-slide-up"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[oklch(0.98_0_0)] text-lg">
                      {format(new Date(record.date), "MMMM d, yyyy")}
                    </p>
                    <div className="mt-1 flex gap-4 text-base text-[oklch(0.8_0.02_90)]">
                      <span>{record.height} cm</span>
                      <span>{record.weight} kg</span>
                    </div>
                    {record.notes && (
                      <p className="mt-1 text-base text-[oklch(0.7_0.02_90)]">
                        {record.notes}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => { playBlockBreak(); deleteGrowthRecord(record.id); }}
                    className="border-4 border-[oklch(0.4_0.2_25)] bg-[oklch(0.55_0.22_25)] p-2 hover:bg-[oklch(0.6_0.22_25)] transition-all"
                  >
                    <X className="h-4 w-4 text-[oklch(0.98_0_0)]" />
                  </button>
                </div>
              </CartoonCard>
            ))}
          </div>
        )}
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <GrowthFormModal
          childId={selectedChildId}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
            showAchievement("Growth Recorded!", "Your miner's stats have been updated");
          }}
        />
      )}
    </div>
  );
}

function GrowthFormModal({
  childId,
  onClose,
  onSuccess,
}: {
  childId: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { addGrowthRecord } = useData();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!height || !weight) return;

    addGrowthRecord({
      childId,
      date,
      height: parseFloat(height),
      weight: parseFloat(weight),
      notes: notes || undefined,
    });

    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[oklch(0.1_0_0)]/70 p-4">
      <div 
        className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-6"
        style={{ 
          imageRendering: 'pixelated',
          boxShadow: 'inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)'
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="h-6 w-6 text-[oklch(0.7_0.15_200)]" />
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase">Add Record</h2>
          </div>
          <button
            onClick={onClose}
            className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] p-2 hover:bg-[oklch(0.6_0.22_25)]"
          >
            <X className="h-5 w-5 text-[oklch(0.98_0_0)]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.7_0.15_200)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Height (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="100"
                required
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.15_200)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="20"
                required
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.15_200)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
              rows={2}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.15_200)] focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <CartoonButton type="button" color="stone" onClick={onClose} className="flex-1">
              Cancel
            </CartoonButton>
            <CartoonButton type="submit" color="diamond" className="flex-1">
              <span className="flex items-center justify-center gap-2">
                <Pickaxe className="h-4 w-4" />
                Save
              </span>
            </CartoonButton>
          </div>
        </form>
      </div>
    </div>
  );
}
