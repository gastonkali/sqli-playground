import { initDb, resetDb, execVulnerable, execSecure, getTableDump } from "./db.js";
import { translations, getInitialLang } from "./i18n.js";
import { levels } from "./levels.js";

const state = {
  lang: getInitialLang(),
  levelIndex: 0,
  mode: "vulnerable", // 'vulnerable' | 'secure'
  codeLang: "js", // 'js' | 'py'
  activeTab: "query",
  hintVisible: false,
  completed: new Set(JSON.parse(localStorage.getItem("sqli_lab_completed") || "[]")),
  // Current form values per level
  inputs: {
    username: "",
    password: "",
    query: "",
  },
  // Defender mode state (Level 4)
  defenderStep: 0,
  defenderSelected: null,
  defenderPassedSteps: new Set(),
};

// DOM References
const el = {
  levelNav: document.getElementById("level-nav"),
  levelTag: document.getElementById("level-tag"),
  levelTitle: document.getElementById("level-title"),
  missionDesc: document.getElementById("mission-desc"),
  hintBox: document.getElementById("hint-box"),
  btnHint: document.getElementById("btn-hint"),
  btnAutofill: document.getElementById("btn-autofill"),
  modeToggleWrapper: document.getElementById("mode-toggle-wrapper"),
  btnModeVuln: document.getElementById("btn-mode-vuln"),
  btnModeSecure: document.getElementById("btn-mode-secure"),
  appStage: document.getElementById("app-stage"),
  resultBox: document.getElementById("result-box"),
  xrayBadge: document.getElementById("xray-mode-badge"),
  liveSql: document.getElementById("live-sql"),
  paramsCard: document.getElementById("params-card"),
  liveParams: document.getElementById("live-params"),
  xrayExplanation: document.getElementById("xray-explanation"),
  codeVuln: document.getElementById("code-vuln"),
  codeSecure: document.getElementById("code-secure"),
  dbTables: document.getElementById("db-tables"),
  progressCount: document.getElementById("progress-count"),
  btnResetDb: document.getElementById("btn-reset-db"),
};

function t(key) {
  return translations[state.lang][key] || key;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function currentLevel() {
  return levels[state.levelIndex];
}

function saveProgress() {
  localStorage.setItem("sqli_lab_completed", JSON.stringify([...state.completed]));
  el.progressCount.textContent = `${state.completed.size}/${levels.length}`;
}

function markCompleted(levelId) {
  state.completed.add(levelId);
  saveProgress();
  renderLevelNav();
}

/* -------------------- i18n Rendering -------------------- */
function applyLanguage() {
  document.documentElement.lang = state.lang;
  localStorage.setItem("sqli_lab_lang", state.lang);

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === state.lang);
  });

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (translations[state.lang][key]) {
      node.textContent = translations[state.lang][key];
    }
  });

  renderLevelNav();
  renderLevel();
  renderDbInspector();
}

/* -------------------- Level Navigation -------------------- */
function renderLevelNav() {
  el.levelNav.innerHTML = levels
    .map((lvl, idx) => {
      const done = state.completed.has(lvl.id);
      const active = idx === state.levelIndex;
      return `
        <button
          class="level-pill ${active ? "active" : ""} ${done ? "completed" : ""}"
          data-level-index="${idx}"
          type="button"
        >
          <span class="level-check">${done ? "✓" : lvl.number}</span>
          <span>${escapeHtml(lvl.title[state.lang])}</span>
        </button>
      `;
    })
    .join("");

  el.levelNav.querySelectorAll(".level-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.levelIndex = Number(btn.dataset.levelIndex);
      state.hintVisible = false;
      state.inputs = { username: "", password: "", query: "" };
      state.defenderSelected = null;
      hideResult();
      renderLevelNav();
      renderLevel();
    });
  });
}

/* -------------------- Main Level Renderer -------------------- */
function renderLevel() {
  const lvl = currentLevel();
  const isDefender = lvl.type === "defender";

  el.levelTag.textContent = `${t("levelPrefix")} ${lvl.number}`;
  el.levelTitle.textContent = lvl.title[state.lang];
  el.missionDesc.textContent = lvl.objective[state.lang];

  // Hint button & box
  el.btnHint.textContent = state.hintVisible ? t("hideHint") : t("showHint");
  el.hintBox.innerHTML = lvl.hint[state.lang];
  el.hintBox.classList.toggle("hidden", !state.hintVisible);

  // Mode toggle & Autofill button visibility
  el.modeToggleWrapper.classList.toggle("hidden", isDefender);
  el.btnAutofill.classList.toggle("hidden", isDefender);

  el.btnModeVuln.classList.toggle("active", state.mode === "vulnerable");
  el.btnModeSecure.classList.toggle("active", state.mode === "secure");

  renderAppStage();
  renderXRay();
  renderCodeComparison();
}

function renderAppStage() {
  const lvl = currentLevel();

  const browserBar = `
    <div class="mock-browser-bar">
      <span class="dot red"></span>
      <span class="dot yellow"></span>
      <span class="dot green"></span>
      <span class="mock-url">${escapeHtml(lvl.url)}</span>
    </div>
  `;

  if (lvl.type === "login") {
    el.appStage.innerHTML = `
      ${browserBar}
      <form id="victim-form" class="victim-form">
        <div class="form-group">
          <label for="inp-username">${escapeHtml(t("usernameLabel"))}</label>
          <input
            id="inp-username"
            class="form-input"
            type="text"
            autocomplete="off"
            value="${escapeHtml(state.inputs.username)}"
            placeholder="admin"
          />
        </div>
        <div class="form-group" style="margin-top: 12px;">
          <label for="inp-password">${escapeHtml(t("passwordLabel"))}</label>
          <input
            id="inp-password"
            class="form-input"
            type="text"
            autocomplete="off"
            value="${escapeHtml(state.inputs.password)}"
            placeholder="••••••••"
          />
        </div>
        <button class="btn btn-primary" type="submit" style="margin-top: 14px;">
          ${escapeHtml(t("loginBtn"))}
        </button>
      </form>
    `;

    const inpUser = document.getElementById("inp-username");
    const inpPass = document.getElementById("inp-password");
    const form = document.getElementById("victim-form");

    inpUser.addEventListener("input", (e) => {
      state.inputs.username = e.target.value;
      renderXRay();
    });
    inpPass.addEventListener("input", (e) => {
      state.inputs.password = e.target.value;
      renderXRay();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runLoginLevel();
    });
  } else if (lvl.type === "search") {
    el.appStage.innerHTML = `
      ${browserBar}
      <form id="victim-form" class="victim-form">
        <div class="form-group">
          <label for="inp-query">${escapeHtml(t("searchLabel"))}</label>
          <div class="search-row">
            <input
              id="inp-query"
              class="form-input"
              type="text"
              autocomplete="off"
              value="${escapeHtml(state.inputs.query)}"
              placeholder="${escapeHtml(t("searchPlaceholder"))}"
            />
            <button class="btn btn-primary" type="submit">${escapeHtml(t("searchBtn"))}</button>
          </div>
        </div>
      </form>
    `;

    const inpQuery = document.getElementById("inp-query");
    const form = document.getElementById("victim-form");

    inpQuery.addEventListener("input", (e) => {
      state.inputs.query = e.target.value;
      renderXRay();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runSearchLevel();
    });
  } else if (lvl.type === "blind" || lvl.type === "stacked") {
    const isBlind = lvl.type === "blind";
    el.appStage.innerHTML = `
      ${browserBar}
      <form id="victim-form" class="victim-form">
        <div class="form-group">
          <label for="inp-query">${escapeHtml(t(isBlind ? "blindLabel" : "stackedLabel"))}</label>
          <div class="search-row">
            <input
              id="inp-query"
              class="form-input"
              type="text"
              autocomplete="off"
              value="${escapeHtml(state.inputs.query)}"
              placeholder="${escapeHtml(t(isBlind ? "blindPlaceholder" : "stackedPlaceholder"))}"
            />
            <button class="btn btn-primary" type="submit">${escapeHtml(t(isBlind ? "blindBtn" : "stackedBtn"))}</button>
          </div>
        </div>
      </form>
    `;

    const inpQuery = document.getElementById("inp-query");
    const form = document.getElementById("victim-form");

    inpQuery.addEventListener("input", (e) => {
      state.inputs.query = e.target.value;
      renderXRay();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (isBlind) {
        runBlindLevel();
      } else {
        runStackedLevel();
      }
    });
  } else if (lvl.type === "defender") {
    const ch = lvl.challenges[state.defenderStep];
    const isStepPassed = state.defenderPassedSteps.has(state.defenderStep);
    const hasNext = state.defenderStep < lvl.challenges.length - 1;

    el.appStage.innerHTML = `
      ${browserBar}
      <div class="defender-step-bar">
        <strong>${escapeHtml(ch.title[state.lang])}</strong>
        <span>${state.defenderPassedSteps.size}/${lvl.challenges.length} ✓</span>
      </div>
      <div class="code-card border-vuln">
        <div class="code-card-header text-vuln">${escapeHtml(t("codeVulnTitle"))}</div>
        <pre class="code-block">${escapeHtml(ch.vulnerableSnippet)}</pre>
      </div>
      <p style="font-size: 0.86rem; color: var(--text-muted);">${escapeHtml(t("defenderPickPrompt"))}</p>
      <div class="defender-options-list">
        ${ch.options
          .map(
            (opt) => `
          <button
            type="button"
            class="defender-option ${state.defenderSelected === opt.id ? "selected" : ""}"
            data-opt-id="${opt.id}"
          >${escapeHtml(opt.code)}</button>
        `
          )
          .join("")}
      </div>
      <div style="display: flex; gap: 10px; margin-top: 4px;">
        <button id="btn-defender-test" class="btn btn-primary" type="button">
          ${escapeHtml(t("defenderTestBtn"))}
        </button>
        ${
          isStepPassed && hasNext
            ? `<button id="btn-defender-next" class="btn btn-accent" type="button" style="white-space: nowrap;">${escapeHtml(
                t("defenderNextBtn")
              )}</button>`
            : ""
        }
      </div>
    `;

    el.appStage.querySelectorAll(".defender-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.defenderSelected = btn.dataset.optId;
        renderAppStage();
        renderXRay();
      });
    });

    document.getElementById("btn-defender-test").addEventListener("click", runDefenderCheck);
    const nextBtn = document.getElementById("btn-defender-next");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        state.defenderStep += 1;
        state.defenderSelected = null;
        hideResult();
        renderAppStage();
        renderXRay();
      });
    }
  }
}

/* -------------------- X-Ray Live Query Inspector -------------------- */
function renderXRay() {
  const lvl = currentLevel();

  if (lvl.type === "defender") {
    el.xrayBadge.className = "status-badge secure";
    el.xrayBadge.textContent = t("badgeDefender");
    el.paramsCard.classList.add("hidden");

    const ch = lvl.challenges[state.defenderStep];
    const selectedOpt = ch.options.find((o) => o.id === state.defenderSelected);

    if (selectedOpt) {
      el.liveSql.textContent = selectedOpt.code;
    } else {
      el.liveSql.textContent = ch.vulnerableSnippet;
    }
    el.xrayExplanation.textContent = t("defenderExplainDefault");
    return;
  }

  const isSecure = state.mode === "secure";
  el.xrayBadge.className = `status-badge ${isSecure ? "secure" : "vuln"}`;
  el.xrayBadge.textContent = isSecure ? t("badgeSecure") : t("badgeVuln");
  el.xrayExplanation.textContent = isSecure
    ? lvl.explainSecure[state.lang]
    : lvl.explainVuln[state.lang];

  if (lvl.type === "login") {
    const u = state.inputs.username;
    const p = state.inputs.password;
    const cols = lvl.id === "admin-takeover"
      ? "id, username, role, email, secret_note"
      : "id, username, role, email";

    if (isSecure) {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> ${cols}\n<span class="sql-kw">FROM</span> users\n<span class="sql-kw">WHERE</span> username = <span class="sql-param">?</span> <span class="sql-kw">AND</span> password = <span class="sql-param">?</span>;`;
      el.paramsCard.classList.remove("hidden");
      el.liveParams.textContent = JSON.stringify([u, p], null, 2);
    } else {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> ${cols}\n<span class="sql-kw">FROM</span> users\n<span class="sql-kw">WHERE</span> username = '<span class="sql-inject">${escapeHtml(
        u
      )}</span>' <span class="sql-kw">AND</span> password = '<span class="sql-inject">${escapeHtml(
        p
      )}</span>';`;
      el.paramsCard.classList.add("hidden");
    }
  } else if (lvl.type === "search") {
    const q = state.inputs.query;
    if (isSecure) {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> id, name, category, price\n<span class="sql-kw">FROM</span> products\n<span class="sql-kw">WHERE</span> name <span class="sql-kw">LIKE</span> <span class="sql-param">?</span>;`;
      el.paramsCard.classList.remove("hidden");
      el.liveParams.textContent = JSON.stringify([`%${q}%`], null, 2);
    } else {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> id, name, category, price\n<span class="sql-kw">FROM</span> products\n<span class="sql-kw">WHERE</span> name <span class="sql-kw">LIKE</span> '%<span class="sql-inject">${escapeHtml(
        q
      )}</span>%';`;
      el.paramsCard.classList.add("hidden");
    }
  } else if (lvl.type === "blind") {
    const u = state.inputs.query;
    if (isSecure) {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> id\n<span class="sql-kw">FROM</span> users\n<span class="sql-kw">WHERE</span> username = <span class="sql-param">?</span>;`;
      el.paramsCard.classList.remove("hidden");
      el.liveParams.textContent = JSON.stringify([u], null, 2);
    } else {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> id\n<span class="sql-kw">FROM</span> users\n<span class="sql-kw">WHERE</span> username = '<span class="sql-inject">${escapeHtml(
        u
      )}</span>';`;
      el.paramsCard.classList.add("hidden");
    }
  } else if (lvl.type === "stacked") {
    const email = state.inputs.query;
    if (isSecure) {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> id, username, role, email\n<span class="sql-kw">FROM</span> users\n<span class="sql-kw">WHERE</span> email = <span class="sql-param">?</span>;`;
      el.paramsCard.classList.remove("hidden");
      el.liveParams.textContent = JSON.stringify([email], null, 2);
    } else {
      el.liveSql.innerHTML = `<span class="sql-kw">SELECT</span> id, username, role, email\n<span class="sql-kw">FROM</span> users\n<span class="sql-kw">WHERE</span> email = '<span class="sql-inject">${escapeHtml(
        email
      )}</span>';`;
      el.paramsCard.classList.add("hidden");
    }
  }
}

/* -------------------- Code Comparison Tab -------------------- */
function renderCodeComparison() {
  const lvl = currentLevel();
  const pair = lvl.code[state.codeLang];
  el.codeVuln.textContent = pair.vuln;
  el.codeSecure.textContent = pair.secure;
}

/* -------------------- Live Database Inspector -------------------- */
function renderDbInspector() {
  const tables = getTableDump();
  if (!tables.length) {
    el.dbTables.innerHTML = `<p class="db-hint">${escapeHtml(t("emptyDbMsg"))}</p>`;
    return;
  }

  el.dbTables.innerHTML = tables
    .map(
      (tbl) => `
      <div class="db-table-section">
        <h4>TABLE ${escapeHtml(tbl.name)} (${tbl.rows.length})</h4>
        <div class="result-table-wrap">
          ${renderHtmlTable(
            tbl.columns,
            tbl.rows.map((r) => {
              const obj = {};
              tbl.columns.forEach((c, i) => (obj[c] = r[i]));
              return obj;
            })
          )}
        </div>
      </div>
    `
    )
    .join("");
}

function renderHtmlTable(columns, rows) {
  if (!rows.length) {
    return `<p style="font-size:0.82rem; color: var(--text-muted);">${escapeHtml(t("noResults"))}</p>`;
  }
  return `
    <table class="data-table">
      <thead>
        <tr>${columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}</tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (row) =>
              `<tr>${columns.map((c) => `<td>${escapeHtml(row[c] ?? "")}</td>`).join("")}</tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

/* -------------------- Level Execution Logic -------------------- */
function showResult(variant, title, message, tableHtml = "") {
  el.resultBox.className = `result-box ${variant}`;
  el.resultBox.innerHTML = `
    <div class="result-title">${escapeHtml(title)}</div>
    <p>${escapeHtml(message)}</p>
    ${tableHtml ? `<div class="result-table-wrap">${tableHtml}</div>` : ""}
  `;
  el.resultBox.classList.remove("hidden");
}

function hideResult() {
  el.resultBox.classList.add("hidden");
  el.resultBox.innerHTML = "";
}

function isLegitimateCredential(user, pass) {
  try {
    const check = execSecure(
      "SELECT id FROM users WHERE username = ? AND password = ?",
      [user, pass]
    );
    return check.rows.length > 0;
  } catch {
    return false;
  }
}

function runLoginLevel() {
  const lvl = currentLevel();
  const u = state.inputs.username;
  const p = state.inputs.password;
  const cols =
    lvl.id === "admin-takeover"
      ? "id, username, role, email, secret_note"
      : "id, username, role, email";

  try {
    const res =
      state.mode === "secure"
        ? execSecure(
            `SELECT ${cols} FROM users WHERE username = ? AND password = ?`,
            [u, p]
          )
        : execVulnerable(
            `SELECT ${cols} FROM users WHERE username = '${u}' AND password = '${p}'`
          );

    renderDbInspector();

    if (res.rows.length === 0) {
      if (state.mode === "secure" && (u.includes("'") || u.includes("--") || p.includes("'"))) {
        showResult("success", t("authBlockedSecureTitle"), t("authBlockedSecureMsg"));
      } else {
        showResult("info", t("authFailedTitle"), t("authFailedMsg"));
      }
      return;
    }

    const tableHtml = renderHtmlTable(res.columns, res.rows);
    const legit = isLegitimateCredential(u, p);

    if (legit) {
      showResult("info", t("validLoginNotSqliTitle"), t("validLoginNotSqliMsg"), tableHtml);
      return;
    }

    // Check specific level win condition
    if (lvl.id === "admin-takeover") {
      const hasAdmin = res.rows.some((r) => r.role === "admin" || r.username === "admin");
      if (hasAdmin) {
        markCompleted(lvl.id);
        showResult("breach", t("breachSuccessTitle"), t("trySecureTip"), tableHtml);
      } else {
        showResult("error", t("authFailedTitle"), lvl.objective[state.lang], tableHtml);
      }
    } else {
      markCompleted(lvl.id);
      showResult("breach", t("breachSuccessTitle"), t("trySecureTip"), tableHtml);
    }
  } catch (err) {
    renderDbInspector();
    showResult("error", t("sqlErrorTitle"), err.message);
  }
}

function runSearchLevel() {
  const lvl = currentLevel();
  const q = state.inputs.query;

  try {
    const res =
      state.mode === "secure"
        ? execSecure(
            "SELECT id, name, category, price FROM products WHERE name LIKE ?",
            [`%${q}%`]
          )
        : execVulnerable(
            `SELECT id, name, category, price FROM products WHERE name LIKE '%${q}%'`
          );

    renderDbInspector();

    if (
      state.mode === "secure" &&
      res.rows.length === 0 &&
      (q.toUpperCase().includes("UNION") || q.includes("'"))
    ) {
      showResult("success", t("authBlockedSecureTitle"), t("authBlockedSecureMsg"));
      return;
    }

    const tableHtml = renderHtmlTable(res.columns, res.rows);

    // Check if private user data was leaked via UNION SELECT
    const leaked = res.rows.some((row) =>
      Object.values(row).some(
        (v) =>
          String(v).includes("Sup3rS3cr3t!2026") ||
          String(v).includes("coffee_lover_42") ||
          String(v) === "admin"
      )
    );

    if (leaked && state.mode === "vulnerable") {
      markCompleted(lvl.id);
      showResult("breach", t("unionSuccessTitle"), t("unionSuccessMsg"), tableHtml);
    } else {
      showResult(
        "info",
        `${t("searchResultsTitle")} (${res.rows.length})`,
        res.rows.length ? "" : t("noResults"),
        tableHtml
      );
    }
  } catch (err) {
    renderDbInspector();
    showResult("error", t("sqlErrorTitle"), err.message);
  }
}

function runBlindLevel() {
  const lvl = currentLevel();
  const u = state.inputs.query;

  try {
    const res =
      state.mode === "secure"
        ? execSecure("SELECT id FROM users WHERE username = ?", [u])
        : execVulnerable(`SELECT id FROM users WHERE username = '${u}'`);

    renderDbInspector();

    if (
      state.mode === "secure" &&
      res.rows.length === 0 &&
      (u.includes("'") || u.toUpperCase().includes("AND") || u.includes("--"))
    ) {
      showResult("success", t("authBlockedSecureTitle"), t("authBlockedSecureMsg"));
      return;
    }

    if (res.rows.length > 0) {
      // Check if user actually ran a boolean blind condition targeting password
      const lower = u.toLowerCase();
      const usedBlindCondition =
        state.mode === "vulnerable" &&
        u.includes("'") &&
        lower.includes("password") &&
        (lower.includes("substr") || lower.includes("like"));

      if (usedBlindCondition) {
        markCompleted(lvl.id);
        showResult("breach", t("blindSuccessTitle"), t("blindSuccessMsg"));
      } else {
        showResult("info", t("blindFoundTitle"), t("blindFoundMsg"));
      }
    } else {
      showResult("info", t("blindNotFoundTitle"), t("blindNotFoundMsg"));
    }
  } catch (err) {
    renderDbInspector();
    showResult("error", t("sqlErrorTitle"), err.message);
  }
}

function runStackedLevel() {
  const lvl = currentLevel();
  const email = state.inputs.query;

  try {
    const res =
      state.mode === "secure"
        ? execSecure(
            "SELECT id, username, role, email FROM users WHERE email = ?",
            [email]
          )
        : execVulnerable(
            `SELECT id, username, role, email FROM users WHERE email = '${email}'`
          );

    renderDbInspector();

    if (state.mode === "secure" && (email.includes(";") || email.includes("'"))) {
      showResult("success", t("authBlockedSecureTitle"), t("stackedBlockedMsg"));
      return;
    }

    // Check if 'lucas' was promoted to 'admin' in the live database
    let lucasPromoted = false;
    try {
      const check = execSecure("SELECT role FROM users WHERE username = ?", ["lucas"]);
      lucasPromoted = check.rows.length > 0 && check.rows[0].role === "admin";
    } catch {
      lucasPromoted = false;
    }

    const tableHtml = res.rows.length ? renderHtmlTable(res.columns, res.rows) : "";

    if (lucasPromoted && state.mode === "vulnerable") {
      markCompleted(lvl.id);
      showResult("breach", t("stackedSuccessTitle"), t("stackedSuccessMsg"), tableHtml);
    } else {
      showResult(
        "info",
        `${t("searchResultsTitle")} (${res.rows.length})`,
        res.rows.length ? "" : t("noResults"),
        tableHtml
      );
    }
  } catch (err) {
    renderDbInspector();
    showResult("error", t("sqlErrorTitle"), err.message);
  }
}

function runDefenderCheck() {
  const lvl = currentLevel();
  const ch = lvl.challenges[state.defenderStep];

  if (!state.defenderSelected) {
    showResult("error", t("defenderFailTitle"), t("selectOptionFirst"));
    return;
  }

  const chosen = ch.options.find((o) => o.id === state.defenderSelected);
  if (chosen.correct) {
    state.defenderPassedSteps.add(state.defenderStep);
    if (state.defenderPassedSteps.size === lvl.challenges.length) {
      markCompleted(lvl.id);
      showResult("success", t("defenderAllDoneTitle"), `${chosen.feedback[state.lang]} ${t("defenderAllDoneMsg")}`);
    } else {
      showResult("success", t("defenderPassTitle"), chosen.feedback[state.lang]);
    }
    renderAppStage();
  } else {
    showResult("breach", t("defenderFailTitle"), chosen.feedback[state.lang]);
  }
}

/* -------------------- Global Event Listeners -------------------- */
function bindGlobalEvents() {
  // Language switcher
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      applyLanguage();
    });
  });

  // Mode toggle
  el.btnModeVuln.addEventListener("click", () => {
    state.mode = "vulnerable";
    hideResult();
    renderLevel();
  });
  el.btnModeSecure.addEventListener("click", () => {
    state.mode = "secure";
    hideResult();
    renderLevel();
  });

  // Hint toggle
  el.btnHint.addEventListener("click", () => {
    state.hintVisible = !state.hintVisible;
    renderLevel();
  });

  // Quick-fill sample payload
  el.btnAutofill.addEventListener("click", () => {
    const lvl = currentLevel();
    if (!lvl.samplePayload) return;
    if (lvl.type === "login") {
      state.inputs.username = lvl.samplePayload.username;
      state.inputs.password = lvl.samplePayload.password;
    } else if (lvl.type === "search" || lvl.type === "blind" || lvl.type === "stacked") {
      state.inputs.query = lvl.samplePayload.query;
    }
    renderAppStage();
    renderXRay();
  });

  // Right panel tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => {
        const isActive = b.dataset.tab === state.activeTab;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });
      document.querySelectorAll(".tab-content").forEach((pane) => {
        pane.classList.toggle("active", pane.id === `tab-${state.activeTab}`);
      });
      if (state.activeTab === "db") {
        renderDbInspector();
      }
    });
  });

  // Code comparison language toggle (Node.js / Python)
  document.querySelectorAll(".code-lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.codeLang = btn.dataset.codelang;
      document.querySelectorAll(".code-lang-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.codelang === state.codeLang);
      });
      renderCodeComparison();
    });
  });

  // Reset DB button
  el.btnResetDb.addEventListener("click", () => {
    resetDb();
    renderDbInspector();
    showResult("info", t("resetDb"), t("dbResetToast"));
  });
}

/* -------------------- Bootstrap -------------------- */
async function bootstrap() {
  bindGlobalEvents();
  saveProgress();
  try {
    await initDb();
    applyLanguage();
  } catch (err) {
    showResult("error", "SQLite WASM Error", err.message);
  }
}

bootstrap();
