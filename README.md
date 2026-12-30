# 🛡️ SQLi Lab — Interactive SQL Injection Playground (ES / EN)

**Español:** Playground educativo interactivo de **SQL Injection** (Modo Atacante y Modo Defensor) que corre **100% en el navegador** usando **SQLite WebAssembly (`sql.js`)**. Sin servidores, sin backend, sin riesgo real y con interfaz bilingüe (**ES / EN**).

**English:** Interactive educational **SQL Injection** playground (Attacker & Defender modes) running **100% client-side** on **SQLite WebAssembly (`sql.js`)**. Zero backend, zero risk, instant database reset, and bilingual UI (**ES / EN**).

---

## ✨ Features / Características

- **Real SQLite Engine in the Browser (`sql.js` / WASM):** Every query executes against a real in-memory SQLite database. Reset anytime with 1 click.
- **Attacker vs. Defender Toggle:** Test a payload in **Vulnerable Mode** (string concatenation), then flip to **Secure Mode** (Prepared Statements) to see how parameterized queries neutralize it.
- **X-Ray Live SQL Inspector:** Highlights injected input in real time and displays bound `?` parameters in Secure Mode.
- **Code Comparison (Node.js & Python):** Side-by-side vulnerable vs. secure backend examples.
- **Live Database Inspector:** Inspect the actual `users` and `products` tables in real time.
- **6 Progressive Levels:**
  1. **Login Bypass** (`' OR '1'='1' --`)
  2. **Admin Takeover** (`admin' --`)
  3. **UNION SELECT Extraction** (dumping hidden tables from a search bar)
  4. **Boolean-Based Blind SQLi** (extracting secrets via True/False oracle without printed rows)
  5. **Stacked Queries** (privilege escalation with `; UPDATE ...`)
  6. **Defender Mode** (3 code-audit challenges to fix vulnerable queries)
- **Bilingual UI:** Switch seamlessly between **Español (ES)** and **English (EN)**.
- **Ultra-simple stack:** Pure HTML5, CSS3, and ES Modules JavaScript — **zero build step required**.

---

## 🚀 Run Locally / Ejecutar en local

Because ES Modules and WebAssembly require HTTP (not `file://`), start any lightweight static server in this folder:

```bash
# Option 1: Python (built-in)
python -m http.server 8080

# Option 2: Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

---

## 🌐 Free Public Deployment / Publicarlo gratis (para LinkedIn)

Since there is no backend or build step, you can publish it in under 2 minutes:

- **GitHub Pages:** Push this folder to a public GitHub repository → `Settings` → `Pages` → Deploy from `main` branch (`/root`).
- **Vercel / Netlify / Cloudflare Pages:** Drag and drop the folder or connect the GitHub repo (no build command needed, publish directory `.`).

---

## ⚠️ Disclaimer / Aviso

Built strictly for educational purposes to teach secure coding and database security best practices.
