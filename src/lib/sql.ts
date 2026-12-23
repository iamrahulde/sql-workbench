import initSqlJs, { type Database, type QueryExecResult, type SqlJsStatic } from "sql.js";
import { SEED_SQL } from "./curriculum";

export interface TableSchema {
  name: string;
  type: "table" | "view";
  columns: { name: string; type: string; pk: boolean }[];
  rowCount: number;
}

export interface SqlDiagnostic {
  rawError: string;
  title: string;
  explanation: string;
  line?: number;
  token?: string;
  suggestions: string[];
  example: string;
}

export type QueryResult =
  | { ok: true; ms: number; results: QueryExecResult[]; modified: number }
  | { ok: false; ms: number; diagnostic: SqlDiagnostic };

const TYPOS: Record<string, string> = {
  SELEC: "SELECT", SELCT: "SELECT", SLECT: "SELECT", FORM: "FROM", FRMO: "FROM",
  WHER: "WHERE", WHRE: "WHERE", GROPU: "GROUP", ORDR: "ORDER", ODER: "ORDER",
  LIMT: "LIMIT", DISTINT: "DISTINCT", JION: "JOIN", HAVNG: "HAVING",
  UPATE: "UPDATE", DELTE: "DELETE", INSRT: "INSERT", VALUS: "VALUES", TABEL: "TABLE",
};

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

const closest = (target: string, list: string[], max = 3) =>
  list
    .map((c) => ({ c, d: levenshtein(target.toLowerCase(), c.toLowerCase()) }))
    .filter((x) => x.d <= max)
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .map((x) => x.c);

const lineOf = (sql: string, token?: string) => {
  if (!token) return undefined;
  const idx = sql.split("\n").findIndex((l) => l.toLowerCase().includes(token.toLowerCase()));
  return idx >= 0 ? idx + 1 : undefined;
};

export function diagnoseSqlError(rawError: string, sql: string, schema: TableSchema[]): SqlDiagnostic {
  const tables = schema.map((t) => t.name);
  const cols = Array.from(new Set(schema.flatMap((t) => t.columns.map((c) => c.name))));

  const noTable = rawError.match(/no such table:\s*([^\s;]+)/i);
  if (noTable) {
    const match = closest(noTable[1], tables, 4);
    return {
      rawError,
      title: `Unknown Table: "${noTable[1]}"`,
      explanation: `Table "${noTable[1]}" does not exist in this database.`,
      token: noTable[1],
      line: lineOf(sql, noTable[1]),
      suggestions: [
        ...(match.length ? [`Did you mean: ${match.map((m) => `\`${m}\``).join(" or ")}?`] : []),
        `Available tables: ${tables.join(", ")}`,
      ],
      example: `SELECT * FROM ${match[0] || "employees"} LIMIT 10;`,
    };
  }

  const noCol = rawError.match(/no such column:\s*([^\s;]+)/i);
  if (noCol) {
    const bad = noCol[1].split(".").pop() || noCol[1];
    const match = closest(bad, cols, 3);
    return {
      rawError,
      title: `Unknown Column: "${noCol[1]}"`,
      explanation: `Column "${noCol[1]}" was not found in the tables listed in FROM / JOIN.`,
      token: noCol[1],
      line: lineOf(sql, noCol[1]),
      suggestions: [
        ...(match.length ? [`Did you mean: ${match.map((m) => `\`${m}\``).join(" or ")}?`] : []),
        `If "${bad}" is a text value, wrap it in single quotes: '${bad}'.`,
      ],
      example: `SELECT ${match[0] || "first_name, salary"} FROM employees;`,
    };
  }

  const ambig = rawError.match(/ambiguous column name:\s*([^\s;]+)/i);
  if (ambig) {
    return {
      rawError,
      title: `Ambiguous Column: "${ambig[1]}"`,
      explanation: `Multiple joined tables share "${ambig[1]}". Prefix it with a table alias (e.g. \`e.${ambig[1]}\`).`,
      token: ambig[1],
      line: lineOf(sql, ambig[1]),
      suggestions: [`Qualify with table alias: \`e.${ambig[1]}\` or \`d.${ambig[1]}\`.`],
      example: `SELECT e.id, e.first_name, d.name FROM employees e JOIN departments d ON e.department_id = d.id;`,
    };
  }

  if (/misuse of aggregate/i.test(rawError)) {
    return {
      rawError,
      title: "Aggregate in Wrong Clause",
      explanation: "COUNT/SUM/AVG cannot be used inside WHERE. Use HAVING after GROUP BY.",
      line: lineOf(sql, "WHERE"),
      suggestions: ["Move aggregate conditions from `WHERE` to `HAVING` after `GROUP BY`."],
      example: `SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) >= 2;`,
    };
  }

  if (/constraint failed/i.test(rawError)) {
    return {
      rawError,
      title: "Constraint Failed",
      explanation: "INSERT or UPDATE violated a PRIMARY KEY, UNIQUE, CHECK, or FOREIGN KEY rule.",
      suggestions: ["Use a unique ID/email and ensure referenced foreign keys exist."],
      example: `INSERT INTO products VALUES (99, 'USB-C Hub', 'Accessories', 49, 20, 25);`,
    };
  }

  const typoHits: string[] = [];
  let typoLine: number | undefined;
  let typoTok: string | undefined;
  sql.split("\n").forEach((ln, i) => {
    for (const tok of ln.replace(/--.*$/, "").match(/[A-Za-z_]+/g) || []) {
      const fix = TYPOS[tok.toUpperCase()];
      if (fix) {
        typoHits.push(`Line ${i + 1}: \`${tok}\` -> \`${fix}\``);
        if (!typoLine) {
          typoLine = i + 1;
          typoTok = tok;
        }
      }
    }
  });

  const quotes = (sql.match(/'/g) || []).length;
  const openParens = (sql.match(/\(/g) || []).length - (sql.match(/\)/g) || []).length;
  const near = rawError.match(/near "([^"]+)":\s*syntax error/i)?.[1];

  return {
    rawError,
    title: near ? `Syntax Error near "${near}"` : "SQL Syntax Error",
    explanation: typoHits.length
      ? "Misspelled SQL keyword detected."
      : quotes % 2 !== 0
      ? "Unclosed single quote (')."
      : openParens !== 0
      ? "Unbalanced parentheses ( or )."
      : `Could not parse SQL near "${near || "query"}".`,
    token: typoTok || near,
    line: typoLine || lineOf(sql, near),
    suggestions: typoHits.length
      ? typoHits
      : ["Check clause order: SELECT -> FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT."],
    example: `SELECT column1, column2\nFROM table_name\nWHERE condition\nORDER BY column1 DESC\nLIMIT 10;`,
  };
}

let sqlJsPromise: Promise<SqlJsStatic> | null = null;
const getSqlJs = () => (sqlJsPromise ??= initSqlJs({ locateFile: () => "/sql-wasm.wasm" }));

export async function createDb(): Promise<Database> {
  const SQL = await getSqlJs();
  const db = new SQL.Database();
  db.run(SEED_SQL);
  return db;
}

export function getSchema(db: Database): TableSchema[] {
  const res = db.exec(
    "SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY type, name;"
  );
  if (!res.length) return [];
  return res[0].values.map(([rawName, rawType]) => {
    const name = String(rawName);
    const safe = name.replace(/"/g, '""');
    const cols = db.exec(`PRAGMA table_info("${safe}");`)[0]?.values.map((c) => ({
      name: String(c[1]),
      type: String(c[2] || "ANY"),
      pk: Number(c[5]) > 0,
    })) || [];
    let rowCount = 0;
    try {
      rowCount = Number(db.exec(`SELECT COUNT(*) FROM "${safe}";`)[0]?.values[0]?.[0] ?? 0);
    } catch {
      rowCount = 0;
    }
    return { name, type: rawType === "view" ? "view" : "table", columns: cols, rowCount };
  });
}

export function runQuery(db: Database, sql: string, schema: TableSchema[]): QueryResult {
  const trimmed = sql.trim();
  if (!trimmed) {
    return {
      ok: false,
      ms: 0,
      diagnostic: {
        rawError: "Empty query",
        title: "No SQL Entered",
        explanation: "Type a SQL query or pick a lesson on the left.",
        suggestions: ["Try: SELECT * FROM employees LIMIT 10;"],
        example: "SELECT * FROM employees LIMIT 10;",
      },
    };
  }
  const t0 = performance.now();
  try {
    const results = db.exec(trimmed);
    return {
      ok: true,
      ms: Math.max(0.1, Number((performance.now() - t0).toFixed(2))),
      results,
      modified: db.getRowsModified(),
    };
  } catch (e) {
    return {
      ok: false,
      ms: Math.max(0.1, Number((performance.now() - t0).toFixed(2))),
      diagnostic: diagnoseSqlError(e instanceof Error ? e.message : String(e), trimmed, schema),
    };
  }
}
