import { g as e, h as t } from "./src-D6jwVwcB.js";
import { t as n } from "./mermaid-parser.core-cWGRtlEP.js";
import { H as r, K as i, U as a, a as o, b as s, c, f as l, v as u, w as d, y as f } from "./chunk-CSCIHK7Q-CL-SOVhB.js";
import { i as p } from "./chunk-5ZQYHXKU-Ds7xyurc.js";
import { t as m } from "./chunk-WU5MYG2G-_-7ULevb.js";
import { t as h } from "./chunk-4BX2VUAB-B1Obr1Jn.js";
import { t as g } from "./chunk-QZHKN3VN-UrHknr2Y.js";
//#region ../../node_modules/.pnpm/mermaid@11.15.0/node_modules/mermaid/dist/chunks/mermaid.core/diagram-5GNKFQAL.mjs
var _ = new g(() => ({
	cnt: 1,
	stack: [{
		id: 0,
		level: -1,
		name: "/",
		children: []
	}]
})), v = /* @__PURE__ */ t(() => {
	_.reset(), o();
}, "clear"), y = /* @__PURE__ */ t(() => _.records.stack[0], "getRoot"), b = /* @__PURE__ */ t(() => _.records.cnt, "getCount"), x = l.treeView, S = {
	clear: v,
	addNode: /* @__PURE__ */ t((e, t) => {
		for (; e <= _.records.stack[_.records.stack.length - 1].level;) _.records.stack.pop();
		let n = {
			id: _.records.cnt++,
			level: e,
			name: t,
			children: []
		};
		_.records.stack[_.records.stack.length - 1].children.push(n), _.records.stack.push(n);
	}, "addNode"),
	getRoot: y,
	getCount: b,
	getConfig: /* @__PURE__ */ t(() => p(x, s().treeView), "getConfig"),
	getAccTitle: f,
	getAccDescription: u,
	getDiagramTitle: d,
	setAccDescription: r,
	setAccTitle: a,
	setDiagramTitle: i
}, C = /* @__PURE__ */ t((e) => {
	h(e, S), e.nodes.map((e) => S.addNode(e.indent ? parseInt(e.indent) : 0, e.name));
}, "populate"), w = { parse: /* @__PURE__ */ t(async (t) => {
	let r = await n("treeView", t);
	e.debug(r), C(r);
}, "parse") }, T = /* @__PURE__ */ t((e, t, n, r, i) => {
	let a = r.append("text").text(n.name).attr("dominant-baseline", "middle").attr("class", "treeView-node-label"), { height: o, width: s } = a.node().getBBox(), c = o + i.paddingY * 2, l = s + i.paddingX * 2;
	a.attr("x", e + i.paddingX), a.attr("y", t + c / 2), n.BBox = {
		x: e,
		y: t,
		width: l,
		height: c
	};
}, "positionLabel"), E = /* @__PURE__ */ t((e, t, n, r, i, a) => e.append("line").attr("x1", t).attr("y1", n).attr("x2", r).attr("y2", i).attr("stroke-width", a).attr("class", "treeView-node-line"), "positionLine"), D = /* @__PURE__ */ t((e, n, r) => {
	let i = 0, a = 0, o = /* @__PURE__ */ t((e, t, n, r) => {
		let o = r * (n.rowIndent + n.paddingX);
		T(o, i, t, e, n);
		let { height: s, width: c } = t.BBox;
		E(e, o - n.rowIndent, i + s / 2, o, i + s / 2, n.lineThickness), a = Math.max(a, o + c), i += s;
	}, "drawNode"), s = /* @__PURE__ */ t((t, n = 0) => {
		o(e, t, r, n), t.children.forEach((e) => {
			s(e, n + 1);
		});
		let { x: i, y: a, height: c } = t.BBox;
		if (t.children.length) {
			let { y: n, height: o } = t.children[t.children.length - 1].BBox;
			E(e, i + r.paddingX, a + c, i + r.paddingX, n + o / 2 + r.lineThickness / 2, r.lineThickness);
		}
	}, "processNode");
	return s(n), {
		totalHeight: i,
		totalWidth: a
	};
}, "drawTree"), O = { draw: /* @__PURE__ */ t((t, n, r, i) => {
	e.debug("Rendering treeView diagram\n" + t);
	let a = i.db, o = a.getRoot(), s = a.getConfig(), l = m(n), u = l.append("g");
	u.attr("class", "tree-view");
	let { totalHeight: d, totalWidth: f } = D(u, o, s);
	l.attr("viewBox", `-${s.lineThickness / 2} 0 ${f} ${d}`), c(l, d, f, s.useMaxWidth);
}, "draw") }, k = {
	labelFontSize: "16px",
	labelColor: "black",
	lineColor: "black"
}, A = {
	db: S,
	renderer: O,
	parser: w,
	styles: /* @__PURE__ */ t(({ treeView: e }) => {
		let { labelFontSize: t, labelColor: n, lineColor: r } = p(k, e);
		return `
    .treeView-node-label {
        font-size: ${t};
        fill: ${n};
    }
    .treeView-node-line {
        stroke: ${r};
    }
    `;
	}, "styles")
};
//#endregion
export { A as diagram };
