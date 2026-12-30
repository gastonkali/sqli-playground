// SQLite WebAssembly (sql.js) in-browser database engine

const SQL_WASM_CDN = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/";

let SQL = null;
let db = null;

const SEED_SQL = `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT NOT NULL,
  secret_note TEXT NOT NULL
);

INSERT INTO users (id, username, password, role, email, secret_note) VALUES
  (1, 'admin', 'Sup3rS3cr3t!2026', 'admin', 'admin@acme.local', 'FLAG{admin_vault_key_991}'),
  (2, 'sofia', 'coffee_lover_42', 'analyst', 'sofia@acme.local', 'Q4 security audit draft'),
  (3, 'lucas', 'qwerty1234', 'user', 'lucas@acme.local', 'Remember to rotate API keys');

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL
);

INSERT INTO products (id, name, category, price) VALUES
  (1, 'Firewall Pro X1', 'Hardware', 299.99),
  (2, 'YubiKey Security Token', 'Auth', 55.00),
  (3, 'Encrypted SSD 1TB', 'Storage', 149.50),
  (4, 'Privacy Screen Filter', 'Accessory', 34.90);
`;

export async function initDb() {
  if (!SQL) {
    if (typeof window.initSqlJs !== "function") {
      throw new Error("sql.js failed to load from CDN.");
    }
    SQL = await window.initSqlJs({
      locateFile: (file) => `${SQL_WASM_CDN}${file}`,
    });
  }
  resetDb();
}

export function resetDb() {
  if (db) {
    db.close();
  }
  db = new SQL.Database();
  db.run(SEED_SQL);
}

/**
 * Intentionally executes raw SQL string (Vulnerable mode).
 */
export function execVulnerable(sql) {
  if (!db) throw new Error("Database not initialized");
  const results = db.exec(sql);
  if (!results || results.length === 0) {
    return { columns: [], rows: [] };
  }
  // Return the last result set with rows, or the first one
  const res = results[results.length - 1];
  const rows = res.values.map((vals) => {
    const obj = {};
    res.columns.forEach((col, i) => {
      obj[col] = vals[i];
    });
    return obj;
  });
  return { columns: res.columns, rows };
}

/**
 * Executes a parameterized Prepared Statement (Secure mode).
 */
export function execSecure(sql, params = []) {
  if (!db) throw new Error("Database not initialized");
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const columns = stmt.getColumnNames();
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    return { columns, rows };
  } finally {
    stmt.free();
  }
}

/**
 * Inspects all current tables in SQLite for the Live Database tab.
 */
export function getTableDump() {
  if (!db) return [];
  const tablesRes = db.exec(
    "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
  );
  if (!tablesRes.length) return [];

  const tableNames = tablesRes[0].values.map((v) => v[0]);
  return tableNames.map((name) => {
    try {
      const res = db.exec(`SELECT * FROM "${name}" LIMIT 50;`);
      if (!res.length) {
        return { name, columns: [], rows: [] };
      }
      return {
        name,
        columns: res[0].columns,
        rows: res[0].values,
      };
    } catch {
      return { name, columns: [], rows: [] };
    }
  });
}
