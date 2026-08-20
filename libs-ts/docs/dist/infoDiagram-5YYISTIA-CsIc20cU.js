import { g as e, h as t } from "./src-D6jwVwcB.js";
import { t as n } from "./mermaid-parser.core-cWGRtlEP.js";
import { c as r } from "./chunk-CSCIHK7Q-CL-SOVhB.js";
import { t as i } from "./chunk-WU5MYG2G-_-7ULevb.js";
//#region ../../node_modules/.pnpm/mermaid@11.15.0/node_modules/mermaid/dist/chunks/mermaid.core/infoDiagram-5YYISTIA.mjs
var a = { parse: /* @__PURE__ */ t(async (t) => {
	let r = await n("info", t);
	e.debug(r);
}, "parse") }, o = { version: "11.15.0" }, s = {
	parser: a,
	db: { getVersion: /* @__PURE__ */ t(() => o.version, "getVersion") },
	renderer: { draw: /* @__PURE__ */ t((t, n, a) => {
		e.debug("rendering info diagram\n" + t);
		let o = i(n);
		r(o, 100, 400, !0), o.append("g").append("text").attr("x", 100).attr("y", 40).attr("class", "version").attr("font-size", 32).style("text-anchor", "middle").text(`v${a}`);
	}, "draw") }
};
//#endregion
export { s as diagram };
