import { a as e, i as t, o as n, r, t as i } from "./Middleware-DFYUgleS.js";
import { _ as a, g as o, h as s, p as c } from "./src-D6jwVwcB.js";
import { $ as ee, C as l, E as u, I as d, L as f, N as p, P as m, Q as h, S as g, T as te, V as _, W as v, X as ne, Z as y, _ as b, b as x, c as re, g as ie, l as S, m as C, n as w, p as T, q as ae, r as oe, t as E, u as se } from "./chunk-CSCIHK7Q-CL-SOVhB.js";
import { G as ce, a as le, b as ue, f as de, g as D, h as fe, i as pe, o as me, v as he, y as ge } from "./chunk-5ZQYHXKU-Ds7xyurc.js";
import { t as _e } from "./chunk-WU5MYG2G-_-7ULevb.js";
import { i as ve, o as ye } from "./chunk-O5CBEL6O-DfBUSM-U.js";
import "./chunk-BSJP7CBP-CGkMM2tN.js";
import "./chunk-L5ZTLDWV-CZXHP946.js";
import "./chunk-NZK2D7GU-t1MgXZyI.js";
import "./chunk-3OPIFGDE-C14dBpt1.js";
import "./chunk-KSCS5N6A-B_EZNbC2.js";
import { n as be } from "./chunk-LZXEDZCA-Dwvyt9ZA.js";
import { n as xe, t as Se } from "./chunk-XPW4576I-C3MRIOBK.js";
//#region ../../node_modules/.pnpm/es-toolkit@1.46.1/node_modules/es-toolkit/dist/compat/_internal/isPrototype.mjs
function Ce(e) {
	let t = e?.constructor;
	return e === (typeof t == "function" ? t.prototype : Object.prototype);
}
//#endregion
//#region ../../node_modules/.pnpm/es-toolkit@1.46.1/node_modules/es-toolkit/dist/compat/predicate/isEmpty.mjs
function O(e) {
	if (e == null) return !0;
	if (ce(e)) return typeof e.splice != "function" && typeof e != "string" && !ue(e) && !he(e) && !ge(e) ? !1 : e.length === 0;
	if (typeof e == "object") {
		if (e instanceof Map || e instanceof Set) return e.size === 0;
		let t = Object.keys(e);
		return Ce(e) ? t.filter((e) => e !== "constructor").length === 0 : t.length === 0;
	}
	return !0;
}
//#endregion
//#region ../../node_modules/.pnpm/mermaid@11.15.0/node_modules/mermaid/dist/mermaid.core.mjs
var k = "c4", we = {
	id: k,
	detector: /* @__PURE__ */ s((e) => /^\s*C4Context|C4Container|C4Component|C4Dynamic|C4Deployment/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./c4Diagram-AAUBKEIU-DE55XsnD.js");
		return {
			id: k,
			diagram: e
		};
	}, "loader")
}, A = "flowchart", Te = {
	id: A,
	detector: /* @__PURE__ */ s((e, t) => t?.flowchart?.defaultRenderer === "dagre-wrapper" || t?.flowchart?.defaultRenderer === "elk" ? !1 : /^\s*graph/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./flowDiagram-I6XJVG4X-DZCkkm4Q.js");
		return {
			id: A,
			diagram: e
		};
	}, "loader")
}, j = "flowchart-v2", Ee = {
	id: j,
	detector: /* @__PURE__ */ s((e, t) => t?.flowchart?.defaultRenderer === "dagre-d3" ? !1 : (t?.flowchart?.defaultRenderer === "elk" && (t.layout = "elk"), /^\s*graph/.test(e) && t?.flowchart?.defaultRenderer === "dagre-wrapper" ? !0 : /^\s*flowchart/.test(e)), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./flowDiagram-I6XJVG4X-DZCkkm4Q.js");
		return {
			id: j,
			diagram: e
		};
	}, "loader")
}, M = "er", De = {
	id: M,
	detector: /* @__PURE__ */ s((e) => /^\s*erDiagram/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./erDiagram-TEJ5UH35-BX68cyzi.js");
		return {
			id: M,
			diagram: e
		};
	}, "loader")
}, N = "gitGraph", Oe = {
	id: N,
	detector: /* @__PURE__ */ s((e) => /^\s*gitGraph/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./gitGraphDiagram-PVQCEYII-DHPdQUlz.js");
		return {
			id: N,
			diagram: e
		};
	}, "loader")
}, P = "gantt", ke = {
	id: P,
	detector: /* @__PURE__ */ s((e) => /^\s*gantt/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./ganttDiagram-6RSMTGT7-D7fEB2Vb.js");
		return {
			id: P,
			diagram: e
		};
	}, "loader")
}, F = "info", Ae = {
	id: F,
	detector: /* @__PURE__ */ s((e) => /^\s*info/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./infoDiagram-5YYISTIA-CsIc20cU.js");
		return {
			id: F,
			diagram: e
		};
	}, "loader")
}, I = "pie", je = {
	id: I,
	detector: /* @__PURE__ */ s((e) => /^\s*pie/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./pieDiagram-4H26LBE5-vnb15OFf.js");
		return {
			id: I,
			diagram: e
		};
	}, "loader")
}, L = "quadrantChart", Me = {
	id: L,
	detector: /* @__PURE__ */ s((e) => /^\s*quadrantChart/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./quadrantDiagram-W4KKPZXB-CnO8uqsc.js");
		return {
			id: L,
			diagram: e
		};
	}, "loader")
}, R = "xychart", Ne = {
	id: R,
	detector: /* @__PURE__ */ s((e) => /^\s*xychart(-beta)?/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./xychartDiagram-2RQKCTM6-BZgujjtI.js");
		return {
			id: R,
			diagram: e
		};
	}, "loader")
}, z = "requirement", Pe = {
	id: z,
	detector: /* @__PURE__ */ s((e) => /^\s*requirement(Diagram)?/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./requirementDiagram-4Y6WPE33-Db546F6E.js");
		return {
			id: z,
			diagram: e
		};
	}, "loader")
}, B = "sequence", Fe = {
	id: B,
	detector: /* @__PURE__ */ s((e) => /^\s*sequenceDiagram/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./sequenceDiagram-3UESZ5HK-DVXla7_z.js");
		return {
			id: B,
			diagram: e
		};
	}, "loader")
}, V = "class", Ie = {
	id: V,
	detector: /* @__PURE__ */ s((e, t) => t?.class?.defaultRenderer === "dagre-wrapper" ? !1 : /^\s*classDiagram/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./classDiagram-4FO5ZUOK-qwC6UEtB.js");
		return {
			id: V,
			diagram: e
		};
	}, "loader")
}, H = "classDiagram", Le = {
	id: H,
	detector: /* @__PURE__ */ s((e, t) => /^\s*classDiagram/.test(e) && t?.class?.defaultRenderer === "dagre-wrapper" ? !0 : /^\s*classDiagram-v2/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./classDiagram-v2-Q7XG4LA2-345BwE8z.js");
		return {
			id: H,
			diagram: e
		};
	}, "loader")
}, Re = "state", ze = {
	id: Re,
	detector: /* @__PURE__ */ s((e, t) => t?.state?.defaultRenderer === "dagre-wrapper" ? !1 : /^\s*stateDiagram/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./stateDiagram-AJRCARHV-OjOPhNJq.js");
		return {
			id: Re,
			diagram: e
		};
	}, "loader")
}, Be = "stateDiagram", Ve = {
	id: Be,
	detector: /* @__PURE__ */ s((e, t) => !!(/^\s*stateDiagram-v2/.test(e) || /^\s*stateDiagram/.test(e) && t?.state?.defaultRenderer === "dagre-wrapper"), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./stateDiagram-v2-BHNVJYJU-CnY5y5uV.js");
		return {
			id: Be,
			diagram: e
		};
	}, "loader")
}, He = "journey", Ue = {
	id: He,
	detector: /* @__PURE__ */ s((e) => /^\s*journey/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./journeyDiagram-JHISSGLW-B6CXqj-K.js");
		return {
			id: He,
			diagram: e
		};
	}, "loader")
}, We = { draw: /* @__PURE__ */ s((e, t, n) => {
	o.debug("rendering svg for syntax error\n");
	let r = _e(t), i = r.append("g");
	r.attr("viewBox", "0 0 2412 512"), re(r, 100, 512, !0), i.append("path").attr("class", "error-icon").attr("d", "m411.313,123.313c6.25-6.25 6.25-16.375 0-22.625s-16.375-6.25-22.625,0l-32,32-9.375,9.375-20.688-20.688c-12.484-12.5-32.766-12.5-45.25,0l-16,16c-1.261,1.261-2.304,2.648-3.31,4.051-21.739-8.561-45.324-13.426-70.065-13.426-105.867,0-192,86.133-192,192s86.133,192 192,192 192-86.133 192-192c0-24.741-4.864-48.327-13.426-70.065 1.402-1.007 2.79-2.049 4.051-3.31l16-16c12.5-12.492 12.5-32.758 0-45.25l-20.688-20.688 9.375-9.375 32.001-31.999zm-219.313,100.687c-52.938,0-96,43.063-96,96 0,8.836-7.164,16-16,16s-16-7.164-16-16c0-70.578 57.422-128 128-128 8.836,0 16,7.164 16,16s-7.164,16-16,16z"), i.append("path").attr("class", "error-icon").attr("d", "m459.02,148.98c-6.25-6.25-16.375-6.25-22.625,0s-6.25,16.375 0,22.625l16,16c3.125,3.125 7.219,4.688 11.313,4.688 4.094,0 8.188-1.563 11.313-4.688 6.25-6.25 6.25-16.375 0-22.625l-16.001-16z"), i.append("path").attr("class", "error-icon").attr("d", "m340.395,75.605c3.125,3.125 7.219,4.688 11.313,4.688 4.094,0 8.188-1.563 11.313-4.688 6.25-6.25 6.25-16.375 0-22.625l-16-16c-6.25-6.25-16.375-6.25-22.625,0s-6.25,16.375 0,22.625l15.999,16z"), i.append("path").attr("class", "error-icon").attr("d", "m400,64c8.844,0 16-7.164 16-16v-32c0-8.836-7.156-16-16-16-8.844,0-16,7.164-16,16v32c0,8.836 7.156,16 16,16z"), i.append("path").attr("class", "error-icon").attr("d", "m496,96.586h-32c-8.844,0-16,7.164-16,16 0,8.836 7.156,16 16,16h32c8.844,0 16-7.164 16-16 0-8.836-7.156-16-16-16z"), i.append("path").attr("class", "error-icon").attr("d", "m436.98,75.605c3.125,3.125 7.219,4.688 11.313,4.688 4.094,0 8.188-1.563 11.313-4.688l32-32c6.25-6.25 6.25-16.375 0-22.625s-16.375-6.25-22.625,0l-32,32c-6.251,6.25-6.251,16.375-0.001,22.625z"), i.append("text").attr("class", "error-text").attr("x", 1440).attr("y", 250).attr("font-size", "150px").style("text-anchor", "middle").text("Syntax error in text"), i.append("text").attr("class", "error-text").attr("x", 1250).attr("y", 400).attr("font-size", "100px").style("text-anchor", "middle").text(`mermaid version ${n}`);
}, "draw") }, Ge = We, Ke = {
	db: {},
	renderer: We,
	parser: { parse: /* @__PURE__ */ s(() => {}, "parse") }
}, qe = "flowchart-elk", Je = {
	id: qe,
	detector: /* @__PURE__ */ s((e, t = {}) => /^\s*flowchart-elk/.test(e) || /^\s*(flowchart|graph)/.test(e) && t?.flowchart?.defaultRenderer === "elk" ? (t.layout = "elk", !0) : !1, "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./flowDiagram-I6XJVG4X-DZCkkm4Q.js");
		return {
			id: qe,
			diagram: e
		};
	}, "loader")
}, Ye = "timeline", Xe = {
	id: Ye,
	detector: /* @__PURE__ */ s((e) => /^\s*timeline/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./timeline-definition-PNZ67QCA-mtY3SY4y.js");
		return {
			id: Ye,
			diagram: e
		};
	}, "loader")
}, Ze = "mindmap", Qe = {
	id: Ze,
	detector: /* @__PURE__ */ s((e) => /^\s*mindmap/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./mindmap-definition-RKZ34NQL-9Nov1fuY.js");
		return {
			id: Ze,
			diagram: e
		};
	}, "loader")
}, U = "kanban", $e = {
	id: U,
	detector: /* @__PURE__ */ s((e) => /^\s*kanban/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./kanban-definition-UN3LZRKU-B6n80BMN.js");
		return {
			id: U,
			diagram: e
		};
	}, "loader")
}, et = "sankey", tt = {
	id: et,
	detector: /* @__PURE__ */ s((e) => /^\s*sankey(-beta)?/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./sankeyDiagram-5OEKKPKP-BCy-O4Y3.js");
		return {
			id: et,
			diagram: e
		};
	}, "loader")
}, nt = "packet", rt = {
	id: nt,
	detector: /* @__PURE__ */ s((e) => /^\s*packet(-beta)?/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./diagram-LMA3HP47-rVV8qB_d.js");
		return {
			id: nt,
			diagram: e
		};
	}, "loader")
}, it = "radar", at = {
	id: it,
	detector: /* @__PURE__ */ s((e) => /^\s*radar-beta/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./diagram-2AECGRRQ-ff5QB44C.js");
		return {
			id: it,
			diagram: e
		};
	}, "loader")
}, ot = "block", st = {
	id: ot,
	detector: /* @__PURE__ */ s((e) => /^\s*block(-beta)?/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./blockDiagram-GPEHLZMM-B87t_q7Y.js");
		return {
			id: ot,
			diagram: e
		};
	}, "loader")
}, ct = "treeView", lt = {
	id: ct,
	detector: /* @__PURE__ */ s((e) => /^\s*treeView-beta/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./diagram-5GNKFQAL-oN0MaH9F.js");
		return {
			id: ct,
			diagram: e
		};
	}, "loader")
}, ut = "architecture", dt = {
	id: ut,
	detector: /* @__PURE__ */ s((e) => /^\s*architecture/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./architectureDiagram-3BPJPVTR-Bu54ry6Y.js");
		return {
			id: ut,
			diagram: e
		};
	}, "loader")
}, ft = "eventmodeling", pt = {
	id: ft,
	detector: /* @__PURE__ */ s((e) => /^\s*eventmodeling/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./diagram-KO2AKTUF-B-Q1OjcF.js");
		return {
			id: ft,
			diagram: e
		};
	}, "loader")
}, mt = "ishikawa", ht = {
	id: mt,
	detector: /* @__PURE__ */ s((e) => /^\s*ishikawa(-beta)?\b/i.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./ishikawaDiagram-YF4QCWOH-BPkIVx_K.js");
		return {
			id: mt,
			diagram: e
		};
	}, "loader")
}, gt = "venn", _t = {
	id: gt,
	detector: /* @__PURE__ */ s((e) => /^\s*venn-beta/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./vennDiagram-CIIHVFJN-DiORqu5q.js");
		return {
			id: gt,
			diagram: e
		};
	}, "loader")
}, vt = "treemap", yt = {
	id: vt,
	detector: /* @__PURE__ */ s((e) => /^\s*treemap/.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./diagram-OG6HWLK6-DpHmcX8l.js");
		return {
			id: vt,
			diagram: e
		};
	}, "loader")
}, bt = "wardley-beta", xt = {
	id: bt,
	detector: /* @__PURE__ */ s((e) => /^\s*wardley-beta/i.test(e), "detector"),
	loader: /* @__PURE__ */ s(async () => {
		let { diagram: e } = await import("./wardleyDiagram-YWT4CUSO-Cnq1U6SG.js");
		return {
			id: bt,
			diagram: e
		};
	}, "loader")
}, St = !1, W = /* @__PURE__ */ s(() => {
	St || (St = !0, p("error", Ke, (e) => e.toLowerCase().trim() === "error"), p("---", {
		db: { clear: /* @__PURE__ */ s(() => {}, "clear") },
		styles: {},
		renderer: { draw: /* @__PURE__ */ s(() => {}, "draw") },
		parser: { parse: /* @__PURE__ */ s(() => {
			throw Error("Diagrams beginning with --- are not valid. If you were trying to use a YAML front-matter, please ensure that you've correctly opened and closed the YAML front-matter with un-indented `---` blocks");
		}, "parse") },
		init: /* @__PURE__ */ s(() => null, "init")
	}, (e) => e.toLowerCase().trimStart().startsWith("---")), m(Je, Qe, dt), m(we, $e, Le, Ie, De, ke, Ae, je, Pe, Fe, Ee, Te, Xe, Oe, Ve, ze, Ue, Me, tt, rt, Ne, st, pt, lt, at, ht, yt, _t, xt));
}, "addDiagrams"), Ct = /* @__PURE__ */ s(async () => {
	o.debug("Loading registered diagrams");
	let e = (await Promise.allSettled(Object.entries(C).map(async ([e, { detector: t, loader: n }]) => {
		if (n) try {
			g(e);
		} catch {
			try {
				let { diagram: e, id: r } = await n();
				p(r, e, t);
			} catch (t) {
				throw o.error(`Failed to load external diagram with key ${e}. Removing from detectors.`), delete C[e], t;
			}
		}
	}))).filter((e) => e.status === "rejected");
	if (e.length > 0) {
		o.error(`Failed to load ${e.length} external diagrams`);
		for (let t of e) o.error(t);
		throw Error(`Failed to load ${e.length} external diagrams`);
	}
}, "loadRegisteredDiagrams"), wt = "graphics-document document";
function Tt(e, t) {
	e.attr("role", wt), t !== "" && e.attr("aria-roledescription", t);
}
s(Tt, "setA11yDiagramInfo");
function Et(e, t, n, r) {
	if (e.insert !== void 0) {
		if (n) {
			let t = `chart-desc-${r}`;
			e.attr("aria-describedby", t), e.insert("desc", ":first-child").attr("id", t).text(n);
		}
		if (t) {
			let n = `chart-title-${r}`;
			e.attr("aria-labelledby", n), e.insert("title", ":first-child").attr("id", n).text(t);
		}
	}
}
s(Et, "addSVGa11yTitleDescription");
var G = class e {
	constructor(e, t, n, r, i) {
		this.type = e, this.text = t, this.db = n, this.parser = r, this.renderer = i;
	}
	static {
		s(this, "Diagram");
	}
	static async fromText(t, n = {}) {
		let r = x(), i = T(t, r);
		t = me(t) + "\n";
		try {
			g(i);
		} catch {
			let e = l(i);
			if (!e) throw new E(`Diagram ${i} not found.`);
			let { id: t, diagram: n } = await e();
			p(t, n);
		}
		let { db: a, parser: o, renderer: s, init: c } = g(i);
		return o.parser && (o.parser.yy = a), a.clear?.(), c?.(r), n.title && a.setDiagramTitle?.(n.title), await o.parse(t), new e(i, t, a, o, s);
	}
	async render(e, t) {
		await this.renderer.draw(this.text, e, t, this);
	}
	getParser() {
		return this.parser;
	}
	getType() {
		return this.type;
	}
}, Dt = [], Ot = /* @__PURE__ */ s(() => {
	Dt.forEach((e) => {
		e();
	}), Dt = [];
}, "attachFunctions"), kt = /* @__PURE__ */ s((e) => e.replace(/^\s*%%(?!{)[^\n]+\n?/gm, "").trimStart(), "cleanupComments");
function At(e) {
	let t = e.match(b);
	if (!t) return {
		text: e,
		metadata: {}
	};
	let n = xe(t[1], { schema: Se }) ?? {};
	n = typeof n == "object" && !Array.isArray(n) ? n : {};
	let r = {};
	return n.displayMode && (r.displayMode = n.displayMode.toString()), n.title && (r.title = n.title.toString()), n.config && (r.config = n.config), {
		text: e.slice(t[0].length),
		metadata: r
	};
}
s(At, "extractFrontMatter");
var jt = /* @__PURE__ */ s((e) => e.replace(/\r\n?/g, "\n").replace(/<(\w+)([^>]*)>/g, (e, t, n) => "<" + t + n.replace(/="([^"]*)"/g, "='$1'") + ">"), "cleanupText"), Mt = /* @__PURE__ */ s((e) => {
	let { text: t, metadata: n } = At(e), { displayMode: r, title: i, config: a = {} } = n;
	return r && (a.gantt ||= {}, a.gantt.displayMode = r), {
		title: i,
		config: a,
		text: t
	};
}, "processFrontmatter"), Nt = /* @__PURE__ */ s((e) => {
	let t = D.detectInit(e) ?? {}, n = D.detectDirective(e, "wrap");
	return Array.isArray(n) ? t.wrap = n.some(({ type: e }) => e === "wrap") : n?.type === "wrap" && (t.wrap = !0), {
		text: fe(e),
		directive: t
	};
}, "processDirectives");
function K(e) {
	let t = Mt(jt(e)), n = Nt(t.text), r = pe(t.config, n.directive);
	return e = kt(n.text), {
		code: e,
		title: t.title,
		config: r
	};
}
s(K, "preprocessDiagram");
function Pt(e) {
	let t = new TextEncoder().encode(e), n = Array.from(t, (e) => String.fromCodePoint(e)).join("");
	return btoa(n);
}
s(Pt, "toBase64");
var Ft = 5e4, It = "graph TB;a[Maximum text size in diagram exceeded];style a fill:#faa", Lt = "sandbox", Rt = "loose", zt = "http://www.w3.org/2000/svg", Bt = "http://www.w3.org/1999/xlink", Vt = "http://www.w3.org/1999/xhtml", Ht = "100%", Ut = "100%", Wt = "border:0;margin:0;", Gt = "margin:0", Kt = "allow-top-navigation-by-user-activation allow-popups", qt = "The \"iframe\" tag is not supported by your browser.", Jt = ["foreignobject"], Yt = ["dominant-baseline"];
function q(e) {
	let t = K(e);
	return d(), w(t.config ?? {}), t;
}
s(q, "processAndSetConfigs");
async function Xt(e, t) {
	W();
	try {
		let { code: t, config: n } = q(e);
		return {
			diagramType: (await cn(t)).type,
			config: n
		};
	} catch (e) {
		if (t?.suppressErrors) return !1;
		throw e;
	}
}
s(Xt, "parse");
var Zt = /* @__PURE__ */ s((e, t, n = []) => `.${e} ${t} ${f(`{ ${n.join(" !important; ")} !important; }`)}`, "cssImportantStyles"), Qt = /* @__PURE__ */ s((e, t = /* @__PURE__ */ new Map()) => {
	let n = new CSSStyleSheet();
	if (e.fontFamily !== void 0 && n.insertRule(`:root { --mermaid-font-family: ${e.fontFamily}}`, n.cssRules.length), e.altFontFamily !== void 0 && n.insertRule(`:root { --mermaid-alt-font-family: ${e.altFontFamily}}`, n.cssRules.length), t instanceof Map) {
		let r = te(e) ? ["> *", "span"] : [
			"rect",
			"polygon",
			"ellipse",
			"circle",
			"path"
		];
		t.forEach((e) => {
			O(e.styles) || r.forEach((t) => {
				n.insertRule(Zt(e.id, t, e.styles), n.cssRules.length);
			}), O(e.textStyles) || n.insertRule(Zt(e.id, "tspan", (e?.textStyles || []).map((e) => e.replace("color", "fill"))), n.cssRules.length);
		});
	}
	let r = "";
	if (e.themeCSS !== void 0) if (typeof n.replaceSync == "function") {
		let t = new CSSStyleSheet();
		t.replaceSync(e.themeCSS), r = S(t) + "\n";
	} else r += `${e.themeCSS}
`;
	return r + S(n);
}, "createCssStyles"), $t = /* @__PURE__ */ s((a, c) => r(e(`${a}{${c}}`), i([/* @__PURE__ */ s(function(e, t, r, i) {
	if (e.type === "rule" && Array.isArray(e.props)) {
		if (e.parent && e.parent.type === "@keyframes") return;
		e.props = e.props.map((e) => e.startsWith(a) ? e : `${a} ${e}`);
	} else e.type.startsWith("@") && ([
		"@media",
		"@supports",
		"@layer",
		"@scope",
		"@container",
		"@starting-style",
		"@keyframes"
	].includes(e.type) || (o.warn(`Removing unsupported at-rule ${e.type} from CSS`), e.type = n));
}, "addNamespace"), t])), "compileCSS"), en = /* @__PURE__ */ s((e, t, n, r) => $t(r, ne(t, Qt(e, n), {
	...e.themeVariables,
	theme: e.theme,
	look: e.look
}, r)), "createUserStyles"), tn = /* @__PURE__ */ s((e = "", t, n) => {
	let r = e;
	return !n && !t && (r = r.replace(/marker-end="url\([\d+./:=?A-Za-z-]*?#/g, "marker-end=\"url(#")), r = le(r), r = r.replace(/<br>/g, "<br/>"), r;
}, "cleanUpSvgCode"), nn = /* @__PURE__ */ s((e = "", t) => `<iframe style="width:${Ht};height:${t?.viewBox?.baseVal?.height ? t.viewBox.baseVal.height + "px" : Ut};${Wt}" src="data:text/html;charset=UTF-8;base64,${Pt(`<body style="${Gt}">${e}</body>`)}" sandbox="${Kt}">
  ${qt}
</iframe>`, "putIntoIFrame"), rn = /* @__PURE__ */ s((e, t, n, r, i) => {
	let a = e.append("div");
	a.attr("id", n), r && a.attr("style", r);
	let o = a.append("svg").attr("id", t).attr("width", "100%").attr("xmlns", zt);
	return i && o.attr("xmlns:xlink", i), o.append("g"), e;
}, "appendDivSvgG");
function J(e, t) {
	return e.append("iframe").attr("id", t).attr("style", "width: 100%; height: 100%;").attr("sandbox", "");
}
s(J, "sandboxedIframe");
var an = /* @__PURE__ */ s((e, t, n, r) => {
	e.getElementById(t)?.remove(), e.getElementById(n)?.remove(), e.getElementById(r)?.remove();
}, "removeExistingElements"), on = /* @__PURE__ */ s(async function(e, t, n) {
	W();
	let r = q(t);
	t = r.code;
	let i = x();
	o.debug(i), t.length > (i?.maxTextSize ?? Ft) && (t = It);
	let a = `#${e}`, l = "i" + e, u = "#" + l, d = "d" + e, f = "#" + d, p = /* @__PURE__ */ s(() => {
		let e = c(h ? u : f).node();
		e && "remove" in e && e.remove();
	}, "removeTempElements"), m = c(document.body), h = i.securityLevel === Lt, g = i.securityLevel === Rt, te = i.fontFamily;
	n === void 0 ? (an(document, e, d, l), h ? (m = c(J(c(document.body), l).nodes()[0].contentDocument.body), m.node().style.margin = "0") : m = c("body"), rn(m, e, d)) : (n && (n.innerHTML = ""), h ? (m = c(J(c(n), l).nodes()[0].contentDocument.body), m.node().style.margin = "0") : m = c(n), rn(m, e, d, `font-family: ${te}`, Bt));
	let _, v;
	try {
		_ = await G.fromText(t, { title: r.title });
	} catch (e) {
		if (i.suppressErrorRendering) throw p(), e;
		_ = await G.fromText("error"), v = e;
	}
	let ne = m.select(f).node(), y = _.type, b = ne.firstChild, re = b.firstChild, S = _.renderer.getClasses?.(t, _), C = en(i, y, S, a), w = document.createElement("style");
	w.innerHTML = C, b.insertBefore(w, re);
	try {
		await _.renderer.draw(t, e, "11.15.0", _);
	} catch (n) {
		throw i.suppressErrorRendering ? p() : Ge.draw(t, e, "11.15.0"), n;
	}
	let T = m.select(`${f} svg`), ae = _.db.getAccTitle?.(), oe = _.db.getAccDescription?.();
	ln(y, T, ae, oe), m.select(`[id="${e}"]`).selectAll("foreignobject > *").attr("xmlns", Vt);
	let E = m.select(f).node().innerHTML;
	if (o.debug("config.arrowMarkerAbsolute", i.arrowMarkerAbsolute), E = tn(E, h, ie(i.arrowMarkerAbsolute)), h) {
		let e = m.select(f + " svg").node();
		E = nn(E, e);
	} else g || (E = ee.sanitize(E, {
		ADD_TAGS: Jt,
		ADD_ATTR: Yt,
		HTML_INTEGRATION_POINTS: { foreignobject: !0 }
	}));
	if (Ot(), v) throw v;
	return p(), {
		diagramType: y,
		svg: E,
		bindFunctions: _.db.bindFunctions
	};
}, "render");
function sn(e = {}) {
	let t = oe({}, e);
	t?.fontFamily && !t.themeVariables?.fontFamily && (t.themeVariables ||= {}, t.themeVariables.fontFamily = t.fontFamily), _(t), t?.theme && t.theme in y ? t.themeVariables = y[t.theme].getThemeVariables(t.themeVariables) : t && (t.themeVariables = y.default.getThemeVariables(t.themeVariables)), a((typeof t == "object" ? ae(t) : u()).logLevel), W();
}
s(sn, "initialize");
var cn = /* @__PURE__ */ s((e, t = {}) => {
	let { code: n } = K(e);
	return G.fromText(n, t);
}, "getDiagramFromText");
function ln(e, t, n, r) {
	Tt(t, e), Et(t, n, r, t.attr("id"));
}
s(ln, "addA11yInfo");
var Y = Object.freeze({
	render: on,
	parse: Xt,
	getDiagramFromText: cn,
	initialize: sn,
	getConfig: x,
	setConfig: v,
	getSiteConfig: u,
	updateSiteConfig: h,
	reset: /* @__PURE__ */ s(() => {
		d();
	}, "reset"),
	globalReset: /* @__PURE__ */ s(() => {
		d(se);
	}, "globalReset"),
	defaultConfig: se
});
a(x().logLevel), d(x());
var un = /* @__PURE__ */ s((e, t, n) => {
	o.warn(e), de(e) ? (n && n(e.str, e.hash), t.push({
		...e,
		message: e.str,
		error: e
	})) : (n && n(e), e instanceof Error && t.push({
		str: e.message,
		message: e.message,
		hash: e.name,
		error: e
	}));
}, "handleError"), dn = /* @__PURE__ */ s(async function(e = { querySelector: ".mermaid" }) {
	try {
		await fn(e);
	} catch (t) {
		if (de(t) && o.error(t.str), $.parseError && $.parseError(t), !e.suppressErrors) throw o.error("Use the suppressErrors option to suppress these errors"), t;
	}
}, "run"), fn = /* @__PURE__ */ s(async function({ postRenderCallback: e, querySelector: t, nodes: n } = { querySelector: ".mermaid" }) {
	let r = Y.getConfig();
	o.debug(`${e ? "" : "No "}Callback function found`);
	let i;
	if (n) i = n;
	else if (t) i = document.querySelectorAll(t);
	else throw Error("Nodes and querySelector are both undefined");
	o.debug(`Found ${i.length} diagrams`), r?.startOnLoad !== void 0 && (o.debug("Start On Load: " + r?.startOnLoad), Y.updateSiteConfig({ startOnLoad: r?.startOnLoad }));
	let a = new D.InitIDGenerator(r.deterministicIds, r.deterministicIDSeed), s, c = [];
	for (let t of Array.from(i)) {
		if (o.info("Rendering diagram: " + t.id), t.getAttribute("data-processed")) continue;
		t.setAttribute("data-processed", "true");
		let n = `mermaid-${a.next()}`;
		s = t.innerHTML, s = ye(D.entityDecode(s)).trim().replace(/<br\s*\/?>/gi, "<br/>");
		let r = D.detectInit(s);
		r && o.debug("Detected early reinit: ", r);
		try {
			let { svg: r, bindFunctions: i } = await Q(n, s, t);
			t.innerHTML = r, e && await e(n), i && i(t);
		} catch (e) {
			un(e, c, $.parseError);
		}
	}
	if (c.length > 0) throw c[0];
}, "runThrowsErrors"), pn = /* @__PURE__ */ s(function(e) {
	Y.initialize(e);
}, "initialize"), mn = /* @__PURE__ */ s(async function(e, t, n) {
	o.warn("mermaid.init is deprecated. Please use run instead."), e && pn(e);
	let r = {
		postRenderCallback: n,
		querySelector: ".mermaid"
	};
	typeof t == "string" ? r.querySelector = t : t && (t instanceof HTMLElement ? r.nodes = [t] : r.nodes = t), await dn(r);
}, "init"), hn = /* @__PURE__ */ s(async (e, { lazyLoad: t = !0 } = {}) => {
	W(), m(...e), t === !1 && await Ct();
}, "registerExternalDiagrams"), gn = /* @__PURE__ */ s(function() {
	if ($.startOnLoad) {
		let { startOnLoad: e } = Y.getConfig();
		e && $.run().catch((e) => o.error("Mermaid failed to initialize", e));
	}
}, "contentLoaded");
typeof document < "u" && window.addEventListener("load", gn, !1);
var _n = /* @__PURE__ */ s(function(e) {
	$.parseError = e;
}, "setParseErrorHandler"), X = [], Z = !1, vn = /* @__PURE__ */ s(async () => {
	if (!Z) {
		for (Z = !0; X.length > 0;) {
			let e = X.shift();
			if (e) try {
				await e();
			} catch (e) {
				o.error("Error executing queue", e);
			}
		}
		Z = !1;
	}
}, "executeQueue"), yn = /* @__PURE__ */ s(async (e, t) => new Promise((n, r) => {
	let i = /* @__PURE__ */ s(() => new Promise((i, a) => {
		Y.parse(e, t).then((e) => {
			i(e), n(e);
		}, (e) => {
			o.error("Error parsing", e), $.parseError?.(e), a(e), r(e);
		});
	}), "performCall");
	X.push(i), vn().catch(r);
}), "parse"), Q = /* @__PURE__ */ s((e, t, n) => new Promise((r, i) => {
	let a = /* @__PURE__ */ s(() => new Promise((a, s) => {
		Y.render(e, t, n).then((e) => {
			a(e), r(e);
		}, (e) => {
			o.error("Error parsing", e), $.parseError?.(e), s(e), i(e);
		});
	}), "performCall");
	X.push(a), vn().catch(i);
}), "render"), $ = {
	startOnLoad: !0,
	mermaidAPI: Y,
	parse: yn,
	render: Q,
	init: mn,
	run: dn,
	registerExternalDiagrams: hn,
	registerLayoutLoaders: be,
	initialize: pn,
	parseError: void 0,
	contentLoaded: gn,
	setParseErrorHandler: _n,
	detectType: T,
	registerIconPacks: ve,
	getRegisteredDiagramsMetadata: /* @__PURE__ */ s(() => Object.keys(C).map((e) => ({ id: e })), "getRegisteredDiagramsMetadata")
}, bn = $;
//#endregion
export { bn as default };
