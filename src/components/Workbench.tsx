"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Database } from "sql.js";
import { ERROR_DEMO_SQL, LESSONS, type Lesson } from "@/lib/curriculum";
import { createDb, getSchema, runQuery, type QueryResult, type TableSchema } from "@/lib/sql";

const STORAGE_KEY = "sql_workbench_done_v1";

export function Workbench() {
  const dbRef = useRef<Database | null>(null);
  const [ready, setReady] = useState(false);
  const [initErr, setInitErr] = useState<string | null>(null);
  const [schema, setSchema] = useState<TableSchema[]>([]);
  const [lesson, setLesson] = useState<Lesson>(LESSONS[0]);
  const [sql, setSql] = useState(LESSONS[0].sql);
  const [res, setRes] = useState<QueryResult | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [tab, setTab] = useState<"lessons" | "schema">("lessons");
  const [showSolution, setShowSolution] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  const boot = useCallback(async (query?: string) => {
    try {
      setReady(false);
      setInitErr(null);
      dbRef.current?.close();
      const db = await createDb();
      dbRef.current = db;
      const s = getSchema(db);
      setSchema(s);
      setReady(true);
      setRes(query ? runQuery(db, query, s) : null);
    } catch (e) {
      setInitErr(e instanceof Error ? e.message : "Failed to load SQLite WASM");
    }
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) setDone(saved);
    } catch {
      // ignore localStorage errors
    }
    boot(LESSONS[0].sql);
    return () => dbRef.current?.close();
  }, [boot]);

  const exec = useCallback(
    (query = sql) => {
      const db = dbRef.current;
      if (!db) return;
      const current = getSchema(db);
      setRes(runQuery(db, query, current));
      setSchema(getSchema(db));
    },
    [sql]
  );

  const pickLesson = (l: Lesson) => {
    setLesson(l);
    setSql(l.sql);
    setShowSolution(false);
    exec(l.sql);
  };

  const toggleDone = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const exportCsv = () => {
    if (!res?.ok || !res.results.length) return;
    const { columns, values } = res.results[res.results.length - 1];
    const esc = (v: unknown) => {
      if (v == null) return "";
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [columns.map(esc).join(","), ...values.map((r) => r.map(esc).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "results.csv";
    a.click();
  };

  if (initErr) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-primary p-6 text-slate-200">
        <div className="max-w-md rounded-xl border border-rose-500/40 bg-rose-950/30 p-5 text-center space-y-3">
          <p className="font-semibold text-rose-300">SQLite Engine Error</p>
          <p className="text-xs text-slate-300">{initErr}</p>
          {/* sql.js caches a failed load, so only a page reload can retry it */}
          <button onClick={() => window.location.reload()} className="rounded bg-rose-600 px-3 py-1.5 text-xs font-medium text-white">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-bg-primary text-slate-100">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border-subtle bg-bg-secondary px-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded bg-sky-600 px-2 py-0.5 font-mono text-xs font-bold text-white">SQL</span>
          <h1 className="text-sm font-bold text-white">SQL Workbench</h1>
          <span className="hidden sm:inline text-xs text-slate-400">Beginner → Expert</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setSql(ERROR_DEMO_SQL); exec(ERROR_DEMO_SQL); }}
            className="rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/20"
          >
            Test Error Coach
          </button>
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${ready ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-amber-500/30 text-amber-300"}`}>
            {ready ? "NovaTech DB Ready" : "Loading..."}
          </span>
          <button
            type="button"
            onClick={() => boot()}
            className="rounded border border-border-subtle bg-bg-tertiary px-2.5 py-1 text-xs text-slate-300 hover:text-white"
          >
            Reset DB
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
        <aside className="flex h-44 w-full shrink-0 flex-col border-b md:h-auto md:w-72 md:border-b-0 md:border-r border-border-subtle bg-bg-secondary">
          <div className="flex gap-1 border-b border-border-subtle p-1.5">
            <button
              type="button"
              onClick={() => setTab("lessons")}
              className={`flex-1 rounded py-1.5 text-xs font-medium ${tab === "lessons" ? "bg-bg-elevated text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              Lessons ({done.length}/{LESSONS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("schema")}
              className={`flex-1 rounded py-1.5 text-xs font-medium ${tab === "schema" ? "bg-bg-elevated text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              Schema ({schema.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {tab === "lessons"
              ? LESSONS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => pickLesson(l)}
                    className={`w-full rounded-lg border p-2.5 text-left transition ${
                      l.id === lesson.id
                        ? "border-sky-500/50 bg-sky-500/10"
                        : "border-border-subtle bg-bg-tertiary/40 hover:bg-bg-tertiary"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-100 truncate">{l.title}</span>
                      {done.includes(l.id) && <span className="text-xs text-emerald-400">✓</span>}
                    </div>
                    <span className="mt-1 inline-block rounded bg-bg-primary px-1.5 py-0.5 text-[10px] text-sky-300">
                      {l.level}
                    </span>
                  </button>
                ))
              : schema.map((t) => (
                  <div key={t.name} className="rounded-lg border border-border-subtle bg-bg-tertiary/40 p-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-emerald-400">
                        {t.name} <span className="text-slate-500">({t.rowCount})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const q = `SELECT * FROM ${t.name} LIMIT 25;`;
                          setSql(q);
                          exec(q);
                        }}
                        className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] text-sky-300 hover:bg-sky-500/25"
                      >
                        Preview
                      </button>
                    </div>
                    <div className="mt-1.5 space-y-0.5 border-t border-border-subtle/60 pt-1">
                      {t.columns.map((c) => (
                        <div key={c.name} className="flex justify-between font-mono text-[11px] text-slate-300">
                          <span>{c.pk ? "🔑 " : ""}{c.name}</span>
                          <span className="text-slate-500">{c.type}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col md:overflow-hidden">
          <section className="shrink-0 border-b border-border-subtle bg-bg-secondary/70 px-4 py-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                  {lesson.level}
                </span>
                <h2 className="text-sm font-semibold text-white">{lesson.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleDone(lesson.id)}
                className={`rounded border px-2.5 py-1 text-xs ${
                  done.includes(lesson.id)
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-border-subtle bg-bg-tertiary text-slate-300"
                }`}
              >
                {done.includes(lesson.id) ? "Completed ✓" : "Mark Complete"}
              </button>
            </div>

            <div className="grid gap-2 lg:grid-cols-2">
              <pre className="rounded border border-border-subtle bg-bg-primary p-2 font-mono text-[11px] text-sky-300 overflow-x-auto">
                {lesson.syntax}
              </pre>
              <div className="flex items-center justify-between gap-2 rounded border border-violet-500/25 bg-violet-500/5 p-2 text-xs text-slate-200">
                <span><strong>Challenge:</strong> {lesson.prompt}</span>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowSolution((v) => !v)}
                    className="rounded border border-violet-500/30 bg-violet-500/15 px-2 py-1 text-[11px] text-violet-200"
                  >
                    {showSolution ? "Hide" : "Solution"}
                  </button>
                  {showSolution && (
                    <button
                      type="button"
                      onClick={() => { setSql(lesson.solution); exec(lesson.solution); }}
                      className="rounded bg-violet-600 px-2 py-1 text-[11px] text-white"
                    >
                      Run
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          <div className="flex h-[42%] min-h-[160px] flex-col border-b border-border-subtle">
            <div className="flex items-center justify-between border-b border-border-subtle bg-bg-tertiary/60 px-3 py-1.5">
              <span className="font-mono text-[11px] text-slate-400">query.sql (⌘/Ctrl + Enter to run)</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSql("")}
                  className="rounded border border-border-subtle bg-bg-primary px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                >
                  Clear
                </button>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => exec()}
                  className="rounded bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
                >
                  Run Query
                </button>
              </div>
            </div>
            <textarea
              aria-label="SQL Query Editor"
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  exec();
                } else if (e.key === "Tab") {
                  e.preventDefault();
                  const s = e.currentTarget.selectionStart;
                  const end = e.currentTarget.selectionEnd;
                  setSql(sql.slice(0, s) + "  " + sql.slice(end));
                }
              }}
              spellCheck={false}
              className="flex-1 w-full resize-none bg-bg-primary p-3 font-mono text-sm text-slate-100 outline-none leading-relaxed"
            />
          </div>

          <section className="flex-1 overflow-auto bg-bg-secondary p-3">
            {!res ? (
              <p className="text-xs text-slate-500">Run a query to see results or syntax diagnostics.</p>
            ) : res.ok ? (
              res.results.length === 0 ? (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                  Executed in {res.ms} ms. {res.modified} row(s) modified.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{res.results[res.results.length - 1].values.length} row(s) • {res.ms} ms</span>
                    <button
                      type="button"
                      onClick={exportCsv}
                      className="rounded border border-border-subtle bg-bg-tertiary px-2 py-0.5 text-[11px] text-slate-200 hover:text-white"
                    >
                      Export CSV
                    </button>
                  </div>
                  {res.results.map((r, i) => (
                    <div key={i} className="overflow-x-auto rounded-lg border border-border-subtle bg-bg-primary">
                      <table className="w-full border-collapse text-left font-mono text-xs">
                        <thead>
                          <tr className="border-b border-border-subtle bg-bg-tertiary/60 text-sky-300">
                            {r.columns.map((c, j) => (
                              <th key={j} className="whitespace-nowrap px-3 py-2">{c}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle/50">
                          {r.values.map((row, ri) => (
                            <tr key={ri} className="hover:bg-bg-tertiary/30">
                              {row.map((cell, ci) => (
                                <td key={ci} className="whitespace-nowrap px-3 py-1.5 text-slate-200">
                                  {cell === null ? <span className="italic text-slate-500">NULL</span> : String(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="space-y-2.5 rounded-xl border border-rose-500/40 bg-rose-950/25 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-rose-300">
                    {res.diagnostic.title}
                    {res.diagnostic.line ? ` (Line ${res.diagnostic.line})` : ""}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowRaw((v) => !v)}
                    className="rounded border border-border-subtle bg-bg-tertiary px-2 py-0.5 text-[11px] text-slate-300"
                  >
                    {showRaw ? "Hide Raw" : "Raw Error"}
                  </button>
                </div>
                {showRaw && <pre className="rounded bg-black/40 p-2 font-mono text-rose-300">{res.diagnostic.rawError}</pre>}
                <p className="text-slate-200">{res.diagnostic.explanation}</p>
                <ul className="list-disc pl-5 text-amber-200 space-y-1">
                  {res.diagnostic.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
                <div className="rounded border border-border-subtle bg-bg-primary p-2.5">
                  <div className="mb-1 flex items-center justify-between text-sky-300 font-semibold">
                    <span>Correct Syntax Example</span>
                    <button
                      type="button"
                      onClick={() => { setSql(res.diagnostic.example); exec(res.diagnostic.example); }}
                      className="rounded bg-sky-500/20 px-2 py-0.5 text-[11px] text-sky-200"
                    >
                      Try This Syntax
                    </button>
                  </div>
                  <pre className="font-mono text-emerald-300 overflow-x-auto">{res.diagnostic.example}</pre>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
