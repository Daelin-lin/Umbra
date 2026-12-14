import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const { parse } = await import(process.env.ACORN_PATH || "acorn");
const root = process.argv[2] || "src";
const functions = [];
const sequences = new Set();
const windowSize = 40;
let repeatedWindows = 0;
let lines = 0,
  codeLines = 0;
const decisions = new Set([
  "IfStatement",
  "ConditionalExpression",
  "LogicalExpression",
  "ForStatement",
  "ForOfStatement",
  "ForInStatement",
  "WhileStatement",
  "DoWhileStatement",
  "CatchClause",
  "AssignmentPattern",
]);
for (const file of readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".js"))) {
  const code = readFileSync(join(root, file), "utf8");
  lines += code.split(/\r?\n/).length - Number(code.endsWith("\n"));
  function visit(node, parent, current) {
    if (!node?.type) return;
    if (["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"].includes(node.type)) {
      current = {
        file,
        line: node.loc.start.line,
        name: node.id?.name || parent.key?.name || parent.id?.name || "callback",
        cc: 1,
      };
      functions.push(current);
    }
    if (
      current &&
      (decisions.has(node.type) ||
        (node.type === "SwitchCase" && node.test) ||
        node.optional ||
        ["||=", "&&=", "??="].includes(node.operator))
    )
      current.cc++;
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach((item) => visit(item, node, current));
      else if (child?.type) visit(child, node, current);
    }
  }
  const occupied = new Set();
  const tokens = [];
  const ast = parse(code, {
    ecmaVersion: "latest",
    sourceType: "module",
    locations: true,
    onToken({ type, loc, start, end }) {
      if (type.label === "eof") return;
      tokens.push(code.slice(start, end));
      for (let line = loc.start.line; line <= loc.end.line; line++) occupied.add(line);
    },
  });
  // Cada coincidencia adicional cuenta una vez, incluso cuando se solapa.
  for (let i = 0; i + windowSize <= tokens.length; i++) {
    const key = JSON.stringify(tokens.slice(i, i + windowSize));
    if (sequences.has(key)) repeatedWindows++;
    sequences.add(key);
  }
  codeLines += occupied.size;
  visit(ast);
}
const sum = functions.reduce((total, f) => total + f.cc, 0);
console.log({
  lines,
  codeLines,
  repeatedWindows,
  functions: functions.length,
  sum,
  mean: (sum / functions.length).toFixed(2),
  above10: functions.filter((f) => f.cc > 10).length,
});
for (const f of functions.sort((a, b) => b.cc - a.cc).slice(0, 18))
  console.log(f.cc, f.file, f.name, f.line);
