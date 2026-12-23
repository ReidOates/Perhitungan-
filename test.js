// cek rumus: node test.js
import assert from "assert";
import { readFileSync } from "fs";
eval(readFileSync(new URL("./public/rumus.js", import.meta.url), "utf8") + `
const dekat = (a, b) => assert(Math.abs(a - b) < 1e-3, a + " != " + b);
dekat(solve(D.binomial, {n:6, p:.25}, "eq", 2), .2966);
dekat(solve(D.hipergeometrik, {N:20, K:8, n:5}, "eq", 3), .2384);
dekat(solve(D.geometrik, {p:.2}, "eq", 3), .128);
dekat(solve(D.poisson, {l:5}, "le", 2), .1247);
dekat(solve(D.uniform, {a:70, b:90}, "bt", 75, 85), .5);
dekat(solve(D.normal, {mu:4200, sd:225}, "bt", 3900, 4600), .8711);
dekat(solve(D.gamma, {a:3, b:2}, "le", 8), .7619);
dekat(solve(D.beta, {a:2, b:5}, "le", .5), .8906);
console.log("Semua rumus benar");
`);
