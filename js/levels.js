// Level definitions for SQLi Lab

export const levels = [
  {
    id: "login-bypass",
    number: 1,
    type: "login",
    url: "https://acme-portal.local/login",
    title: {
      es: "Login Bypass",
      en: "Login Bypass",
    },
    objective: {
      es: "Iniciá sesión en el portal sin conocer ninguna contraseña válida, manipulando la cláusula WHERE para que siempre sea verdadera.",
      en: "Log into the portal without knowing any valid password by manipulating the WHERE clause so it always evaluates to true.",
    },
    hint: {
      es: "Probá cerrar la comilla simple y agregar una condición siempre verdadera, comentando el resto con <code>--</code>. Ejemplo: <code>' OR '1'='1' --</code> en el campo Usuario.",
      en: "Try closing the single quote, adding an always-true condition, and commenting out the rest with <code>--</code>. Example: <code>' OR '1'='1' --</code> in the Username field.",
    },
    samplePayload: {
      username: "' OR '1'='1' --",
      password: "wrong_password",
    },
    explainVuln: {
      es: "Al concatenar directamente tu entrada dentro del string SQL, las comillas simples (') cierran el valor esperado y permiten inyectar operadores lógicos (OR '1'='1') y comentarios (--) que anulan la verificación de contraseña.",
      en: "Because user input is concatenated directly into the SQL string, single quotes (') break out of the string literal and let you inject logic (OR '1'='1') and comments (--) that skip the password check.",
    },
    explainSecure: {
      es: "Con Prepared Statements, la consulta se compila primero con marcadores (?). Luego el motor recibe tu entrada solo como dato literal: busca un usuario llamado literalmente \"' OR '1'='1' --\", que no existe.",
      en: "With Prepared Statements, the query is compiled first with placeholders (?). The engine then binds your input strictly as literal data: it searches for a username literally named \"' OR '1'='1' --\", which doesn't exist.",
    },
    code: {
      js: {
        vuln: `// ❌ Vulnerable (Node.js)
const query = \`SELECT id, username, role FROM users
WHERE username = '\${username}' AND password = '\${password}'\`;
const rows = db.exec(query);`,
        secure: `// ✅ Secure (Node.js — Parameterized)
const stmt = db.prepare(
  "SELECT id, username, role FROM users WHERE username = ? AND password = ?"
);
const rows = stmt.all(username, password);`,
      },
      py: {
        vuln: `# ❌ Vulnerable (Python sqlite3)
query = f"SELECT id, username, role FROM users WHERE username = '{username}' AND password = '{password}'"
cursor.execute(query)`,
        secure: `# ✅ Secure (Python sqlite3 — Parameterized)
cursor.execute(
    "SELECT id, username, role FROM users WHERE username = ? AND password = ?",
    (username, password)
)`,
      },
    },
  },
  {
    id: "admin-takeover",
    number: 2,
    type: "login",
    url: "https://acme-portal.local/admin-login",
    title: {
      es: "Suplantación de Admin",
      en: "Admin Takeover",
    },
    objective: {
      es: "Accedé específicamente a la cuenta del usuario 'admin' (para ver su nota secreta) sin conocer su contraseña.",
      en: "Log in specifically as the 'admin' user (to reveal their secret note) without knowing their password.",
    },
    hint: {
      es: "Ingresá el nombre de usuario exacto seguido de una comilla y un comentario SQL para ignorar la verificación de contraseña: <code>admin' --</code>.",
      en: "Enter the exact username followed by a quote and a SQL comment to ignore the password check: <code>admin' --</code>.",
    },
    samplePayload: {
      username: "admin' --",
      password: "no_idea",
    },
    explainVuln: {
      es: "El operador de comentario SQL (--) hace que el motor ignore todo lo que sigue en esa línea, incluyendo `AND password = '...'`. Así el servidor autentica directamente al usuario `admin`.",
      en: "The SQL comment operator (--) tells the database to ignore everything after it on that line, including `AND password = '...'`. The server authenticates `admin` without checking the password.",
    },
    explainSecure: {
      es: "El marcador de posición (?) impide que `--` sea interpretado como un comentario SQL. La base de datos busca literalmente el texto `admin' --` como nombre de usuario.",
      en: "The placeholder (?) prevents `--` from being parsed as a SQL comment. The database literally looks for a username equal to `admin' --`.",
    },
    code: {
      js: {
        vuln: `// ❌ Vulnerable (Node.js)
const sql = "SELECT * FROM users WHERE username = '" + user + "' AND password = '" + pass + "'";
db.exec(sql);`,
        secure: `// ✅ Secure (Node.js — Parameterized)
const stmt = db.prepare(
  "SELECT * FROM users WHERE username = ? AND password = ?"
);
stmt.get(user, pass);`,
      },
      py: {
        vuln: `# ❌ Vulnerable (Python)
sql = "SELECT * FROM users WHERE username = '" + user + "' AND password = '" + pass + "'"
cursor.execute(sql)`,
        secure: `# ✅ Secure (Python — Parameterized)
cursor.execute(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    (user, pass)
)`,
      },
    },
  },
  {
    id: "union-extract",
    number: 3,
    type: "search",
    url: "https://acme-store.local/products?q=",
    title: {
      es: "Extracción UNION SELECT",
      en: "UNION SELECT Extraction",
    },
    objective: {
      es: "Usá el buscador público de productos para extraer los usuarios y contraseñas de la tabla privada 'users' mediante UNION SELECT.",
      en: "Use the public product search bar to extract usernames and passwords from the private 'users' table using UNION SELECT.",
    },
    hint: {
      es: "La consulta original devuelve 4 columnas (<code>id, name, category, price</code>). Probá: <code>' UNION SELECT id, username, password, role FROM users --</code>",
      en: "The original query returns 4 columns (<code>id, name, category, price</code>). Try: <code>' UNION SELECT id, username, password, role FROM users --</code>",
    },
    samplePayload: {
      query: "' UNION SELECT id, username, password, role FROM users --",
    },
    explainVuln: {
      es: "UNION permite combinar los resultados de dos consultas SELECT con el mismo número de columnas. Al inyectarlo dentro del LIKE, el buscador de productos devuelve también las filas de la tabla `users`.",
      en: "UNION combines the result sets of two SELECT queries with the same number of columns. By injecting it into the LIKE clause, the product search also dumps rows from the `users` table.",
    },
    explainSecure: {
      es: "En Modo Seguro, los comodines `%` se envuelven en el parámetro (`%${input}%`) y se pasan a `?`. El texto `UNION SELECT` se busca como si fuera el nombre de un producto, sin ejecutarse como SQL.",
      en: "In Secure Mode, wildcards `%` are wrapped in the bound parameter (`%${input}%`) and passed to `?`. `UNION SELECT` is searched as literal product text rather than executed as SQL.",
    },
    code: {
      js: {
        vuln: `// ❌ Vulnerable (Node.js)
const sql = \`SELECT id, name, category, price FROM products
WHERE name LIKE '%\${q}%'\`;
db.exec(sql);`,
        secure: `// ✅ Secure (Node.js — Parameterized LIKE)
const stmt = db.prepare(
  "SELECT id, name, category, price FROM products WHERE name LIKE ?"
);
stmt.all(\`%\${q}%\`);`,
      },
      py: {
        vuln: `# ❌ Vulnerable (Python)
sql = f"SELECT id, name, category, price FROM products WHERE name LIKE '%{q}%'"
cursor.execute(sql)`,
        secure: `# ✅ Secure (Python — Parameterized LIKE)
cursor.execute(
    "SELECT id, name, category, price FROM products WHERE name LIKE ?",
    (f"%{q}%",)
)`,
      },
    },
  },
  {
    id: "blind-sqli",
    number: 4,
    type: "blind",
    url: "https://acme-portal.local/api/check-user?u=",
    title: {
      es: "Blind SQLi (Booleana)",
      en: "Boolean Blind SQLi",
    },
    objective: {
      es: "Este endpoint NO muestra datos de la tabla, solo responde si el usuario existe o no (TRUE/FALSE). Usá una condición booleana para confirmar que la contraseña de 'admin' empieza con la letra 'S'.",
      en: "This endpoint NEVER returns table rows — it only replies whether the user exists (TRUE/FALSE). Inject a boolean condition to confirm that 'admin's password starts with 'S'.",
    },
    hint: {
      es: "Usá <code>substr(password, 1, 1)</code> en una condición AND. Probá primero con <code>'A'</code> (dará FALSE) y luego con <code>'S'</code> (dará TRUE): <code>admin' AND substr(password, 1, 1) = 'S' --</code>",
      en: "Use <code>substr(password, 1, 1)</code> in an AND condition. Try <code>'A'</code> first (FALSE), then <code>'S'</code> (TRUE): <code>admin' AND substr(password, 1, 1) = 'S' --</code>",
    },
    samplePayload: {
      query: "admin' AND substr(password, 1, 1) = 'S' --",
    },
    explainVuln: {
      es: "Aunque la aplicación oculte los resultados y los errores, el atacante puede hacer preguntas de Sí/No usando `AND substr(password, 1, 1) = 'S'`. Si el servidor responde TRUE, la letra es correcta.",
      en: "Even when the app hides query results and errors, an attacker can ask Yes/No questions like `AND substr(password, 1, 1) = 'S'`. A TRUE response confirms the character.",
    },
    explainSecure: {
      es: "Con un Prepared Statement (`WHERE username = ?`), toda la cadena `admin' AND ...` se compara como un nombre de usuario literal, por lo que nunca se evalúa la función `substr()`.",
      en: "With a Prepared Statement (`WHERE username = ?`), the entire string `admin' AND ...` is compared as a literal username, so `substr()` is never evaluated.",
    },
    code: {
      js: {
        vuln: `// ❌ Vulnerable (Node.js)
const sql = \`SELECT id FROM users WHERE username = '\${u}'\`;
const exists = db.exec(sql).length > 0;`,
        secure: `// ✅ Secure (Node.js — Parameterized)
const stmt = db.prepare("SELECT id FROM users WHERE username = ?");
const exists = Boolean(stmt.get(u));`,
      },
      py: {
        vuln: `# ❌ Vulnerable (Python)
cursor.execute(f"SELECT id FROM users WHERE username = '{u}'")
exists = cursor.fetchone() is not None`,
        secure: `# ✅ Secure (Python — Parameterized)
cursor.execute("SELECT id FROM users WHERE username = ?", (u,))
exists = cursor.fetchone() is not None`,
      },
    },
  },
  {
    id: "stacked-queries",
    number: 5,
    type: "stacked",
    url: "https://acme-portal.local/support/lookup?email=",
    title: {
      es: "Stacked Queries (Escalada)",
      en: "Stacked Queries (Escalation)",
    },
    objective: {
      es: "El motor ejecuta múltiples sentencias separadas por punto y coma (;). Inyectá un UPDATE para cambiar el rol del usuario 'lucas' de 'user' a 'admin'.",
      en: "The database driver executes multiple statements separated by a semicolon (;). Inject an UPDATE statement to promote user 'lucas' from 'user' to 'admin'.",
    },
    hint: {
      es: "Cerrá la consulta SELECT con <code>';</code>, agregá el UPDATE y comentá el final: <code>lucas@acme.local'; UPDATE users SET role = 'admin' WHERE username = 'lucas'; --</code>",
      en: "Close the SELECT with <code>';</code>, append an UPDATE, and comment out the rest: <code>lucas@acme.local'; UPDATE users SET role = 'admin' WHERE username = 'lucas'; --</code>",
    },
    samplePayload: {
      query: "lucas@acme.local'; UPDATE users SET role = 'admin' WHERE username = 'lucas'; --",
    },
    explainVuln: {
      es: "Funciones como `db.exec()` permiten ejecutar varias sentencias SQL encadenadas separadas por `;`. Un atacante puede pasar de solo leer datos a modificarlos (`UPDATE`), borrarlos (`DELETE`) o destruir tablas (`DROP TABLE`).",
      en: "APIs like `db.exec()` allow multiple chained SQL statements separated by `;`. An attacker can escalate from reading data to modifying (`UPDATE`), deleting (`DELETE`), or dropping tables (`DROP TABLE`).",
    },
    explainSecure: {
      es: "Los Prepared Statements (`db.prepare()`) compilan exactamente una sola sentencia SQL y enlazan la entrada como texto literal, impidiendo tanto la inyección como la ejecución de consultas apiladas.",
      en: "Prepared Statements (`db.prepare()`) compile strictly one SQL statement and bind input as literal text, preventing both injection and stacked query execution.",
    },
    code: {
      js: {
        vuln: `// ❌ Vulnerable (Allows stacked queries via exec)
const sql = \`SELECT id, username, role, email FROM users WHERE email = '\${email}'\`;
db.exec(sql);`,
        secure: `// ✅ Secure (Single parameterized statement)
const stmt = db.prepare(
  "SELECT id, username, role, email FROM users WHERE email = ?"
);
stmt.all(email);`,
      },
      py: {
        vuln: `# ❌ Vulnerable (executescript allows stacked queries)
cursor.executescript(f"SELECT id, username, role, email FROM users WHERE email = '{email}'")`,
        secure: `# ✅ Secure (Single parameterized execute)
cursor.execute(
    "SELECT id, username, role, email FROM users WHERE email = ?",
    (email,)
)`,
      },
    },
  },
  {
    id: "defender-mode",
    number: 6,
    type: "defender",
    url: "https://acme-portal.local/security-review",
    title: {
      es: "Modo Defensor (Corregí el código)",
      en: "Defender Mode (Fix the Code)",
    },
    objective: {
      es: "Ahora estás del lado azul (Defensor). Auditá 3 consultas vulnerables y elegí la corrección segura para pasar las pruebas contra ataques SQLi.",
      en: "Now you're on the Blue Team (Defender). Audit 3 vulnerable queries and pick the secure fix to pass automated SQLi attack tests.",
    },
    hint: {
      es: "Buscá siempre marcadores de posición (<code>?</code> o <code>$1</code>) con parámetros separados. Reemplazar comillas manualmente o usar template strings sigue siendo riesgoso.",
      en: "Always look for placeholders (<code>?</code> or <code>$1</code>) with separate parameter arrays. Manual quote-stripping or template literals are still risky.",
    },
    challenges: [
      {
        title: {
          es: "1/3 — Endpoint de Login",
          en: "1/3 — Login Endpoint",
        },
        vulnerableSnippet: `const sql = \`SELECT * FROM users WHERE username = '\${req.body.user}' AND password = '\${req.body.pass}'\`;
db.exec(sql);`,
        options: [
          {
            id: "a",
            correct: false,
            code: `const cleanUser = req.body.user.replace("OR", "");
const sql = \`SELECT * FROM users WHERE username = '\${cleanUser}' AND password = '\${req.body.pass}'\`;`,
            feedback: {
              es: "Filtrar palabras clave como 'OR' falla fácilmente: un atacante puede usar 'or' en minúsculas, 'OORR' o `admin' --`.",
              en: "Blacklisting keywords like 'OR' is easily bypassed using lowercase 'or', 'OORR', or `admin' --`.",
            },
          },
          {
            id: "b",
            correct: true,
            code: `const stmt = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?");
stmt.get(req.body.user, req.body.pass);`,
            feedback: {
              es: "¡Exacto! El Prepared Statement compila la estructura SQL por separado y enlaza `user` y `pass` como datos puros.",
              en: "Spot on! The Prepared Statement compiles the SQL structure separately and binds `user` and `pass` strictly as data.",
            },
          },
          {
            id: "c",
            correct: false,
            code: `const sql = "SELECT * FROM users WHERE username = '" + req.body.user.trim() + "' AND password = '" + req.body.pass.trim() + "'";`,
            feedback: {
              es: "`.trim()` solo quita espacios al principio y al final; las comillas simples e inyecciones siguen funcionando igual.",
              en: "`.trim()` only removes leading/trailing spaces; single quotes and SQL payloads still execute.",
            },
          },
        ],
      },
      {
        title: {
          es: "2/3 — Buscador de Productos (LIKE)",
          en: "2/3 — Product Search (LIKE)",
        },
        vulnerableSnippet: `const sql = \`SELECT id, name, price FROM products WHERE name LIKE '%\${req.query.q}%'\`;
db.exec(sql);`,
        options: [
          {
            id: "a",
            correct: false,
            code: `const stmt = db.prepare(\`SELECT id, name, price FROM products WHERE name LIKE '%\${req.query.q}%'\`);
stmt.all();`,
            feedback: {
              es: "Trampa clásica: usar `db.prepare()` NO protege nada si seguís interpolando `${req.query.q}` dentro del string SQL.",
              en: "Classic pitfall: calling `db.prepare()` offers zero protection if you still interpolate `${req.query.q}` into the SQL string.",
            },
          },
          {
            id: "b",
            correct: false,
            code: `const q = req.query.q.slice(0, 40);
db.exec("SELECT id, name, price FROM products WHERE name LIKE '%" + q + "%'");`,
            feedback: {
              es: "Limitar la longitud a 40 caracteres no detiene payloads cortos como `' OR 1=1 --`.",
              en: "Limiting length to 40 chars does not stop short payloads like `' OR 1=1 --`.",
            },
          },
          {
            id: "c",
            correct: true,
            code: `const stmt = db.prepare("SELECT id, name, price FROM products WHERE name LIKE ?");
stmt.all(\`%\${req.query.q}%\`);`,
            feedback: {
              es: "¡Perfecto! Los `%` van dentro del valor del parámetro, mientras que la consulta usa `?`.",
              en: "Perfect! The `%` wildcards go inside the bound parameter value while the query uses `?`.",
            },
          },
        ],
      },
      {
        title: {
          es: "3/3 — Consulta por ID numérico",
          en: "3/3 — Numeric ID Lookup",
        },
        vulnerableSnippet: `const sql = "SELECT id, name, price FROM products WHERE id = " + req.params.id;
db.exec(sql);`,
        options: [
          {
            id: "a",
            correct: true,
            code: `const id = Number.parseInt(req.params.id, 10);
if (Number.isNaN(id)) throw new Error("Invalid ID");
const stmt = db.prepare("SELECT id, name, price FROM products WHERE id = ?");
stmt.get(id);`,
            feedback: {
              es: "¡Excelente! Combinás validación estricta de tipo (`parseInt` + `isNaN`) con consulta parametrizada (`?`): defensa en profundidad.",
              en: "Excellent! Combining strict type validation (`parseInt` + `isNaN`) with a parameterized query (`?`) gives you defense-in-depth.",
            },
          },
          {
            id: "b",
            correct: false,
            code: `const sql = \`SELECT id, name, price FROM products WHERE id = '\${req.params.id}'\`;
db.exec(sql);`,
            feedback: {
              es: "Envolver un ID en comillas sin parametrizar solo cambia el payload necesario (`1' OR '1'='1`). Sigue siendo vulnerable.",
              en: "Wrapping an ID in quotes without parameterization just changes the payload (`1' OR '1'='1`). Still vulnerable.",
            },
          },
          {
            id: "c",
            correct: false,
            code: `const sql = "SELECT id, name, price FROM products WHERE id = " + req.params.id.replace(";", "");
db.exec(sql);`,
            feedback: {
              es: "Quitar `;` no impide inyecciones `UNION SELECT` ni condiciones `1 OR 1=1`.",
              en: "Stripping `;` does not stop `UNION SELECT` or `1 OR 1=1` injections.",
            },
          },
        ],
      },
    ],
    code: {
      js: {
        vuln: `// ❌ Anti-pattern: prepare() with string interpolation
const stmt = db.prepare(\`SELECT * FROM products WHERE name LIKE '%\${q}%'\`);`,
        secure: `// ✅ Best practice: placeholder + bound parameter
const stmt = db.prepare("SELECT * FROM products WHERE name LIKE ?");
stmt.all(\`%\${q}%\`);`,
      },
      py: {
        vuln: `# ❌ Anti-pattern: f-string inside execute()
cursor.execute(f"SELECT * FROM products WHERE name LIKE '%{q}%'")`,
        secure: `# ✅ Best practice: tuple parameter binding
cursor.execute("SELECT * FROM products WHERE name LIKE ?", (f"%{q}%",))`,
      },
    },
  },
];
