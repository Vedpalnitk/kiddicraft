"use client";

import { useState } from "react";
import { Plus, GraduationCap, BookOpen, Award, X, Pickaxe } from "lucide-react";
import { CartoonCard, CartoonButton } from "../cartoon-card";
import { useData } from "@/lib/data-context";
import { format } from "date-fns";
import { Confetti } from "../floating-decorations";
import { useAchievement } from "../achievement-toast";
import { playBlockBreak } from "@/lib/sounds";

export function SchoolTab() {
  const { selectedChildId, getChildData, deleteSchoolReport } = useData();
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

  return (
    <div className="space-y-6 pb-4 animate-slide-up">
      <Confetti trigger={showConfetti} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            className="flex h-12 w-12 items-center justify-center border-4 border-[oklch(0.5_0.15_85)] bg-[oklch(0.7_0.2_85)]"
            style={{ imageRendering: 'pixelated' }}
          >
            <GraduationCap className="h-6 w-6 text-[oklch(0.98_0_0)]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">School</h2>
            <p className="text-base text-[oklch(0.7_0.02_90)]">
              Track {childData.child.nickname || childData.child.name}
            </p>
          </div>
        </div>
        <CartoonButton color="gold" onClick={() => setShowForm(true)}>
          <Plus className="h-5 w-5" />
        </CartoonButton>
      </div>

      {/* Reports List */}
      {childData.schoolReports.length === 0 ? (
        <CartoonCard color="gold" animated={false}>
          <div className="flex flex-col items-center py-8 text-center">
            <BookOpen className="h-16 w-16 text-[oklch(0.5_0.1_85)]" />
            <p className="mt-4 text-xl font-bold text-[oklch(0.98_0_0)] uppercase">
              No Reports Yet
            </p>
            <p className="mt-1 text-base text-[oklch(0.85_0.02_90)]">
              Add the first report!
            </p>
          </div>
        </CartoonCard>
      ) : (
        <div className="space-y-4">
          {childData.schoolReports.map((report, index) => (
            <CartoonCard
              key={report.id}
              color={index % 2 === 0 ? "gold" : "grass"}
              className="animate-slide-up"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-bold text-[oklch(0.98_0_0)] uppercase">
                      {report.title}
                    </h3>
                    {report.grade && (
                      <span className="border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] px-3 py-1 text-base font-bold text-[oklch(0.98_0_0)]">
                        {report.grade}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-base text-[oklch(0.8_0.02_90)]">
                    {format(new Date(report.date), "MMMM d, yyyy")}
                    {report.subject && ` | ${report.subject}`}
                  </p>
                  {report.teacherNotes && (
                    <p className="mt-2 border-4 border-[oklch(0.35_0.05_55)] bg-[oklch(0.4_0.06_55)] p-3 text-base text-[oklch(0.9_0_0)]">
                      {report.teacherNotes}
                    </p>
                  )}
                  {report.achievements && report.achievements.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {report.achievements.map((achievement, i) => (
                        <span
                          key={i}
                          className="flex items-center gap-1 border-4 border-[oklch(0.5_0.15_85)] bg-[oklch(0.7_0.2_85)] px-3 py-1 text-sm font-bold text-[oklch(0.98_0_0)] uppercase enchant-glow"
                        >
                          <Award className="h-3 w-3" />
                          {achievement}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => { playBlockBreak(); deleteSchoolReport(report.id); }}
                  className="ml-2 border-4 border-[oklch(0.4_0.2_25)] bg-[oklch(0.55_0.22_25)] p-2 hover:bg-[oklch(0.6_0.22_25)]"
                >
                  <X className="h-4 w-4 text-[oklch(0.98_0_0)]" />
                </button>
              </div>
            </CartoonCard>
          ))}
        </div>
      )}

      {/* Add Form Modal */}
      {showForm && (
        <SchoolFormModal
          childId={selectedChildId}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
            showAchievement("Report Filed!", "School progress tracked");
          }}
        />
      )}
    </div>
  );
}

function SchoolFormModal({
  childId,
  onClose,
  onSuccess,
}: {
  childId: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { addSchoolReport } = useData();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [teacherNotes, setTeacherNotes] = useState("");
  const [achievements, setAchievements] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    addSchoolReport({
      childId,
      date,
      title,
      subject: subject || undefined,
      grade: grade || undefined,
      teacherNotes: teacherNotes || undefined,
      achievements: achievements
        ? achievements.split(",").map((a) => a.trim())
        : undefined,
    });

    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[oklch(0.1_0_0)]/70 p-4 overflow-y-auto">
      <div 
        className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-6 my-4"
        style={{ 
          imageRendering: 'pixelated',
          boxShadow: 'inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)'
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-[oklch(0.7_0.2_85)]" />
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase">Add Report</h2>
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
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Math Test, Science Fair"
              required
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Grade
              </label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="A+"
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Math, Science..."
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
              Teacher Notes
            </label>
            <textarea
              value={teacherNotes}
              onChange={(e) => setTeacherNotes(e.target.value)}
              placeholder="Comments..."
              rows={2}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
              Achievements
            </label>
            <input
              type="text"
              value={achievements}
              onChange={(e) => setAchievements(e.target.value)}
              placeholder="Gold Star, Perfect"
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <CartoonButton type="button" color="stone" onClick={onClose} className="flex-1">
              Cancel
            </CartoonButton>
            <CartoonButton type="submit" color="gold" className="flex-1">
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
