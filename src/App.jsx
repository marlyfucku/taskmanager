
import React, { useEffect, useState, useMemo } from "react";
import "./styles.css";

const todayISO = () => new Date().toISOString().split("T")[0];

function useLocalStorage(key, init) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : init;
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
}

export default function App() {
  const [tasks, setTasks] = useLocalStorage("tasks", []);
  const [theme, setTheme] = useLocalStorage("theme", "light");
  const [text, setText] = useState("");
  const [tagsStr, setTagsStr] = useState("");
  const [deadline, setDeadline] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  }, [theme]);

  const addTask = () => {
    const t = text.trim();
    if (!t) return;

    const newTask = {
      id: Date.now(),
      text: t,
      tags: tagsStr.split(",").map((x) => x.trim()).filter(Boolean),
      deadline: deadline || null,
    };

    setTasks((prev) => [...prev, newTask]);
    setText("");
    setTagsStr("");
    setDeadline("");
  };

  const update = (id, patch) =>
    setTasks((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const remove = (id) => setTasks((prev) => prev.filter((x) => x.id !== id));

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return tasks
      .filter((t) => {
        if (!q) return true;
        return (
          t.text.toLowerCase().includes(q) ||
          t.tags.join(" ").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
        if (a.deadline) return -1;
        if (b.deadline) return 1;
        return b.id - a.id;
      });
  }, [tasks, query]);

  const today = todayISO();

  return (
    <div className="app-container">
      <div className="app-wrapper">
        <div className="app-header">
          <h1>Task Manager</h1>
          <div className="header-buttons">
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="btn-switch"
            >
              {theme === "light" ? "🌞 Светлая" : "🌙 Тёмная"}
            </button>

            <button
              onClick={() => {
                if (confirm("Очистить все задачи?")) setTasks([]);
              }}
              className="btn-clear"
            >
              Очистить
            </button>
          </div>
        </div>

        <div className="task-input-card">
          <div className="task-grid">
            <div className="col-span-2">
              <label>Задача</label>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="input-field"
                placeholder="Что нужно сделать?"
              />
            </div>

            <div>
              <label>Дедлайн</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="col-span-2">
              <label>Теги (через запятую)</label>
              <input
                value={tagsStr}
                onChange={(e) => setTagsStr(e.target.value)}
                className="input-field"
                placeholder="work, urgent"
              />
            </div>

            <div className="add-row">
              <button onClick={addTask} className="btn-add">Добавить</button>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск..."
                className="search-input"
              />
            </div>
          </div>

          <div className="tag-filter">
            <span>Фильтр по тегам:</span>
            {Array.from(new Set(tasks.flatMap((t) => t.tags))).map((tag) => (
              <button key={tag} className="tag-button">
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="task-list">
          {filtered.length === 0 && <div className="empty">Нет задач</div>}

          {filtered.map((task) => {
            const overdue = task.deadline && task.deadline < today;
            return (
              <div
                key={task.id}
                className={`task-item ${overdue ? "task-overdue" : ""}`}
              >
                <div className="task-left">
                  <input
                    className="task-title"
                    value={task.text}
                    onChange={(e) => update(task.id, { text: e.target.value })}
                  />

                  <div className="tag-list">
                    {task.tags.map((t) => (
                      <span key={t} className="tag-pill">{t}</span>
                    ))}
                  </div>
                </div>

                <div className="task-right">
                  <input
                    type="date"
                    value={task.deadline || ""}
                    onChange={(e) => update(task.id, { deadline: e.target.value })}
                    className="deadline-input"
                  />

                  <div className="task-buttons">
                    <button
                      onClick={() => {
                        const newTag = prompt("Добавить тег", "");
                        if (newTag)
                          update(task.id, {
                            tags: Array.from(
                              new Set([...(task.tags || []), newTag.trim()])
                            ),
                          });
                      }}
                      className="btn-small"
                    >
                      +Тег
                    </button>

                    <button
                      onClick={() => remove(task.id)}
                      className="btn-delete"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}



