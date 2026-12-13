const fs = require("fs");
const path = require("path");

const source = path.join(__dirname, "..", "node_modules", ".prisma");
const target = path.join(__dirname, "..", "..", "..", "apps", "api", "node_modules", ".prisma");

if (!fs.existsSync(source)) {
  console.error("Prisma client has not been generated yet.");
  process.exit(1);
}

fs.mkdirSync(target, { recursive: true });
fs.cpSync(source, target, { recursive: true, force: true });
console.log("Copied Prisma client to the API workspace.");
