/* Run with Node.js from the package root: node tests/smoke_test.js */
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const context = { console: console };
vm.createContext(context);
const order = [
  "core/dvds_loader.js", "core/dvds_diagnostics.js", "core/dvds_parser.js",
  "core/dvds_association.js", "core/dvds_normalizer.js", "core/dvds_validator.js",
  "adapters/javascript.js", "adapters/html.js", "adapters/css.js",
  "adapters/python.js", "core/dvds.js"
];
order.forEach(p => vm.runInContext(fs.readFileSync(path.join(__dirname, "..", p), "utf8"), context));
const spec = fs.readFileSync(path.join(__dirname, "..", "spec/DVDS_v1.1.0.json"), "utf8");
context.DVDS.loadSpec(spec);
const source = fs.readFileSync(path.join(__dirname, "fixtures/javascript_basic.js"), "utf8");
const result = context.DVDS.parse(source, {file:"javascript_basic.js", language:"javascript"});
const valid = context.DVDS.validateResult(result);
if (!valid.valid) throw new Error(valid.errors.join("; "));
if (result.records.length !== 1) throw new Error("Expected one documentation record.");
if (result.records[0].name !== "calculateStock") throw new Error("Expected calculateStock association.");
console.log("DVDS Core smoke tests passed.");
