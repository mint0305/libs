//#region ../../node_modules/.pnpm/stylis@4.4.0/node_modules/stylis/src/Enum.js
var e = "-ms-", t = "-moz-", n = "-webkit-", r = "comm", i = "rule", a = "decl", o = "@media", s = "@import", c = "@supports", l = "@namespace", u = "@keyframes", d = "@layer", f = "@scope", p = Math.abs, m = String.fromCharCode, h = Object.assign;
function g(e, t) {
	return x(e, 0) ^ 45 ? (((t << 2 ^ x(e, 0)) << 2 ^ x(e, 1)) << 2 ^ x(e, 2)) << 2 ^ x(e, 3) : 0;
}
function _(e) {
	return e.trim();
}
function v(e, t) {
	return (e = t.exec(e)) ? e[0] : e;
}
function y(e, t, n) {
	return e.replace(t, n);
}
function b(e, t) {
	return e.indexOf(t);
}
function x(e, t) {
	return e.charCodeAt(t) | 0;
}
function S(e, t, n) {
	return e.slice(t, n);
}
function C(e) {
	return e.length;
}
function w(e) {
	return e.length;
}
function T(e, t) {
	return t.push(e), e;
}
function E(e, t) {
	return e.map(t).join("");
}
function D(e, t) {
	return e.filter(function(e) {
		return !v(e, t);
	});
}
//#endregion
//#region ../../node_modules/.pnpm/stylis@4.4.0/node_modules/stylis/src/Tokenizer.js
var O = 1, k = 1, A = 0, j = 0, M = 0, N = "";
function P(e, t, n, r, i, a, o, s) {
	return {
		value: e,
		root: t,
		parent: n,
		type: r,
		props: i,
		children: a,
		line: O,
		column: k,
		length: o,
		return: "",
		siblings: s
	};
}
function F(e, t) {
	return h(P("", null, null, "", null, null, 0, e.siblings), e, { length: -e.length }, t);
}
function I(e) {
	for (; e.root;) e = F(e.root, { children: [e] });
	T(e, e.siblings);
}
function ee() {
	return M;
}
function L() {
	return M = j > 0 ? x(N, --j) : 0, k--, M === 10 && (k = 1, O--), M;
}
function R() {
	return M = j < A ? x(N, j++) : 0, k++, M === 10 && (k = 1, O++), M;
}
function z() {
	return x(N, j);
}
function B() {
	return j;
}
function V(e, t) {
	return S(N, e, t);
}
function H(e) {
	switch (e) {
		case 0:
		case 9:
		case 10:
		case 13:
		case 32: return 5;
		case 33:
		case 43:
		case 44:
		case 47:
		case 62:
		case 64:
		case 126:
		case 59:
		case 123:
		case 125: return 4;
		case 58: return 3;
		case 34:
		case 39:
		case 40:
		case 91: return 2;
		case 41:
		case 93: return 1;
	}
	return 0;
}
function U(e) {
	return O = k = 1, A = C(N = e), j = 0, [];
}
function W(e) {
	return N = "", e;
}
function G(e) {
	return _(V(j - 1, J(e === 91 ? e + 2 : e === 40 ? e + 1 : e)));
}
function K(e) {
	for (; (M = z()) && M < 33;) R();
	return H(e) > 2 || H(M) > 3 ? "" : " ";
}
function q(e, t) {
	for (; --t && R() && !(M < 48 || M > 102 || M > 57 && M < 65 || M > 70 && M < 97););
	return V(e, B() + (t < 6 && z() == 32 && R() == 32));
}
function J(e) {
	for (; R();) switch (M) {
		case e: return j;
		case 34:
		case 39:
			e !== 34 && e !== 39 && J(M);
			break;
		case 40:
			e === 41 && J(e);
			break;
		case 92:
			R();
			break;
	}
	return j;
}
function te(e, t) {
	for (; R() && e + M !== 57 && !(e + M === 84 && z() === 47););
	return "/*" + V(t, j - 1) + "*" + m(e === 47 ? e : R());
}
function ne(e) {
	for (; !H(z());) R();
	return V(e, j);
}
//#endregion
//#region ../../node_modules/.pnpm/stylis@4.4.0/node_modules/stylis/src/Parser.js
function re(e) {
	return W(Y("", null, null, null, [""], e = U(e), 0, [0], e));
}
function Y(e, t, n, r, i, a, o, s, c) {
	for (var l = 0, u = 0, d = o, f = 0, p = 0, h = 0, g = 1, _ = 1, v = 1, b = 0, w = 0, E = "", D = i, O = a, k = r, A = E; _;) switch (h = w, w = R()) {
		case 40:
			h != 108 && x(A, d - 1) == 58 ? (b++, A += "(") : A += G(w);
			break;
		case 41:
			b--, A += ")";
			break;
		case 34:
		case 39:
		case 91:
			A += G(w);
			break;
		case 9:
		case 10:
		case 13:
		case 32:
			if (b > 0) {
				A += m(w);
				break;
			}
			A += K(h);
			break;
		case 92:
			A += q(B() - 1, 7);
			continue;
		case 47:
			switch (z()) {
				case 42:
				case 47:
					T(ie(te(R(), B()), t, n, c), c), (H(h || 1) == 5 || H(z() || 1) == 5) && C(A) && S(A, -1, void 0) !== " " && (A += " ");
					break;
				default: A += "/";
			}
			break;
		case 123 * g: s[l++] = C(A) * v;
		case 125 * g:
		case 59:
		case 0:
			if (b > 0 && w) {
				A += m(w);
				break;
			}
			switch (w) {
				case 0:
				case 125: _ = 0;
				case 59 + u:
					v == -1 && (A = y(A, /\f/g, "")), p > 0 && (C(A) - d || g === 0) && T(p > 32 ? Z(A + ";", r, n, d - 1, c) : Z(y(A, " ", "") + ";", r, n, d - 2, c), c);
					break;
				case 59: A += ";";
				default: if (T(k = X(A, t, n, l, u, i, s, E, D = [], O = [], d, a), a), w === 123) if (u === 0) Y(A, t, k, k, D, a, d, s, O);
				else {
					switch (f) {
						case 99: if (x(A, 3) === 110) break;
						case 108: if (x(A, 2) === 97) break;
						default: u = 0;
						case 100:
						case 109:
						case 115:
					}
					u ? Y(e, k, k, r && T(X(e, k, k, 0, 0, i, s, E, i, D = [], d, O), O), i, O, d, s, r ? D : O) : Y(A, k, k, k, [""], O, 0, s, O);
				}
			}
			l = u = p = 0, g = v = 1, E = A = "", d = o;
			break;
		case 58: d = 1 + C(A), p = h;
		default:
			if (g < 1) {
				if (w == 123) --g;
				else if (w == 125 && g++ == 0 && L() == 125) continue;
			}
			switch (A += m(w), w * g) {
				case 38:
					v = u > 0 ? 1 : (A += "\f", -1);
					break;
				case 44:
					if (b > 0) break;
					s[l++] = (C(A) - 1) * v, v = 1;
					break;
				case 64:
					z() === 45 && (A += G(R())), f = z(), u = d = C(E = A += ne(B())), w++;
					break;
				case 45: h === 45 && C(A) == 2 && (g = 0);
			}
	}
	return a;
}
function X(e, t, n, r, a, o, s, c, l, u, d, f) {
	for (var m = a - 1, h = a === 0 ? o : [""], g = w(h), v = 0, b = 0, x = 0; v < r; ++v) for (var C = 0, T = S(e, m + 1, m = p(b = s[v])), E = e; C < g; ++C) (E = _(b > 0 ? h[C] + " " + T : y(T, /&\f/g, h[C]))) && (l[x++] = E);
	return P(e, t, n, a === 0 ? i : c, l, u, d, f);
}
function ie(e, t, n, i) {
	return P(e, t, n, r, m(ee()), S(e, 2, -2), 0, i);
}
function Z(e, t, n, r, i) {
	return P(e, t, n, a, S(e, 0, r), S(e, r + 1, -1), r, i);
}
//#endregion
//#region ../../node_modules/.pnpm/stylis@4.4.0/node_modules/stylis/src/Prefixer.js
function Q(r, i, a) {
	switch (g(r, i)) {
		case 5103: return n + "print-" + r + r;
		case 5737:
		case 4201:
		case 3177:
		case 3433:
		case 1641:
		case 4457:
		case 2921:
		case 5572:
		case 6356:
		case 5844:
		case 3191:
		case 6645:
		case 3005:
		case 4215:
		case 6389:
		case 5109:
		case 5365:
		case 5621:
		case 3829:
		case 6391:
		case 5879:
		case 5623:
		case 6135:
		case 4599: return n + r + r;
		case 4855: return n + r.replace("add", "source-over").replace("substract", "source-out").replace("intersect", "source-in").replace("exclude", "xor") + r;
		case 4789: return t + r + r;
		case 5349:
		case 4246:
		case 4810:
		case 6968:
		case 2756: return n + r + t + r + e + r + r;
		case 5936: switch (x(r, i + 11)) {
			case 114: return n + r + e + y(r, /[svh]\w+-[tblr]{2}/, "tb") + r;
			case 108: return n + r + e + y(r, /[svh]\w+-[tblr]{2}/, "tb-rl") + r;
			case 45: return n + r + e + y(r, /[svh]\w+-[tblr]{2}/, "lr") + r;
		}
		case 6828:
		case 4268:
		case 2903: return n + r + e + r + r;
		case 6165: return n + r + e + "flex-" + r + r;
		case 5187: return n + r + y(r, /(\w+).+(:[^]+)/, n + "box-$1$2" + e + "flex-$1$2") + r;
		case 5443: return n + r + e + "flex-item-" + y(r, /flex-|-self/g, "") + (v(r, /flex-|baseline/) ? "" : e + "grid-row-" + y(r, /flex-|-self/g, "")) + r;
		case 4675: return n + r + e + "flex-line-pack" + y(r, /align-content|flex-|-self/g, "") + r;
		case 5548: return n + r + e + y(r, "shrink", "negative") + r;
		case 5292: return n + r + e + y(r, "basis", "preferred-size") + r;
		case 6060: return n + "box-" + y(r, "-grow", "") + n + r + e + y(r, "grow", "positive") + r;
		case 4554: return n + y(r, /([^-])(transform)/g, "$1" + n + "$2") + r;
		case 6187: return y(y(y(r, /(zoom-|grab)/, n + "$1"), /(image-set)/, n + "$1"), r, "") + r;
		case 5495:
		case 3959: return y(r, /(image-set\([^]*)/, n + "$1$`$1");
		case 4968: return y(y(r, /(.+:)(flex-)?(.*)/, n + "box-pack:$3" + e + "flex-pack:$3"), /space-between/, "justify") + n + r + r;
		case 4200:
			if (!v(r, /flex-|baseline/)) return e + "grid-column-align" + S(r, i) + r;
			break;
		case 2592:
		case 3360: return e + y(r, "template-", "") + r;
		case 4384:
		case 3616: return a && a.some(function(e, t) {
			return i = t, v(e.props, /grid-\w+-end/);
		}) ? ~b(r + (a = a[i].value), "span") ? r : e + y(r, "-start", "") + r + e + "grid-row-span:" + (~b(a, "span") ? v(a, /\d+/) : v(a, /\d+/) - +v(r, /\d+/)) + ";" : e + y(r, "-start", "") + r;
		case 4896:
		case 4128: return a && a.some(function(e) {
			return v(e.props, /grid-\w+-start/);
		}) ? r : e + y(y(r, "-end", "-span"), "span ", "") + r;
		case 4095:
		case 3583:
		case 4068:
		case 2532: return y(r, /(.+)-inline(.+)/, n + "$1$2") + r;
		case 8116:
		case 7059:
		case 5753:
		case 5535:
		case 5445:
		case 5701:
		case 4933:
		case 4677:
		case 5533:
		case 5789:
		case 5021:
		case 4765:
			if (C(r) - 1 - i > 6) switch (x(r, i + 1)) {
				case 109: if (x(r, i + 4) !== 45) break;
				case 102: return y(r, /(.+:)(.+)-([^]+)/, "$1" + n + "$2-$3$1" + t + (x(r, i + 3) == 108 ? "$3" : "$2-$3")) + r;
				case 115: return ~b(r, "stretch") ? Q(y(r, "stretch", "fill-available"), i, a) + r : r;
			}
			break;
		case 5152:
		case 5920: return y(r, /(.+?):(\d+)(\s*\/\s*(span)?\s*(\d+))?(.*)/, function(t, n, i, a, o, s, c) {
			return e + n + ":" + i + c + (a ? e + n + "-span:" + (o ? s : s - +i) + c : "") + r;
		});
		case 4949:
			if (x(r, i + 6) === 121) return y(r, ":", ":" + n) + r;
			break;
		case 6444:
			switch (x(r, x(r, 14) === 45 ? 18 : 11)) {
				case 120: return y(r, /(.+:)([^;\s!]+)(;|(\s+)?!.+)?/, "$1" + n + (x(r, 14) === 45 ? "inline-" : "") + "box$3$1" + n + "$2$3$1" + e + "$2box$3") + r;
				case 100: return y(r, ":", ":" + e) + r;
			}
			break;
		case 5719:
		case 2647:
		case 2135:
		case 3927:
		case 2391: return y(r, "scroll-", "scroll-snap-") + r;
	}
	return r;
}
//#endregion
//#region ../../node_modules/.pnpm/stylis@4.4.0/node_modules/stylis/src/Serializer.js
function $(e, t) {
	for (var n = "", r = 0; r < e.length; r++) n += t(e[r], r, e, t) || "";
	return n;
}
function ae(e, t, n, o) {
	switch (e.type) {
		case d: if (e.children.length) break;
		case s:
		case l:
		case a: return e.return = e.return || e.value;
		case r: return "";
		case u: return e.return = e.value + "{" + $(e.children, o) + "}";
		case i: if (!C(e.value = e.props.join(","))) return "";
	}
	return C(n = $(e.children, o)) ? e.return = e.value + "{" + n + "}" : "";
}
//#endregion
//#region ../../node_modules/.pnpm/stylis@4.4.0/node_modules/stylis/src/Middleware.js
function oe(e) {
	var t = w(e);
	return function(n, r, i, a) {
		for (var o = "", s = 0; s < t; s++) o += e[s](n, r, i, a) || "";
		return o;
	};
}
function se(r, o, s, c) {
	if (r.length > -1 && !r.return) switch (r.type) {
		case a:
			r.return = Q(r.value, r.length, s);
			return;
		case u: return $([F(r, { value: y(r.value, "@", "@" + n) })], c);
		case i: if (r.length) return E(s = r.props, function(i) {
			switch (v(i, c = /(::plac\w+|:read-\w+)/)) {
				case ":read-only":
				case ":read-write":
					I(F(r, { props: [y(i, /:(read-\w+)/, ":" + t + "$1")] })), I(F(r, { props: [i] })), h(r, { props: D(s, c) });
					break;
				case "::placeholder":
					I(F(r, { props: [y(i, /:(plac\w+)/, ":" + n + "input-$1")] })), I(F(r, { props: [y(i, /:(plac\w+)/, ":" + t + "$1")] })), I(F(r, { props: [y(i, /:(plac\w+)/, e + "input-$1")] })), I(F(r, { props: [i] })), h(r, { props: D(s, c) });
					break;
			}
			return "";
		});
	}
}
//#endregion
export { re as a, d as c, c as d, ae as i, o as l, se as n, r as o, $ as r, u as s, oe as t, f as u };
