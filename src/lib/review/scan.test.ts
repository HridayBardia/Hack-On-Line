import { describe, expect, it } from "vitest";
import { describeStructure, findSecrets, gitignoreCoversEnv, isEnvFile, isKeyFile, mask, pickFiles, readEnvFile, redactSecrets } from "./scan";

describe("isEnvFile", () => {
  it.each([".env", ".env.local", ".env.production", "server/.env", "apps/web/.env.development"])("flags %s", (path) => expect(isEnvFile(path)).toBe(true));
  it.each([".env.example", ".env.sample", "config/.env.template", "env.ts", "src/environment.js", ".envrc.md"])("ignores %s", (path) => expect(isEnvFile(path)).toBe(false));
});

describe("isKeyFile", () => {
  it.each(["key.pem", "deploy/id_rsa", "serviceAccount.json".replace("A", "-a"), "firebase-adminsdk-abc.json", ".npmrc"])("flags %s", (path) => expect(isKeyFile(path)).toBe(true));
  it.each(["package.json", "keys.ts", "README.md"])("ignores %s", (path) => expect(isKeyFile(path)).toBe(false));
});

describe("findSecrets", () => {
  const fakeOpenRouter = `sk-or-v1-${"a1".repeat(32)}`;
  const code = [
    "const ok = process.env.API_KEY;",
    `const key = "${fakeOpenRouter}";`,
    'const aws = "AKIAABCDEFGHIJKLMNOP";',
    'const db = "postgres://admin:hunter2pass@db.example.com:5432/app";',
    'const password = "correct-horse-battery";',
    "-----BEGIN RSA PRIVATE KEY-----",
  ].join("\n");

  it("finds each kind, one per line, with line numbers", () => {
    const found = findSecrets("src/app.ts", code);
    expect(found.map((f) => [f.line, f.kind])).toEqual([
      [2, "OpenRouter key"],
      [3, "AWS access key"],
      [4, "Database URL with password"],
      [5, "Hard-coded secret"],
      [6, "Private key"],
    ]);
  });

  it("never keeps the secret itself", () => {
    for (const finding of findSecrets("src/app.ts", code)) {
      expect(finding.preview).toMatch(/^.{4}\*{4,12}$/);
      expect(code).not.toContain(finding.preview);
    }
  });

  it("ignores environment variable reads", () => expect(findSecrets("a.ts", "const k = process.env.OPENAI_API_KEY")).toEqual([]));
});

describe("redactSecrets", () => {
  it("removes every match, even several on one line", () => {
    const text = 'a = "AKIAABCDEFGHIJKLMNOP"; b = "AKIAQRSTUVWXYZ234567"';
    expect(redactSecrets(text)).toBe('a = "[REDACTED]"; b = "[REDACTED]"');
  });
  it("leaves ordinary code alone", () => expect(redactSecrets("const x = 1;")).toBe("const x = 1;"));
});

describe("mask", () => {
  it("shows the start only", () => expect(mask("supersecretvalue")).toBe("supe************"));
});

describe("readEnvFile", () => {
  it("records key names and counts values without keeping them", () => {
    const env = readEnvFile(".env", '# comment\nDATABASE_URL=mysql://x\nEMPTY=\nexport TOKEN="abc" # note\nQUOTED=""\n');
    expect(env).toEqual({ path: ".env", keys: ["DATABASE_URL", "EMPTY", "TOKEN", "QUOTED"], filled: 2 });
    expect(JSON.stringify(env)).not.toContain("mysql://x");
  });
});

describe("gitignoreCoversEnv", () => {
  it.each([".env", ".env*", "/.env", ".env.local", "**/.env", "*.env"])("accepts %s", (line) => expect(gitignoreCoversEnv(`node_modules\n${line}\n`)).toBe(true));
  it("is false without a rule", () => expect(gitignoreCoversEnv("node_modules\ndist\n")).toBe(false));
  it("is false without a .gitignore", () => expect(gitignoreCoversEnv(null)).toBe(false));
});

describe("describeStructure", () => {
  const tree = [
    { path: "package.json", size: 500 },
    { path: "src/app.ts", size: 3000 },
    { path: "src/app.test.ts", size: 800 },
    { path: "node_modules/react/index.js", size: 100 },
    { path: ".github/workflows/ci.yml", size: 200 },
    { path: "README.md", size: 900 },
  ];
  const s = describeStructure(tree);
  it("counts source files and skips installed folders", () => {
    expect(s.sourceFiles).toBe(2);
    expect(s.languages[0]).toEqual({ name: "TypeScript", files: 2 });
  });
  it("notices tests, CI and committed node_modules", () => {
    expect(s.hasTests).toBe(true);
    expect(s.hasCi).toBe(true);
    expect(s.generatedCommitted).toEqual(["node_modules"]);
  });
});

describe("pickFiles", () => {
  it("puts manifests and entry points first and never picks secrets or generated files", () => {
    const picked = pickFiles([
      { path: "src/utils/helpers.ts", size: 4000 },
      { path: "src/index.ts", size: 5000 },
      { path: "package.json", size: 800 },
      { path: ".env", size: 200 },
      { path: "key.pem", size: 1700 },
      { path: "dist/bundle.js", size: 90000 },
      { path: "logo.png", size: 20000 },
      { path: "package-lock.json", size: 300000 },
    ]).map((f) => f.path);
    expect(picked).toEqual(["package.json", "src/index.ts", "src/utils/helpers.ts"]);
  });
});
