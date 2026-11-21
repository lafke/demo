// DEMO ONLY: every handler below is vulnerable on purpose. Do not deploy or copy.
const express = require("express");
const { exec } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const _ = require("lodash");

const app = express();
app.use(express.json());
// Stand-in for a SQL driver with a sqlite3-style API.
const db = { all: (sql, cb) => cb(null, [{ sql }]) };

// Hardcoded credential (fake key from the AWS documentation).
const AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE";
const AWS_SECRET_ACCESS_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";

// SQL injection: user input is concatenated into the query.
app.get("/users", (req, res) => {
  const query = "SELECT * FROM users WHERE name = '" + req.query.name + "'";
  db.all(query, (err, rows) => res.json(rows));
});

// Command injection: user input reaches a shell.
app.get("/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (err, stdout) => res.send(stdout));
});

// Path traversal: the file name is not confined to a directory.
app.get("/files", (req, res) => {
  const file = path.join(__dirname, "uploads", req.query.name);
  res.send(fs.readFileSync(file, "utf8"));
});

// Reflected cross-site scripting: input is written into HTML unescaped.
app.get("/hello", (req, res) => {
  res.send("<h1>Hello, " + req.query.name + "</h1>");
});

// Code injection: user input is evaluated.
app.post("/calc", (req, res) => {
  res.json({ result: eval(req.body.expression) });
});

// Weak hash for passwords.
app.post("/register", (req, res) => {
  const hash = crypto.createHash("md5").update(req.body.password).digest("hex");
  res.json({ hash });
});

// Open redirect.
app.get("/go", (req, res) => res.redirect(req.query.url));

// Prototype pollution through a vulnerable lodash version.
app.post("/settings", (req, res) => {
  res.json(_.merge({}, req.body));
});

app.listen(3000);
