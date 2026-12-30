// Bilingual dictionary: Spanish (es) & English (en)

export const translations = {
  es: {
    subtitle: "Playground educativo de SQL Injection",
    progressLabel: "Progreso",
    resetDb: "Resetear BD",
    dbResetToast: "Base de datos restaurada a su estado inicial.",
    sandboxNotice:
      "Entorno 100% en tu navegador. Ningún dato sale de tu dispositivo y la base de datos se reinicia cuando quieras.",
    heroEyebrow: "CIBERSEGURIDAD · BASES DE DATOS · EDUCACIÓN",
    heroTitle:
      "Aprendé cómo funciona una SQL Injection y cómo frenarla en código real.",
    heroDesc:
      "Un laboratorio interactivo y gratuito donde podés alternar entre el rol de atacante y defensor sobre un motor SQLite real corriendo en tu navegador.",
    heroCta: "Explorar el Laboratorio ↓",
    heroSecondary: "¿Cómo funciona?",
    metricLevels: "Niveles prácticos",
    metricClient: "En tu navegador",
    metricRisk: "Riesgo real",
    feat1Title: "SQLite Real en WASM",
    feat1Desc:
      "Cada consulta corre sobre un motor SQLite real en memoria, sin servidores externos.",
    feat2Title: "Rayos X en Vivo",
    feat2Desc:
      "Visualizá cómo tu entrada altera la consulta SQL carácter por carácter.",
    feat3Title: "Atacante y Defensor",
    feat3Desc:
      "Compará concatenación vulnerable vs. Prepared Statements en 1 clic.",
    feat4Title: "Código Node.js y Python",
    feat4Desc:
      "Incluye ejemplos listos de remediación y 3 desafíos de auditoría.",
    modeLabel: "Modo:",
    modeVulnerable: "Vulnerable",
    modeSecure: "Seguro",
    objectiveLabel: "Objetivo",
    showHint: "Ver pista",
    hideHint: "Ocultar pista",
    tryPayload: "Probar payload",
    tabQuery: "Rayos X: Consulta SQL",
    tabCode: "Código: Vulnerable vs Seguro",
    tabDb: "Base de Datos en vivo",
    liveQueryTitle: "Consulta generada en tiempo real",
    boundParamsTitle: "Parámetros enlazados (Prepared Statement)",
    whyTitle: "¿Qué está pasando por detrás?",
    codeVulnTitle: "❌ Código Vulnerable (Concatenación)",
    codeSecureTitle: "✅ Código Seguro (Prepared Statements)",
    goldenRuleTitle: "Regla de oro de defensa",
    goldenRuleText:
      "Nunca concatenes entradas del usuario dentro de una consulta SQL. Usá siempre consultas parametrizadas (Prepared Statements) o un ORM bien configurado para separar la estructura de la consulta de los datos.",
    dbInspectorHint:
      'Tablas reales corriendo en SQLite (WebAssembly). Si modificás o borrás datos, usá "Resetear BD".',
    footerText:
      "Creado con fines estrictamente educativos para concientizar sobre seguridad en bases de datos.",
    builtBy: "Desarrollado por",
    blindLabel: "Verificar si un usuario existe",
    blindPlaceholder: "Ej: admin o probá una condición booleana...",
    blindBtn: "Verificar",
    blindFoundTitle: "✅ Respuesta del servidor: TRUE (El usuario existe)",
    blindFoundMsg:
      "La consulta devolvió un resultado. El servidor solo responde Sí/No, sin mostrar datos de la tabla.",
    blindNotFoundTitle: "❌ Respuesta del servidor: FALSE (Usuario no encontrado)",
    blindNotFoundMsg:
      "La consulta devolvió 0 filas. Si estás probando Blind SQLi, significa que tu condición fue falsa.",
    blindSuccessTitle: "🚨 ¡Blind SQLi confirmada! Nivel completado",
    blindSuccessMsg:
      "Confirmaste que la contraseña de 'admin' empieza con 'S' haciendo una pregunta de Verdadero/Falso sin ver ningún dato en pantalla. En la vida real, los atacantes automatizan esto carácter por carácter.",
    stackedLabel: "Buscar cuenta por email (Soporte)",
    stackedPlaceholder: "Ej: lucas@acme.local",
    stackedBtn: "Consultar",
    stackedSuccessTitle: "🚨 ¡Escalada de privilegios vía Stacked Query! Nivel completado",
    stackedSuccessMsg:
      "Ejecutaste una segunda sentencia UPDATE después del punto y coma (;) y ascendiste a 'lucas' al rol 'admin'. Revisá la pestaña 'Base de Datos en vivo' para verlo (y usá 'Resetear BD' cuando quieras).",
    stackedBlockedMsg:
      "En Modo Seguro, db.prepare() compila una sola sentencia y trata todo el email como texto literal: el punto y coma (;) nunca inicia una segunda consulta.",
    badgeVuln: "🔓 VULNERABLE — Concatenación directa de strings",
    badgeSecure: "🔒 SEGURO — Prepared Statement (Parámetros enlazados)",
    badgeDefender: "🛡️ MODO DEFENSOR — Auditoría y corrección de código",
    levelPrefix: "Nivel",
    usernameLabel: "Usuario",
    passwordLabel: "Contraseña",
    loginBtn: "Iniciar sesión",
    searchLabel: "Buscar producto en el catálogo",
    searchPlaceholder: "Ej: Firewall o probá una inyección UNION...",
    searchBtn: "Buscar",
    noResults: "Sin resultados.",
    sqlErrorTitle: "⚠️ Error de sintaxis SQL",
    authFailedTitle: "🚫 Acceso denegado",
    authFailedMsg: "Credenciales inválidas. La consulta no devolvió ningún usuario.",
    authBlockedSecureTitle: "🛡️ ¡Ataque bloqueado en Modo Seguro!",
    authBlockedSecureMsg:
      "El motor trató tu entrada como texto literal gracias al Prepared Statement. La estructura SQL nunca cambió.",
    validLoginNotSqliTitle: "ℹ️ Inicio de sesión legítimo",
    validLoginNotSqliMsg:
      "Iniciaste sesión con credenciales reales. Para completar el desafío, lográ el acceso usando SQL Injection sin usar la contraseña real.",
    breachSuccessTitle: "🚨 ¡Inyección SQL exitosa! Nivel completado",
    searchResultsTitle: "Resultados de la búsqueda",
    unionSuccessTitle: "🚨 ¡Datos confidenciales extraídos! Nivel completado",
    unionSuccessMsg:
      "Lograste inyectar una cláusula UNION SELECT y leer la tabla privada 'users' desde el buscador de productos. Ahora cambiá a Modo Seguro para ver cómo se neutraliza.",
    trySecureTip:
      "Tip educativo: cambiá el interruptor a 🔒 Modo Seguro y volvé a ejecutar el mismo payload para ver cómo se bloquea.",
    emptyDbMsg: "No hay tablas en la base de datos. Presioná 'Resetear BD'.",
    defenderStepLabel: "Desafío",
    defenderPickPrompt: "Elegí la implementación segura que bloquea SQL Injection:",
    defenderTestBtn: "Probar contra ataques SQLi",
    defenderNextBtn: "Siguiente desafío →",
    defenderPassTitle: "✅ ¡Defensa sólida! Ataques bloqueados",
    defenderFailTitle: "❌ Sigue siendo vulnerable",
    defenderAllDoneTitle: "🏆 ¡Modo Defensor completado!",
    defenderAllDoneMsg:
      "Corregiste todos los endpoints vulnerables usando consultas parametrizadas. Ya dominás tanto el ataque como la defensa contra SQL Injection.",
    defenderExplainDefault:
      "En este nivel sos el defensor. Analizá el código vulnerable a la izquierda, elegí la solución segura con Prepared Statements y ejecutá la batería de pruebas.",
    selectOptionFirst: "Seleccioná una opción antes de ejecutar la prueba.",
  },
  en: {
    subtitle: "Interactive SQL Injection Playground",
    progressLabel: "Progress",
    resetDb: "Reset DB",
    dbResetToast: "Database restored to its initial state.",
    sandboxNotice:
      "100% client-side sandbox. No data leaves your device and you can reset the database anytime.",
    heroEyebrow: "CYBERSECURITY · DATABASES · EDUCATION",
    heroTitle:
      "Learn how SQL Injection works — and how to stop it in real code.",
    heroDesc:
      "A free, interactive sandbox where you switch between Attacker and Defender roles on a real SQLite engine running right in your browser.",
    heroCta: "Launch the Playground ↓",
    heroSecondary: "How it works",
    metricLevels: "Hands-on levels",
    metricClient: "In your browser",
    metricRisk: "Real-world risk",
    feat1Title: "Real SQLite in WASM",
    feat1Desc:
      "Every query runs on an actual in-memory SQLite engine with zero external servers.",
    feat2Title: "Live SQL X-Ray",
    feat2Desc:
      "Watch how user input alters the SQL statement character by character.",
    feat3Title: "Attacker & Defender",
    feat3Desc:
      "Toggle between vulnerable concatenation and Prepared Statements in 1 click.",
    feat4Title: "Node.js & Python Code",
    feat4Desc:
      "Side-by-side remediation snippets plus 3 interactive code-audit challenges.",
    modeLabel: "Mode:",
    modeVulnerable: "Vulnerable",
    modeSecure: "Secure",
    objectiveLabel: "Objective",
    showHint: "Show hint",
    hideHint: "Hide hint",
    tryPayload: "Try payload",
    tabQuery: "X-Ray: Live SQL Query",
    tabCode: "Code: Vulnerable vs Secure",
    tabDb: "Live Database",
    liveQueryTitle: "Query built in real time",
    boundParamsTitle: "Bound Parameters (Prepared Statement)",
    whyTitle: "What is happening under the hood?",
    codeVulnTitle: "❌ Vulnerable Code (String Concatenation)",
    codeSecureTitle: "✅ Secure Code (Prepared Statements)",
    goldenRuleTitle: "Golden Rule of Defense",
    goldenRuleText:
      "Never concatenate user input directly into a SQL query. Always use parameterized queries (Prepared Statements) or a properly configured ORM so the database separates query structure from user data.",
    dbInspectorHint:
      'Real tables running on SQLite (WebAssembly). If you alter or drop data, click "Reset DB".',
    footerText:
      "Built strictly for educational purposes to raise awareness about database security.",
    builtBy: "Built by",
    blindLabel: "Check if username exists",
    blindPlaceholder: "e.g., admin or try a boolean condition...",
    blindBtn: "Check",
    blindFoundTitle: "✅ Server Response: TRUE (User exists)",
    blindFoundMsg:
      "The query matched a row. The server only returns Yes/No without exposing any table data.",
    blindNotFoundTitle: "❌ Server Response: FALSE (User not found)",
    blindNotFoundMsg:
      "The query returned 0 rows. In Blind SQLi, this tells the attacker their condition evaluated to false.",
    blindSuccessTitle: "🚨 Blind SQLi Confirmed! Level Completed",
    blindSuccessMsg:
      "You confirmed that 'admin's password starts with 'S' using a True/False oracle without ever printing a single row. Real-world attackers automate this character by character.",
    stackedLabel: "Look up account by email (Support)",
    stackedPlaceholder: "e.g., lucas@acme.local",
    stackedBtn: "Lookup",
    stackedSuccessTitle: "🚨 Privilege Escalation via Stacked Query! Level Completed",
    stackedSuccessMsg:
      "You appended a second UPDATE statement after the semicolon (;) and promoted 'lucas' to 'admin'. Check the 'Live Database' tab to see the change (and click 'Reset DB' anytime).",
    stackedBlockedMsg:
      "In Secure Mode, db.prepare() compiles a single statement and binds the email as literal text: the semicolon (;) can never start a second query.",
    badgeVuln: "🔓 VULNERABLE — Direct string concatenation",
    badgeSecure: "🔒 SECURE — Prepared Statement (Bound parameters)",
    badgeDefender: "🛡️ DEFENDER MODE — Code audit & remediation",
    levelPrefix: "Level",
    usernameLabel: "Username",
    passwordLabel: "Password",
    loginBtn: "Sign in",
    searchLabel: "Search product catalog",
    searchPlaceholder: "e.g., Firewall or try a UNION injection...",
    searchBtn: "Search",
    noResults: "No results found.",
    sqlErrorTitle: "⚠️ SQL Syntax Error",
    authFailedTitle: "🚫 Access Denied",
    authFailedMsg: "Invalid credentials. The query returned no matching user.",
    authBlockedSecureTitle: "🛡️ Attack Blocked in Secure Mode!",
    authBlockedSecureMsg:
      "The database engine treated your input strictly as literal text via a Prepared Statement. The SQL structure was never altered.",
    validLoginNotSqliTitle: "ℹ️ Legitimate Login",
    validLoginNotSqliMsg:
      "You signed in with valid credentials. To complete the challenge, bypass authentication using SQL Injection without using the real password.",
    breachSuccessTitle: "🚨 SQL Injection Succeeded! Level Completed",
    searchResultsTitle: "Search results",
    unionSuccessTitle: "🚨 Sensitive Data Extracted! Level Completed",
    unionSuccessMsg:
      "You injected a UNION SELECT clause and dumped the private 'users' table from the product search bar. Switch to Secure Mode to see how it gets neutralized.",
    trySecureTip:
      "Learning tip: flip the toggle to 🔒 Secure Mode and submit the exact same payload to see how it gets blocked.",
    emptyDbMsg: "No tables found in the database. Click 'Reset DB'.",
    defenderStepLabel: "Challenge",
    defenderPickPrompt: "Choose the secure implementation that prevents SQL Injection:",
    defenderTestBtn: "Run SQLi Attack Tests",
    defenderNextBtn: "Next challenge →",
    defenderPassTitle: "✅ Solid Defense! Attacks Blocked",
    defenderFailTitle: "❌ Still Vulnerable",
    defenderAllDoneTitle: "🏆 Defender Mode Completed!",
    defenderAllDoneMsg:
      "You fixed every vulnerable endpoint using parameterized queries. You now understand both offensive and defensive SQL Injection fundamentals.",
    defenderExplainDefault:
      "In this level you are the defender. Inspect the vulnerable snippet on the left, pick the safe Prepared Statement fix, and run the automated attack suite.",
    selectOptionFirst: "Please select an option before running the test.",
  },
};

export function getInitialLang() {
  const saved = localStorage.getItem("sqli_lab_lang");
  if (saved === "es" || saved === "en") return saved;
  return navigator.language && navigator.language.toLowerCase().startsWith("es")
    ? "es"
    : "en";
}
