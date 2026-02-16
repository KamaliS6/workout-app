import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "dailygrind-data";

const DEFAULT_EXERCISES = [
  { id: "1", name: "Push-ups", sets: 3, reps: 15, category: "upper" },
  { id: "2", name: "Squats", sets: 3, reps: 20, category: "lower" },
  { id: "3", name: "Plank", sets: 3, reps: 60, category: "core", unit: "sec" },
  { id: "4", name: "Lunges", sets: 3, reps: 12, category: "lower" },
  { id: "5", name: "Burpees", sets: 2, reps: 10, category: "full" },
];

const CATEGORIES = {
  upper: { label: "Upper Body", color: "#FF6B35" },
  lower: { label: "Lower Body", color: "#00D4AA" },
  core: { label: "Core", color: "#FFD23F" },
  full: { label: "Full Body", color: "#EE4266" },
  cardio: { label: "Cardio", color: "#3BCEAC" },
};

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getDayName(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function persistData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Save failed:", e);
  }
}

export default function App() {
  const [data, setData] = useState(() => {
    const saved = loadData();
    if (saved) return saved;
    const initial = { exercises: DEFAULT_EXERCISES, completions: {} };
    persistData(initial);
    return initial;
  });

  const [view, setView] = useState("today");
  const [newExercise, setNewExercise] = useState({
    name: "", sets: 3, reps: 10, category: "upper", unit: "reps",
  });

  const saveData = useCallback((newData) => {
    setData(newData);
    persistData(newData);
  }, []);

  const today = getToday();
  const todayCompletions = data?.completions?.[today] || {};

  const toggleExercise = (exId) => {
    const updated = { ...data, completions: { ...data.completions } };
    if (!updated.completions[today]) updated.completions[today] = {};
    else updated.completions[today] = { ...updated.completions[today] };

    if (updated.completions[today][exId]) {
      delete updated.completions[today][exId];
    } else {
      updated.completions[today][exId] = Date.now();
    }
    saveData(updated);
  };

  const completedCount = Object.keys(todayCompletions).length;
  const totalCount = data?.exercises?.length || 0;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;
  const allDone = completedCount === totalCount && totalCount > 0;

  const calculateStreak = () => {
    if (!data?.completions) return 0;
    let streak = 0;
    const d = new Date();
    const todayKey = d.toISOString().split("T")[0];
    const todayDone =
      data.completions[todayKey] &&
      Object.keys(data.completions[todayKey]).length === data.exercises.length;

    if (todayDone) streak = 1;
    else {
      d.setDate(d.getDate() - 1);
      const yKey = d.toISOString().split("T")[0];
      if (
        !data.completions[yKey] ||
        Object.keys(data.completions[yKey]).length < data.exercises.length
      )
        return 0;
      streak = 1;
    }

    const start = todayDone ? new Date() : new Date(d);
    start.setDate(start.getDate() - 1);
    for (let i = 0; i < 365; i++) {
      const key = start.toISOString().split("T")[0];
      if (
        data.completions[key] &&
        Object.keys(data.completions[key]).length === data.exercises.length
      ) {
        streak++;
        start.setDate(start.getDate() - 1);
      } else break;
    }
    return streak;
  };

  const streak = calculateStreak();

  const addExercise = () => {
    if (!newExercise.name.trim()) return;
    const ex = { ...newExercise, id: generateId() };
    saveData({ ...data, exercises: [...data.exercises, ex] });
    setNewExercise({ name: "", sets: 3, reps: 10, category: "upper", unit: "reps" });
    setView("exercises");
  };

  const deleteExercise = (id) => {
    saveData({ ...data, exercises: data.exercises.filter((e) => e.id !== id) });
  };

  const resetToday = () => {
    const updated = { ...data, completions: { ...data.completions } };
    delete updated.completions[today];
    saveData(updated);
  };

  return (
    <div style={styles.container}>
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div>
            <h1 style={styles.title}>
              DAILY<span style={{ color: "#FF6B35" }}>GRIND</span>
            </h1>
            <p style={styles.date}>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
          <div style={styles.streakBadge}>
            <span style={styles.streakFire}>🔥</span>
            <span style={styles.streakNum}>{streak}</span>
            <span style={styles.streakLabel}>
              day{streak !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Progress Ring */}
        <div style={styles.progressSection}>
          <div style={styles.progressRing}>
            <svg viewBox="0 0 120 120" style={{ width: 100, height: 100 }}>
              <circle cx="60" cy="60" r="52" fill="none" stroke="#1a1a2e" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke={allDone ? "#00D4AA" : "#FF6B35"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${progress * 327} 327`}
                transform="rotate(-90 60 60)"
                style={{ transition: "stroke-dasharray 0.5s ease, stroke 0.3s ease" }}
              />
            </svg>
            <div style={styles.progressText}>
              <span style={styles.progressNum}>{completedCount}</span>
              <span style={styles.progressDenom}>/{totalCount}</span>
            </div>
          </div>
          <div style={styles.progressInfo}>
            <p style={styles.progressStatus}>
              {allDone ? "ALL DONE! 💪" : `${totalCount - completedCount} left today`}
            </p>
            {allDone && (
              <p style={{ color: "#00D4AA", fontSize: 13, fontFamily: "'DM Mono', monospace" }}>
                Great work, keep the streak going!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div style={styles.nav}>
        {[
          { key: "today", label: "Today", icon: "⚡" },
          { key: "exercises", label: "Exercises", icon: "📋" },
          { key: "history", label: "Week", icon: "📊" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setView(tab.key)}
            style={{
              ...styles.navBtn,
              ...(view === tab.key ? styles.navBtnActive : {}),
            }}
          >
            <span>{tab.icon}</span>
            <span style={styles.navLabel}>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={styles.content}>
        {view === "today" && (
          <div>
            {data.exercises.map((ex, i) => {
              const done = !!todayCompletions[ex.id];
              const cat = CATEGORIES[ex.category] || CATEGORIES.full;
              return (
                <div
                  key={ex.id}
                  onClick={() => toggleExercise(ex.id)}
                  style={{
                    ...styles.exerciseCard,
                    ...(done ? styles.exerciseCardDone : {}),
                    borderLeft: `3px solid ${done ? "#00D4AA" : cat.color}`,
                    cursor: "pointer",
                  }}
                >
                  <div>
                    <div
                      style={{
                        ...styles.checkbox,
                        ...(done ? styles.checkboxDone : {}),
                      }}
                    >
                      {done && "✓"}
                    </div>
                  </div>
                  <div style={styles.exerciseInfo}>
                    <span
                      style={{
                        ...styles.exerciseName,
                        textDecoration: done ? "line-through" : "none",
                        opacity: done ? 0.6 : 1,
                      }}
                    >
                      {ex.name}
                    </span>
                    <span style={styles.exerciseDetail}>
                      {ex.sets} × {ex.reps} {ex.unit || "reps"}
                    </span>
                  </div>
                  <span
                    style={{
                      ...styles.categoryTag,
                      background: cat.color + "20",
                      color: cat.color,
                    }}
                  >
                    {cat.label}
                  </span>
                </div>
              );
            })}
            {data.exercises.length === 0 && (
              <div style={styles.emptyState}>
                <p style={{ fontSize: 40, marginBottom: 12 }}>🏋️</p>
                <p style={{ color: "#888" }}>No exercises yet</p>
                <button onClick={() => setView("add")} style={styles.addBtnSmall}>
                  + Add your first exercise
                </button>
              </div>
            )}
            {data.exercises.length > 0 && (
              <button onClick={resetToday} style={styles.resetBtn}>
                Reset Today
              </button>
            )}
          </div>
        )}

        {view === "exercises" && (
          <div>
            {data.exercises.map((ex) => {
              const cat = CATEGORIES[ex.category] || CATEGORIES.full;
              return (
                <div key={ex.id} style={{ ...styles.exerciseCard, borderLeft: `3px solid ${cat.color}` }}>
                  <div style={styles.exerciseInfo}>
                    <span style={styles.exerciseName}>{ex.name}</span>
                    <span style={styles.exerciseDetail}>
                      {ex.sets} × {ex.reps} {ex.unit || "reps"} · {cat.label}
                    </span>
                  </div>
                  <button onClick={() => deleteExercise(ex.id)} style={styles.deleteBtn}>
                    ✕
                  </button>
                </div>
              );
            })}
            <button onClick={() => setView("add")} style={styles.addBtn}>
              + Add Exercise
            </button>
          </div>
        )}

        {view === "add" && (
          <div style={styles.addForm}>
            <h3 style={styles.formTitle}>New Exercise</h3>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Name</label>
              <input
                style={styles.input}
                placeholder="e.g. Pull-ups"
                value={newExercise.name}
                onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
              />
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ ...styles.inputGroup, flex: 1 }}>
                <label style={styles.label}>Sets</label>
                <input
                  style={styles.input}
                  type="number"
                  min={1}
                  value={newExercise.sets}
                  onChange={(e) =>
                    setNewExercise({ ...newExercise, sets: parseInt(e.target.value) || 1 })
                  }
                />
              </div>
              <div style={{ ...styles.inputGroup, flex: 1 }}>
                <label style={styles.label}>Reps</label>
                <input
                  style={styles.input}
                  type="number"
                  min={1}
                  value={newExercise.reps}
                  onChange={(e) =>
                    setNewExercise({ ...newExercise, reps: parseInt(e.target.value) || 1 })
                  }
                />
              </div>
              <div style={{ ...styles.inputGroup, flex: 1 }}>
                <label style={styles.label}>Unit</label>
                <select
                  style={styles.input}
                  value={newExercise.unit}
                  onChange={(e) => setNewExercise({ ...newExercise, unit: e.target.value })}
                >
                  <option value="reps">reps</option>
                  <option value="sec">sec</option>
                  <option value="min">min</option>
                  <option value="m">meters</option>
                </select>
              </div>
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Category</label>
              <div style={styles.categoryPicker}>
                {Object.entries(CATEGORIES).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => setNewExercise({ ...newExercise, category: key })}
                    style={{
                      ...styles.categoryOption,
                      background: newExercise.category === key ? val.color + "30" : "#1a1a2e",
                      borderColor: newExercise.category === key ? val.color : "#2a2a3e",
                      color: newExercise.category === key ? val.color : "#888",
                    }}
                  >
                    {val.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button onClick={() => setView("exercises")} style={styles.cancelBtn}>
                Cancel
              </button>
              <button onClick={addExercise} style={styles.saveBtn}>
                Save Exercise
              </button>
            </div>
          </div>
        )}

        {view === "history" && (
          <div>
            <h3 style={{ ...styles.formTitle, marginBottom: 16 }}>This Week</h3>
            <div style={styles.weekGrid}>
              {getLast7Days().map((day) => {
                const dayComps = data.completions?.[day] || {};
                const count = Object.keys(dayComps).length;
                const pct = totalCount > 0 ? count / totalCount : 0;
                const isToday = day === today;
                return (
                  <div key={day} style={styles.weekDay}>
                    <span
                      style={{
                        ...styles.weekDayLabel,
                        color: isToday ? "#FF6B35" : "#888",
                        fontWeight: isToday ? 600 : 400,
                      }}
                    >
                      {getDayName(day)}
                    </span>
                    <div style={styles.weekBar}>
                      <div
                        style={{
                          ...styles.weekBarFill,
                          height: `${Math.max(pct * 100, 4)}%`,
                          background: pct === 1 ? "#00D4AA" : pct > 0 ? "#FF6B35" : "#2a2a3e",
                        }}
                      />
                    </div>
                    <span
                      style={{
                        ...styles.weekDayCount,
                        color: pct === 1 ? "#00D4AA" : pct > 0 ? "#FF6B35" : "#555",
                      }}
                    >
                      {count}/{totalCount}
                    </span>
                  </div>
                );
              })}
            </div>
            <div style={styles.historyStats}>
              <div style={styles.statCard}>
                <span style={styles.statNum}>{streak}</span>
                <span style={styles.statLabel}>Current Streak</span>
              </div>
              <div style={styles.statCard}>
                <span style={styles.statNum}>
                  {
                    getLast7Days().filter((d) => {
                      const c = data.completions?.[d];
                      return c && Object.keys(c).length === totalCount;
                    }).length
                  }
                </span>
                <span style={styles.statLabel}>Perfect Days (7d)</span>
              </div>
              <div style={styles.statCard}>
                <span style={styles.statNum}>
                  {getLast7Days().reduce((sum, d) => {
                    const c = data.completions?.[d];
                    return sum + (c ? Object.keys(c).length : 0);
                  }, 0)}
                </span>
                <span style={styles.statLabel}>Total Done (7d)</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    fontFamily: "'Space Grotesk', sans-serif",
    background: "#0d0d1a",
    color: "#f0f0f0",
    minHeight: "100vh",
    maxWidth: 480,
    margin: "0 auto",
    position: "relative",
    WebkitFontSmoothing: "antialiased",
  },
  header: {
    background: "linear-gradient(180deg, #151528 0%, #0d0d1a 100%)",
    padding: "24px 20px 20px",
    paddingTop: "max(24px, env(safe-area-inset-top))",
    borderBottom: "1px solid #1a1a2e",
  },
  headerTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    letterSpacing: 3,
    margin: 0,
    color: "#fff",
  },
  date: {
    fontSize: 13,
    color: "#666",
    marginTop: 4,
    fontFamily: "'DM Mono', monospace",
  },
  streakBadge: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    background: "#1a1a2e",
    borderRadius: 12,
    padding: "8px 14px",
    border: "1px solid #2a2a3e",
  },
  streakFire: { fontSize: 18 },
  streakNum: { fontSize: 22, fontWeight: 700, color: "#FF6B35", lineHeight: 1.1 },
  streakLabel: {
    fontSize: 10,
    color: "#888",
    fontFamily: "'DM Mono', monospace",
    letterSpacing: 1,
  },
  progressSection: {
    display: "flex",
    alignItems: "center",
    gap: 20,
  },
  progressRing: {
    position: "relative",
    flexShrink: 0,
  },
  progressText: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    textAlign: "center",
  },
  progressNum: { fontSize: 28, fontWeight: 700, color: "#fff" },
  progressDenom: { fontSize: 16, color: "#555" },
  progressInfo: { flex: 1 },
  progressStatus: {
    fontSize: 16,
    fontWeight: 600,
    color: "#fff",
    margin: 0,
  },
  nav: {
    display: "flex",
    background: "#111122",
    borderBottom: "1px solid #1a1a2e",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  navBtn: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
    padding: "10px 0",
    background: "none",
    border: "none",
    color: "#555",
    cursor: "pointer",
    fontSize: 18,
    borderBottom: "2px solid transparent",
    transition: "all 0.2s",
  },
  navBtnActive: {
    color: "#FF6B35",
    borderBottomColor: "#FF6B35",
  },
  navLabel: {
    fontSize: 10,
    fontFamily: "'DM Mono', monospace",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  content: {
    padding: "16px 16px 100px",
  },
  exerciseCard: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "#111122",
    borderRadius: 10,
    padding: "14px 16px",
    marginBottom: 8,
    transition: "all 0.25s ease",
    borderLeft: "3px solid #FF6B35",
  },
  exerciseCardDone: {
    background: "#0a1a15",
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    border: "2px solid #333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    fontWeight: 700,
    color: "#00D4AA",
    transition: "all 0.2s",
  },
  checkboxDone: {
    background: "#00D4AA20",
    borderColor: "#00D4AA",
  },
  exerciseInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: 600,
    transition: "all 0.2s",
  },
  exerciseDetail: {
    fontSize: 12,
    color: "#666",
    fontFamily: "'DM Mono', monospace",
  },
  categoryTag: {
    fontSize: 10,
    padding: "3px 8px",
    borderRadius: 6,
    fontFamily: "'DM Mono', monospace",
    letterSpacing: 0.5,
    whiteSpace: "nowrap",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    color: "#555",
    cursor: "pointer",
    fontSize: 16,
    padding: "4px 8px",
    borderRadius: 6,
  },
  addBtn: {
    width: "100%",
    padding: 14,
    background: "#FF6B35",
    border: "none",
    borderRadius: 10,
    color: "#fff",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 8,
    fontFamily: "'Space Grotesk', sans-serif",
  },
  addBtnSmall: {
    padding: "10px 20px",
    background: "#FF6B35",
    border: "none",
    borderRadius: 8,
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 12,
    fontFamily: "'Space Grotesk', sans-serif",
  },
  resetBtn: {
    width: "100%",
    padding: 12,
    background: "none",
    border: "1px solid #2a2a3e",
    borderRadius: 10,
    color: "#555",
    fontSize: 13,
    cursor: "pointer",
    marginTop: 12,
    fontFamily: "'DM Mono', monospace",
    letterSpacing: 1,
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
  },
  addForm: {
    background: "#111122",
    borderRadius: 12,
    padding: 20,
    border: "1px solid #1a1a2e",
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 600,
    margin: "0 0 16px",
    color: "#fff",
    letterSpacing: 1,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    display: "block",
    fontSize: 11,
    color: "#888",
    marginBottom: 6,
    fontFamily: "'DM Mono', monospace",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    background: "#0d0d1a",
    border: "1px solid #2a2a3e",
    borderRadius: 8,
    color: "#fff",
    fontSize: 14,
    fontFamily: "'Space Grotesk', sans-serif",
    outline: "none",
    boxSizing: "border-box",
  },
  categoryPicker: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryOption: {
    padding: "6px 12px",
    borderRadius: 8,
    border: "1px solid #2a2a3e",
    cursor: "pointer",
    fontSize: 12,
    fontFamily: "'DM Mono', monospace",
    transition: "all 0.2s",
    background: "#1a1a2e",
  },
  cancelBtn: {
    flex: 1,
    padding: 12,
    background: "none",
    border: "1px solid #2a2a3e",
    borderRadius: 10,
    color: "#888",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "'Space Grotesk', sans-serif",
  },
  saveBtn: {
    flex: 2,
    padding: 12,
    background: "#FF6B35",
    border: "none",
    borderRadius: 10,
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'Space Grotesk', sans-serif",
  },
  weekGrid: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 24,
  },
  weekDay: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  weekDayLabel: {
    fontSize: 11,
    fontFamily: "'DM Mono', monospace",
    letterSpacing: 1,
  },
  weekBar: {
    width: "100%",
    height: 80,
    background: "#1a1a2e",
    borderRadius: 6,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-end",
  },
  weekBarFill: {
    width: "100%",
    borderRadius: 6,
    transition: "height 0.5s ease",
    minHeight: 3,
  },
  weekDayCount: {
    fontSize: 10,
    fontFamily: "'DM Mono', monospace",
  },
  historyStats: {
    display: "flex",
    gap: 10,
  },
  statCard: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    background: "#111122",
    borderRadius: 10,
    padding: "16px 8px",
    border: "1px solid #1a1a2e",
  },
  statNum: {
    fontSize: 24,
    fontWeight: 700,
    color: "#FF6B35",
  },
  statLabel: {
    fontSize: 10,
    color: "#888",
    fontFamily: "'DM Mono', monospace",
    textAlign: "center",
    marginTop: 4,
    letterSpacing: 0.5,
  },
};
