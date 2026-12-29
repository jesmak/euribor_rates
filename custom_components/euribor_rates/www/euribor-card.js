/*! euribor-card 2.4.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t3, e7, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t3, this.t = e7;
  }
  get styleSheet() {
    let t3 = this.o;
    const s4 = this.t;
    if (e && void 0 === t3) {
      const e7 = void 0 !== s4 && 1 === s4.length;
      e7 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e7 && o.set(s4, t3));
    }
    return t3;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
var i = (t3, ...e7) => {
  const o6 = 1 === t3.length ? t3[0] : e7.reduce((e8, s4, o7) => e8 + ((t4) => {
    if (true === t4._$cssResult$) return t4.cssText;
    if ("number" == typeof t4) return t4;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t3[o7 + 1], t3[0]);
  return new n(o6, t3, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
  else for (const e7 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e7.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
  let e7 = "";
  for (const s4 of t4.cssRules) e7 += s4.cssText;
  return r(e7);
})(t3) : t3;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t3, s4) => t3;
var u = { toAttribute(t3, s4) {
  switch (s4) {
    case Boolean:
      t3 = t3 ? l : null;
      break;
    case Object:
    case Array:
      t3 = null == t3 ? t3 : JSON.stringify(t3);
  }
  return t3;
}, fromAttribute(t3, s4) {
  let i7 = t3;
  switch (s4) {
    case Boolean:
      i7 = null !== t3;
      break;
    case Number:
      i7 = null === t3 ? null : Number(t3);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t3);
      } catch (t4) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t3, s4) => !i2(t3, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t3) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t3);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t3, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t3, i7, s4);
      void 0 !== h3 && e2(this.prototype, t3, h3);
    }
  }
  static getPropertyDescriptor(t3, s4, i7) {
    const { get: e7, set: r6 } = h(this.prototype, t3) ?? { get() {
      return this[s4];
    }, set(t4) {
      this[s4] = t4;
    } };
    return { get: e7, set(s5) {
      const h3 = e7?.call(this);
      r6?.call(this, s5), this.requestUpdate(t3, h3, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t3) {
    return this.elementProperties.get(t3) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t3 = n2(this);
    t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
      for (const i7 of s4) this.createProperty(i7, t4[i7]);
    }
    const t3 = this[Symbol.metadata];
    if (null !== t3) {
      const s4 = litPropertyMetadata.get(t3);
      if (void 0 !== s4) for (const [t4, i7] of s4) this.elementProperties.set(t4, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t4, s4] of this.elementProperties) {
      const i7 = this._$Eu(t4, s4);
      void 0 !== i7 && this._$Eh.set(i7, t4);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i7 = [];
    if (Array.isArray(s4)) {
      const e7 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e7) i7.unshift(c(s5));
    } else void 0 !== s4 && i7.push(c(s4));
    return i7;
  }
  static _$Eu(t3, s4) {
    const i7 = s4.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
  }
  addController(t3) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
  }
  removeController(t3) {
    this._$EO?.delete(t3);
  }
  _$E_() {
    const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i7 of s4.keys()) this.hasOwnProperty(i7) && (t3.set(i7, this[i7]), delete this[i7]);
    t3.size > 0 && (this._$Ep = t3);
  }
  createRenderRoot() {
    const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t3, this.constructor.elementStyles), t3;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
  }
  enableUpdating(t3) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t3) => t3.hostDisconnected?.());
  }
  attributeChangedCallback(t3, s4, i7) {
    this._$AK(t3, i7);
  }
  _$ET(t3, s4) {
    const i7 = this.constructor.elementProperties.get(t3), e7 = this.constructor._$Eu(t3, i7);
    if (void 0 !== e7 && true === i7.reflect) {
      const h3 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s4, i7.type);
      this._$Em = t3, null == h3 ? this.removeAttribute(e7) : this.setAttribute(e7, h3), this._$Em = null;
    }
  }
  _$AK(t3, s4) {
    const i7 = this.constructor, e7 = i7._$Eh.get(t3);
    if (void 0 !== e7 && this._$Em !== e7) {
      const t4 = i7.getPropertyOptions(e7), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
      this._$Em = e7;
      const r6 = h3.fromAttribute(s4, t4.type);
      this[e7] = r6 ?? this._$Ej?.get(e7) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t3, s4, i7, e7 = false, h3) {
    if (void 0 !== t3) {
      const r6 = this.constructor;
      if (false === e7 && (h3 = this[t3]), i7 ?? (i7 = r6.getPropertyOptions(t3)), !((i7.hasChanged ?? f)(h3, s4) || i7.useDefault && i7.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r6._$Eu(t3, i7)))) return;
      this.C(t3, s4, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t3, s4, { useDefault: i7, reflect: e7, wrapped: h3 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t3) && (this._$Ej.set(t3, r6 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r6) || (this._$AL.has(t3) || (this.hasUpdated || i7 || (s4 = void 0), this._$AL.set(t3, s4)), true === e7 && this._$Em !== t3 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t3));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t4) {
      Promise.reject(t4);
    }
    const t3 = this.scheduleUpdate();
    return null != t3 && await t3, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t5, s5] of this._$Ep) this[t5] = s5;
        this._$Ep = void 0;
      }
      const t4 = this.constructor.elementProperties;
      if (t4.size > 0) for (const [s5, i7] of t4) {
        const { wrapped: t5 } = i7, e7 = this[s5];
        true !== t5 || this._$AL.has(s5) || void 0 === e7 || this.C(s5, void 0, i7, e7);
      }
    }
    let t3 = false;
    const s4 = this._$AL;
    try {
      t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t3 = false, this._$EM(), s5;
    }
    t3 && this._$AE(s4);
  }
  willUpdate(t3) {
  }
  _$AE(t3) {
    this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t3) {
    return true;
  }
  update(t3) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t4) => this._$ET(t4, this[t4]))), this._$EM();
  }
  updated(t3) {
  }
  firstUpdated(t3) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t3) => t3;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
var u2 = Array.isArray;
var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t3) => (i7, ...s4) => ({ _$litType$: t3, strings: i7, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t3, i7) {
  if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t3, i7) => {
  const s4 = t3.length - 1, e7 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c4 = v;
  for (let i8 = 0; i8 < s4; i8++) {
    const s5 = t3[i8];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t3[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e7.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e7];
};
var S2 = class _S {
  constructor({ strings: t3, _$litType$: i7 }, e7) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i7);
    if (this.el = _S.createElement(f3, e7), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t4 = this.el.content.firstChild;
      t4.replaceWith(...t4.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t4 of r6.getAttributeNames()) if (t4.endsWith(h2)) {
          const i8 = v2[a3++], s4 = r6.getAttribute(t4).split(o3), e8 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e8[2], strings: s4, ctor: "." === e8[1] ? I : "?" === e8[1] ? L : "@" === e8[1] ? z : H }), r6.removeAttribute(t4);
        } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t4));
        if (y2.test(r6.tagName)) {
          const t4 = r6.textContent.split(o3), i8 = t4.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i8; s4++) r6.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t4[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t4 = -1;
        for (; -1 !== (t4 = r6.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t3, i7) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t3, s4;
  }
};
function M(t3, i7, s4 = t3, e7) {
  if (i7 === E) return i7;
  let h3 = void 0 !== e7 ? s4._$Co?.[e7] : s4._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t3), h3._$AT(t3, s4, e7)), void 0 !== e7 ? (s4._$Co ?? (s4._$Co = []))[e7] = h3 : s4._$Cl = h3), void 0 !== h3 && (i7 = M(t3, h3._$AS(t3, i7.values), h3, e7)), i7;
}
var R = class {
  constructor(t3, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t3) {
    const { el: { content: i7 }, parts: s4 } = this._$AD, e7 = (t3?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e7;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h3, h3.nextSibling, this, t3) : 1 === r6.type ? i8 = new r6.ctor(h3, r6.name, r6.strings, this, t3) : 6 === r6.type && (i8 = new Z(h3, this, t3)), this._$AV.push(i8), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e7;
  }
  p(t3) {
    let i7 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i7), i7 += s4.strings.length - 2) : s4._$AI(t3[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t3, i7, s4, e7) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i7, this._$AM = s4, this.options = e7, this._$Cv = e7?.isConnected ?? true;
  }
  get parentNode() {
    let t3 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t3?.nodeType && (t3 = i7.parentNode), t3;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t3, i7 = this) {
    t3 = M(this, t3, i7), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
  }
  O(t3) {
    return this._$AA.parentNode.insertBefore(t3, this._$AB);
  }
  T(t3) {
    this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
  }
  _(t3) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
  }
  $(t3) {
    const { values: i7, _$litType$: s4 } = t3, e7 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e7) this._$AH.p(i7);
    else {
      const t4 = new R(e7, this), s5 = t4.u(this.options);
      t4.p(i7), this.T(s5), this._$AH = t4;
    }
  }
  _$AC(t3) {
    let i7 = C.get(t3.strings);
    return void 0 === i7 && C.set(t3.strings, i7 = new S2(t3)), i7;
  }
  k(t3) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s4, e7 = 0;
    for (const h3 of t3) e7 === i7.length ? i7.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i7[e7], s4._$AI(h3), e7++;
    e7 < i7.length && (this._$AR(s4 && s4._$AB.nextSibling, e7), i7.length = e7);
  }
  _$AR(t3 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
      const s5 = i3(t3).nextSibling;
      i3(t3).remove(), t3 = s5;
    }
  }
  setConnected(t3) {
    void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t3, i7, s4, e7, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i7, this._$AM = e7, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t3, i7 = this, s4, e7) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t3 = M(this, t3, i7, 0), o6 = !a2(t3) || t3 !== this._$AH && t3 !== E, o6 && (this._$AH = t3);
    else {
      const e8 = t3;
      let n5, r6;
      for (t3 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e8[s4 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t3 = A : t3 !== A && (t3 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e7 && this.j(t3);
  }
  j(t3) {
    t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t3) {
    this.element[this.name] = t3 === A ? void 0 : t3;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t3) {
    this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
  }
};
var z = class extends H {
  constructor(t3, i7, s4, e7, h3) {
    super(t3, i7, s4, e7, h3), this.type = 5;
  }
  _$AI(t3, i7 = this) {
    if ((t3 = M(this, t3, i7, 0) ?? A) === E) return;
    const s4 = this._$AH, e7 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e7);
    e7 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
  }
  handleEvent(t3) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
  }
};
var Z = class {
  constructor(t3, i7, s4) {
    this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3) {
    M(this, t3);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t3, i7, s4) => {
  const e7 = s4?.renderBefore ?? i7;
  let h3 = e7._$litPart$;
  if (void 0 === h3) {
    const t4 = s4?.renderBefore ?? null;
    e7._$litPart$ = h3 = new k(i7.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
  }
  return h3._$AI(t3), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t3 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t3.firstChild), t3;
  }
  update(t3) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t3 = o5, e7, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i7, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t3 = Object.create(t3)).wrapped = true), s4.set(r6.name, t3), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e7.get.call(this);
      e7.set.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    }, init(e8) {
      return void 0 !== e8 && this.C(o6, void 0, t3, e8), e8;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e7.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t3) {
  return (e7, o6) => "object" == typeof o6 ? r4(t3, e7, o6) : ((t4, e8, o7) => {
    const r6 = e8.hasOwnProperty(o7);
    return e8.constructor.createProperty(o7, t4), r6 ? Object.getOwnPropertyDescriptor(e8, o7) : void 0;
  })(t3, e7, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var e5 = (t3) => (...e7) => ({ _$litDirective$: t3, values: e7 });
var i5 = class {
  constructor(t3) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t3, e7, i7) {
    this._$Ct = t3, this._$AM = e7, this._$Ci = i7;
  }
  _$AS(t3, e7) {
    return this.update(t3, e7);
  }
  update(t3, e7) {
    return this.render(...e7);
  }
};

// node_modules/lit-html/directives/guard.js
var e6 = {};
var i6 = e5(class extends i5 {
  constructor() {
    super(...arguments), this.ot = e6;
  }
  render(r6, t3) {
    return t3();
  }
  update(t3, [s4, e7]) {
    if (Array.isArray(s4)) {
      if (Array.isArray(this.ot) && this.ot.length === s4.length && s4.every((r6, t4) => r6 === this.ot[t4])) return E;
    } else if (this.ot === s4) return E;
    return this.ot = Array.isArray(s4) ? Array.from(s4) : s4, this.render(s4, e7);
  }
});

// src/series.ts
function points(rows, timeZone) {
  const format = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const result = [];
  for (const row of rows ?? []) {
    if (typeof row.mean !== "number") {
      continue;
    }
    result.push({ day: format.format(new Date(row.start)), value: row.mean });
  }
  return result.sort((a3, b3) => a3.day.localeCompare(b3.day));
}
function moment(day2) {
  return Date.parse(`${day2}T12:00:00Z`);
}
function dayOf(time) {
  return new Date(time).toISOString().slice(0, 10);
}
var DAY = 864e5;
function addMonths(day2, months) {
  const [year, month, date] = day2.split("-").map(Number);
  const total = year * 12 + (month - 1) + months;
  const newYear = Math.floor(total / 12);
  const newMonth = total - newYear * 12;
  const last = new Date(Date.UTC(newYear, newMonth + 1, 0)).getUTCDate();
  return `${String(newYear).padStart(4, "0")}-${String(newMonth + 1).padStart(2, "0")}-${String(Math.min(date, last)).padStart(2, "0")}`;
}
function valueOn(series, day2) {
  let found;
  for (const point of series) {
    if (point.day > day2) {
      break;
    }
    found = point;
  }
  return found;
}
var RANGES = [
  { key: "1m", months: 1 },
  { key: "1y", months: 12 },
  { key: "2y", months: 24 },
  { key: "3y", months: 36 },
  { key: "5y", months: 60 },
  { key: "all", months: 0 }
];
var SLACK_DAYS = 7;
function availableRanges(series, today) {
  const first = series[0]?.day;
  if (!first) {
    return [];
  }
  return RANGES.filter(({ key, months }) => key === "all" || dayOf(moment(addMonths(today, -months)) + SLACK_DAYS * DAY) >= first).map(
    ({ key }) => key
  );
}
function rangeStart(range, series, today) {
  const months = RANGES.find(({ key }) => key === range)?.months ?? 0;
  return months ? addMonths(today, -months) : series[0]?.day ?? today;
}
function maturityBefore(maturity, day2) {
  const [, count, unit] = /^(\d+) (week|month)s?$/.exec(maturity) ?? [];
  if (!count) {
    return void 0;
  }
  return unit === "week" ? dayOf(moment(day2) - Number(count) * 7 * DAY) : addMonths(day2, -Number(count));
}
function changeSince(series, day2) {
  const newest = series.at(-1);
  const then = day2 && valueOn(series, day2);
  return newest && then ? newest.value - then.value : void 0;
}
function changeOver(series, start) {
  return changeSince(series, start) ?? changeSince(series, series[0]?.day);
}
function nearest(series, day2) {
  const index = series.findIndex((point) => point.day >= day2);
  const after = series[index];
  const before = index < 0 ? series.at(-1) : series[index - 1];
  if (!before || !after) {
    return before ?? after;
  }
  return moment(day2) - moment(before.day) < moment(after.day) - moment(day2) ? before : after;
}
function periodsFrom(result) {
  const periods = result?.periods;
  if (!Array.isArray(periods)) {
    return [];
  }
  const day2 = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  return periods.flatMap(
    (period) => day2(period.reset) && day2(period.until) && day2(period.rate_date) && typeof period.rate === "number" ? [
      {
        reset: period.reset,
        until: period.until,
        locked: { day: period.rate_date, value: period.rate },
        rate: typeof period.loan_rate === "number" ? period.loan_rate : void 0
      }
    ] : []
  );
}
function steps(series) {
  const result = [];
  for (let index = 1; index < series.length; index++) {
    if (series[index].value !== series[index - 1].value) {
      result.push({ day: series[index].day, from: series[index - 1].value, to: series[index].value });
    }
  }
  return result;
}

// src/chart.ts
var TOP = 8;
var TOP_LEGEND = 26;
var BOTTOM = 8;
var LINE_GAP = 45;
var DATE_GAP = 64;
var DATE_SIDE = 22;
var SCALE_TOP = 20;
var NUMBER_HEIGHT = 18;
var SCALE_STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5];
var ECB_LABEL = 40;
function scale(input) {
  const start = moment(input.start);
  const end = moment(input.today);
  const values = input.rates.map((point) => point.value);
  if (input.ecbMode === "steps") {
    values.push(...input.ecb.map((point) => point.value));
  }
  if (input.loanMarks !== "none") {
    values.push(...input.loans.flatMap((loan) => loan.periods.map((period) => period.locked.value)));
  }
  let low = Math.min(...values);
  let high = Math.max(...values);
  if (high - low < 0.05) {
    const middle = (low + high) / 2;
    low = middle - 0.025;
    high = middle + 0.025;
  }
  const top = input.legend ? TOP_LEGEND : TOP;
  const inner = Math.max(1, input.height - top - BOTTOM);
  const most = Math.max(1, input.height / LINE_GAP);
  return {
    start,
    end,
    low,
    high,
    step: SCALE_STEPS.find((step) => (high - low) / step <= most) ?? 10,
    x: (time) => (time - start) / (end - start) * input.width,
    y: (value) => top + (high - value) / (high - low) * inner,
    dayAt: (x2) => dayOf(start + Math.min(Math.max(x2 / input.width, 0), 1) * (end - start))
  };
}
function scaleLines(s4, height) {
  const first = Math.ceil(s4.low / s4.step - 1e-9) + 0;
  const result = [];
  for (let index = first; s4.y(index * s4.step) >= SCALE_TOP; index++) {
    if (s4.y(index * s4.step) < height - 2) {
      result.push(index * s4.step);
    }
  }
  return result;
}
function plot(input, s4, texts) {
  const { width, height } = input;
  const lines = scaleLines(s4, height);
  const numbered = lines.filter((value) => s4.y(value) + NUMBER_HEIGHT <= height);
  const digits = s4.step < 0.1 || s4.step === 0.25 ? 2 : s4.step < 1 ? 1 : 0;
  const line = input.rates.map((point, index) => `${index ? "L" : "M"}${s4.x(moment(point.day)).toFixed(1)},${s4.y(point.value).toFixed(1)}`).join("");
  return b2`<svg width=${width} height=${height} aria-hidden="true">
            ${lines.map((value) => w`<line class="grid" x1="0" x2=${width} y1=${s4.y(value)} y2=${s4.y(value)}></line>`)}
            ${ecb(input, s4, texts)} ${input.loanMarks === "lines" ? lockLines(input, s4) : A}
            ${w`<path class="rate" d=${line}></path>`} ${input.loanMarks === "markers" ? lockMarkers(input, s4) : A}
        </svg>
        ${numbered.map(
    (value, index) => b2`<span class="look-plate number" style="top: ${(s4.y(value) + 2).toFixed(1)}px"
                    >${texts.number(value, digits)}${index === numbered.length - 1 ? texts.percent : ""}</span
                >`
  )}`;
}
function pointer(input, s4, point) {
  const x2 = s4.x(moment(point.day));
  return b2`<svg width=${input.width} height=${input.height} aria-hidden="true">
        ${w`<line class="hover" x1=${x2} x2=${x2} y1="0" y2=${input.height}></line>
            <circle class="hover-dot" cx=${x2} cy=${s4.y(point.value)} r="3.5"></circle>`}
    </svg>`;
}
function axis(s4, width, texts) {
  return axisDays(s4, width).map(
    ({ day: day2, kind }) => b2`<span style="left: ${s4.x(moment(day2)).toFixed(1)}px"
                >${kind === "day" ? texts.day(day2) : kind === "year" ? day2.slice(0, 4) : texts.month(day2)}</span
            >`
  );
}
function axisDays(s4, width) {
  const span = (s4.end - s4.start) / DAY;
  const fits = (time) => s4.x(time) >= DATE_SIDE && s4.x(time) <= width - DATE_SIDE;
  const result = [];
  if (span <= 45) {
    const days = 7 * Math.max(1, Math.ceil(span / 7 * (DATE_GAP / width)));
    for (let time = s4.end; time >= s4.start; time -= days * DAY) {
      if (fits(time)) {
        result.unshift({ day: dayOf(time), kind: "day" });
      }
    }
    return result;
  }
  const months = [1, 2, 3, 6, 12, 24, 60].find((step) => span / 30.4 / step <= width / DATE_GAP) ?? 120;
  const first = new Date(s4.start);
  const cursor = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1, 12));
  for (; cursor.getTime() < s4.end; cursor.setUTCMonth(cursor.getUTCMonth() + 1)) {
    const index = cursor.getUTCFullYear() * 12 + cursor.getUTCMonth();
    if (index % months === 0 && fits(cursor.getTime())) {
      result.push({ day: dayOf(cursor.getTime()), kind: months >= 12 ? "year" : "month" });
    }
  }
  return result;
}
function labelSides(places, width) {
  let taken = 0;
  return places.map((x2, index) => {
    const side = (places[index + 1] ?? width) - x2 >= ECB_LABEL ? "after" : x2 - taken >= ECB_LABEL ? "before" : void 0;
    taken = side === "after" ? x2 + ECB_LABEL : x2;
    return side;
  });
}
function ecb(input, s4, texts) {
  if (input.ecbMode === "none" || !input.ecb.length) {
    return A;
  }
  const changes = steps(input.ecb).filter((change) => moment(change.day) >= s4.start);
  if (input.ecbMode === "markers") {
    const places = changes.map((change) => s4.x(moment(change.day)));
    const sides = labelSides(places, input.width);
    const bottom = input.height;
    return w`${changes.map((change, index) => {
      const x2 = places[index];
      const before = sides[index] === "before";
      return w`<line class="ecb-mark" x1=${x2} x2=${x2} y1="0" y2=${bottom}></line>
                <path class="ecb" d="M${x2 - 4},${bottom}h8l-4,-7z"></path>
                ${sides[index] ? w`<text class="ecb-label" x=${before ? x2 - 6 : x2 + 6} y=${bottom - 3} text-anchor=${before ? "end" : "start"}>${texts.number(change.to - change.from, 2, true)}</text>` : A}`;
    })}`;
  }
  const from = input.ecb.filter((point) => moment(point.day) <= s4.start).at(-1) ?? input.ecb[0];
  let path = `M${s4.x(Math.max(s4.start, moment(from.day))).toFixed(1)},${s4.y(from.value).toFixed(1)}`;
  for (const change of changes) {
    path += `H${s4.x(moment(change.day)).toFixed(1)}V${s4.y(change.to).toFixed(1)}`;
  }
  return w`<path class="ecb-step" d="${path}H${input.width}"></path>`;
}
function lockLines(input, s4) {
  return w`${input.loans.map(
    (loan) => loan.periods.map((period) => {
      const from = Math.max(moment(period.reset), s4.start);
      const until = Math.min(moment(period.until), s4.end);
      const y3 = s4.y(period.locked.value);
      return until > from ? w`<line class="lock" style="stroke: ${loan.color}" x1=${s4.x(from)} x2=${s4.x(until)} y1=${y3} y2=${y3}></line>` : A;
    })
  )}`;
}
function lockMarkers(input, s4) {
  return w`${input.loans.map(
    (loan) => loan.periods.filter((period) => moment(period.locked.day) >= s4.start).map(
      (period) => w`<circle class="marker" style="stroke: ${loan.color}" cx=${s4.x(moment(period.locked.day))} cy=${s4.y(period.locked.value)} r="4"></circle>`
    )
  )}`;
}

// src/const.ts
var CARD_VERSION = "2.4.1";
var LOAN_COLORS = [
  "var(--euribor-card-loan-1, var(--orange-color, #ff9800))",
  "var(--euribor-card-loan-2, var(--teal-color, #009688))",
  "var(--euribor-card-loan-3, var(--pink-color, #e91e63))",
  "var(--euribor-card-loan-4, var(--purple-color, #926bc7))",
  "var(--euribor-card-loan-5, var(--lime-color, #cddc39))"
];
var loanColor = (index) => LOAN_COLORS[index % LOAN_COLORS.length];
var STALE_HOURS = 150;

// src/data.ts
var PLATFORM = "euribor_rates";
var ownByRegistry = /* @__PURE__ */ new WeakMap();
function ownEntities(hass) {
  const registry = hass.entities;
  if (!registry) {
    return [];
  }
  let ids = ownByRegistry.get(registry);
  if (!ids) {
    ids = Object.values(registry).filter((entry) => entry?.platform === PLATFORM).map((entry) => entry.entity_id);
    ownByRegistry.set(registry, ids);
  }
  return ids;
}
function ownStates(hass) {
  return ownEntities(hass).map((id) => hass.states[id]).filter((state) => !!state);
}
function rateSensors(hass) {
  return ownStates(hass).filter((state) => "latest_rate" in state.attributes).map((state) => state.entity_id).sort();
}
function isOther(hass, entity) {
  const attributes = hass.states[entity]?.attributes ?? {};
  return platformOf(hass, entity) !== PLATFORM || !!hass.entities?.[entity]?.translation_key || "margin" in attributes || "effective_date" in attributes;
}
function sources(hass, entity, chosen) {
  const rate = hass.states[entity];
  const maturity = rate?.attributes.maturity;
  if (!rate || typeof maturity !== "string" || !("latest_rate" in rate.attributes)) {
    return void 0;
  }
  const siblings = (id) => {
    const device = hass.entities?.[id]?.device_id;
    const found = {};
    for (const own3 of ownEntities(hass)) {
      const entry = hass.entities?.[own3];
      if (entry && device && entry.device_id === device) {
        found[entry.translation_key ?? ""] = entry.entity_id;
      }
    }
    return found;
  };
  const own2 = siblings(entity);
  const ecbRate = ownStates(hass).find((state) => "effective_date" in state.attributes);
  return {
    rate,
    maturity,
    history: own2.history,
    published: own2.published ? hass.states[own2.published] : void 0,
    loans: pick(loans(hass, maturity, siblings), chosen),
    ecbRate,
    ecbHistory: ecbRate ? siblings(ecbRate.entity_id).history : void 0
  };
}
function loans(hass, maturity, siblings) {
  const result = [];
  for (const state of ownStates(hass)) {
    if (!("margin" in state.attributes) || state.attributes.maturity !== maturity) {
      continue;
    }
    const own2 = siblings(state.entity_id);
    const reference = own2.reference_rate ? hass.states[own2.reference_rate] : void 0;
    const attributes = state.attributes;
    result.push({
      entity: state.entity_id,
      name: hass.formatEntityName?.(state, [{ type: "device" }]) || String(attributes.friendly_name ?? state.entity_id),
      rate: number(state.state),
      margin: Number(attributes.margin),
      maturity,
      reset: day(attributes.reset_date),
      pending: attributes.pending === true,
      locked: number(reference?.state),
      roundingStep: Number(attributes.rounding_step ?? 0),
      rounding: typeof attributes.rounding === "string" ? attributes.rounding : void 0,
      rateToday: number(own2.rate_today ? hass.states[own2.rate_today]?.state : void 0),
      change: number(own2.change ? hass.states[own2.change]?.state : void 0),
      nextReset: day(own2.next_reset ? hass.states[own2.next_reset]?.state : void 0)
    });
  }
  return result.sort((a3, b3) => a3.name.localeCompare(b3.name));
}
function pick(all, chosen) {
  if (!Array.isArray(chosen)) {
    return all;
  }
  return chosen.map((id) => all.find((loan) => loan.entity === id)).filter((loan) => !!loan);
}
function platformOf(hass, entity) {
  return hass.entities?.[entity]?.platform;
}
function number(value) {
  const parsed = value === void 0 ? NaN : Number(value);
  return Number.isFinite(parsed) && value !== "" ? parsed : void 0;
}
function day(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : void 0;
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Euribor",
    description: "A Euribor maturity with its history, the ECB's deposit facility rate and the loans that follow it"
  },
  card: {
    next: "next",
    pending_long: "waiting for the reset day's rate",
    days: "{days} d",
    locked_line: "Euribor {rate} + {margin}",
    no_entity: "Select a Euribor maturity in the card's settings",
    not_found: "Sensor not found",
    wrong_entity: "The selected sensor is not a Euribor maturity",
    unavailable: "The rates are not available right now",
    no_history: "No data",
    history_failed: "The history is not available right now",
    range: "Range",
    ecb_legend: "ECB deposit rate",
    ecb_short: "ECB",
    locked_legend: "locked Euribor",
    stale: "Published {days} days ago",
    pending: "waiting for the rate",
    rate_day: "Rate of {date}",
    change: "change {change}",
    reset: "reset {date}",
    chart: "Chart of the rate",
    close: "Close"
  },
  ranges: {
    "1m": "1 mo",
    "1y": "1 y",
    "2y": "2 y",
    "3y": "3 y",
    "5y": "5 y",
    all: "All"
  },
  periods: {
    "1_week": "1 wk",
    "1_month": "1 mo",
    "3_months": "3 mo",
    "6_months": "6 mo",
    "12_months": "12 mo"
  },
  errors: {
    invalid_configuration: "Invalid configuration",
    invalid_layout: "layout is either full or line",
    invalid_chart_rows: "chart_rows is a whole number from 2 to 8"
  },
  editor: {
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    layout_helper: "The line shows the rate and its change, and a tap on it opens the whole card",
    title: "Title",
    title_helper: "Left empty, the title shown is the maturity's name. If a space is set as its content, the title is hidden.",
    icon: "Icon",
    entity: "Maturity",
    loan_mode: "Loans",
    loan_mode_helper: "Only loans that follow the maturity are available",
    loan_mode_all: "All",
    loan_mode_chosen: "Chosen",
    loan_mode_none: "None",
    loans: "Loans shown",
    loans_helper: "In the order they show on the card",
    loans_on_chart: "Loans on the chart",
    loans_on_chart_helper: "The Euribor each reset locked, as a marker or as a line to the next reset",
    loans_on_chart_lines: "Lock periods as lines",
    loans_on_chart_markers: "Markers",
    loans_on_chart_none: "None",
    ecb: "ECB rate",
    ecb_helper: "Shown once the ECB's rate is added to the integration",
    ecb_steps: "Steps",
    ecb_markers: "Markers on the axis",
    ecb_none: "None",
    show_ranges: "Range buttons",
    range: "Range",
    range_helper: "The range shown by default",
    chart_rows: "Height of the chart, in rows",
    chart_rows_helper: "Rows mean the rows of a sections view"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Euribor",
    description: "Euriborin korkojakso historioineen, EKP:n talletuskorko ja sit\xE4 seuraavat lainat"
  },
  card: {
    next: "seuraava",
    pending_long: "odottaa tarkistusp\xE4iv\xE4n noteerausta",
    days: "{days} pv",
    locked_line: "Euribor {rate} + {margin}",
    no_entity: "Valitse euriborin korkojakso kortin asetuksista",
    not_found: "Anturia ei l\xF6ydy",
    wrong_entity: "Valittu anturi ei ole euriborin korkojakso",
    unavailable: "Korot eiv\xE4t ole juuri nyt saatavilla",
    no_history: "Ei tietoja",
    history_failed: "Historia ei ole juuri nyt saatavilla",
    range: "Aikav\xE4li",
    ecb_legend: "EKP:n talletuskorko",
    ecb_short: "EKP",
    locked_legend: "lukittu euribor",
    stale: "Julkaistu {days} pv sitten",
    pending: "odottaa noteerausta",
    rate_day: "{date} noteeraus",
    change: "muutos {change}",
    reset: "tarkistus {date}",
    chart: "Koron kaavio",
    close: "Sulje"
  },
  ranges: {
    "1m": "1 kk",
    "1y": "1 v",
    "2y": "2 v",
    "3y": "3 v",
    "5y": "5 v",
    all: "Kaikki"
  },
  periods: {
    "1_week": "1 vk",
    "1_month": "1 kk",
    "3_months": "3 kk",
    "6_months": "6 kk",
    "12_months": "12 kk"
  },
  errors: {
    invalid_configuration: "Virheellinen m\xE4\xE4ritys",
    invalid_layout: "layout on joko full tai line",
    invalid_chart_rows: "chart_rows on kokonaisluku v\xE4lilt\xE4 2\u20138"
  },
  editor: {
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    layout_helper: "Rivi n\xE4ytt\xE4\xE4 koron ja sen muutoksen, ja sen napautus avaa koko kortin",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n korkojakson nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan.",
    icon: "Kuvake",
    entity: "Korkojakso",
    loan_mode: "Lainat",
    loan_mode_helper: "Vain korkojaksoa seuraavat lainat ovat k\xE4ytett\xE4viss\xE4",
    loan_mode_all: "Kaikki",
    loan_mode_chosen: "Valitut",
    loan_mode_none: "Ei mit\xE4\xE4n",
    loans: "N\xE4ytett\xE4v\xE4t lainat",
    loans_helper: "Siin\xE4 j\xE4rjestyksess\xE4 kuin ne n\xE4kyv\xE4t kortilla",
    loans_on_chart: "Lainat kaaviossa",
    loans_on_chart_helper: "Euribor, jonka kukin tarkistus lukitsi, merkkin\xE4 tai viivana seuraavaan tarkistukseen",
    loans_on_chart_lines: "Lukitusjaksot viivoina",
    loans_on_chart_markers: "Merkit",
    loans_on_chart_none: "Ei mit\xE4\xE4n",
    ecb: "EKP:n korko",
    ecb_helper: "N\xE4kyy, kun EKP:n korko on lis\xE4tty integraatioon",
    ecb_steps: "Portaina",
    ecb_markers: "Merkit akselilla",
    ecb_none: "Ei mit\xE4\xE4n",
    show_ranges: "Aikav\xE4lin painikkeet",
    range: "Aikav\xE4li",
    range_helper: "Oletuksena n\xE4ytett\xE4v\xE4 aikav\xE4li",
    chart_rows: "Kaavion korkeus rivein\xE4",
    chart_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key, replacements = {}) {
  let text = own(language, key) ?? read(LANGUAGES.en, key) ?? key;
  for (const [name, value] of Object.entries(replacements)) {
    text = text.replace(`{${name}}`, value);
  }
  return text;
}
function own(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return void 0;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/format.ts
function languageOf(hass) {
  return hass?.locale?.language ?? hass?.language ?? browserLanguage();
}
function numberLocale(format, language) {
  switch (format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return void 0;
    default:
      return language;
  }
}
var made = /* @__PURE__ */ new Map();
function once(key, make) {
  const known = made.get(key) ?? make();
  made.set(key, known);
  return known;
}
function formatNumber(hass, value, digits, signed = false) {
  const language = languageOf(hass);
  const format = hass?.locale?.number_format;
  return once(
    `${language}|${format}|${digits}|${signed}`,
    () => new Intl.NumberFormat(numberLocale(format, language), {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: format === "none" ? false : void 0,
      signDisplay: signed ? "exceptZero" : "auto"
    })
  ).format(value);
}
function percentSign(hass) {
  return ["cs", "de", "fi", "fr", "sk", "sv"].includes(languageOf(hass)) ? " %" : "%";
}
function formatDate(hass, day2, kind, options) {
  const language = languageOf(hass);
  return once(`${language}|${kind}`, () => new Intl.DateTimeFormat(language, { ...options, timeZone: "UTC" })).format(
    Date.parse(`${day2}T12:00:00Z`)
  );
}
function formatDay(hass, day2) {
  return formatDate(hass, day2, "day", { day: "numeric", month: "numeric" });
}
function formatFullDay(hass, day2) {
  return formatDate(hass, day2, "full", { day: "numeric", month: "numeric", year: "numeric" });
}
function formatMonth(hass, day2) {
  const month = formatDate(hass, day2, "month", { month: "short" }).replace(".", "");
  return day2.slice(5, 7) === "01" ? `${month} ${day2.slice(2, 4)}` : month;
}
function todayIn(timeZone) {
  return once(
    `today|${timeZone}`,
    () => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
  ).format(Date.now());
}

// src/types.ts
var LAYOUTS = ["full", "line"];
var LOAN_MARKS = ["lines", "markers", "none"];
var ECB_MODES = ["steps", "markers", "none"];
var CHART_ROWS = { least: 2, most: 8, preferred: 3 };

// src/editor.ts
var LOAN_MODES = ["all", "chosen", "none"];
var DEFAULTS = {
  layout: "full",
  loans_on_chart: "lines",
  ecb: "steps",
  show_ranges: true,
  range: "1y",
  chart_rows: CHART_ROWS.preferred
};
var EuriborCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:euribor-card", entity: "" };
    this.loanMode = "all";
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config };
    if (!Array.isArray(config.loans)) {
      this.loanMode = "all";
    } else if (config.loans.length) {
      this.loanMode = "chosen";
    } else if (this.loanMode !== "chosen") {
      this.loanMode = "none";
    }
  }
  render() {
    if (!this.hass) {
      return A;
    }
    return b2`<ha-form
            .hass=${this.hass}
            .data=${{ ...DEFAULTS, ...this.config, loan_mode: this.loanMode }}
            .schema=${this.schema(this.hass)}
            .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => helperOf((key) => this.text(key), entry.name)}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
  }
  schema(hass) {
    const text = (key) => this.text(key);
    const { rates, loans: loans2 } = this.choicesFor(hass);
    return [
      layoutField(LAYOUTS, text),
      { name: "title", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } },
      { name: "entity", required: true, selector: { entity: { include_entities: rates } } },
      dropdown("loan_mode", LOAN_MODES, text),
      ...this.loanMode === "chosen" ? [{ name: "loans", selector: { entity: { multiple: true, include_entities: loans2 } } }] : [],
      ...this.loanMode === "none" ? [] : [dropdown("loans_on_chart", LOAN_MARKS, text)],
      dropdown("ecb", ECB_MODES, text),
      { name: "show_ranges", selector: { boolean: {} } },
      {
        name: "range",
        required: true,
        selector: {
          select: { mode: "dropdown", options: RANGES.map(({ key }) => ({ value: key, label: text(`ranges.${key}`) })) }
        }
      },
      { name: "chart_rows", selector: { number: { min: CHART_ROWS.least, max: CHART_ROWS.most, step: 1, mode: "box" } } }
    ];
  }
  /** The sensors to choose from, looked up again only when the entity registry or the maturity changes, not at every state change. */
  choicesFor(hass) {
    const entity = this.config.entity;
    if (!this.choices || this.choices.registry !== hass.entities || this.choices.entity !== entity) {
      const loans2 = (entity ? sources(hass, entity)?.loans : void 0) ?? [];
      this.choices = { registry: hass.entities, entity, rates: rateSensors(hass), loans: loans2.map((loan) => loan.entity) };
    }
    return this.choices;
  }
  valueChanged(event) {
    event.stopPropagation();
    const { loan_mode: mode = "all", ...value } = event.detail.value;
    const order = [...Object.keys(this.config).filter((key) => key in value), ...Object.keys(value)];
    const config = Object.fromEntries(order.map((key) => [key, value[key]]));
    this.loanMode = mode;
    if (mode === "all") {
      delete config.loans;
    } else if (mode === "none" || !Array.isArray(config.loans)) {
      config.loans = [];
    }
    for (const [key, set] of Object.entries(config)) {
      if (set === void 0 || set === null || set === "" || set === DEFAULTS[key]) {
        delete config[key];
      }
    }
    const waits = typedOnly(config, this.config, ["title", "chart_rows"]);
    this.config = config;
    this.typing.changed(waits);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(languageOf(this.hass), key);
  }
};
__decorateClass([
  n4({ attribute: false })
], EuriborCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], EuriborCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], EuriborCardEditor.prototype, "loanMode", 2);
if (!customElements.get("euribor-card-editor")) {
  customElements.define("euribor-card-editor", EuriborCardEditor);
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookPills = /* @__PURE__ */ (() => i`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        /* The dialog itself takes the focus after a press on nothing in it, and a key then outlines all of it. */
        outline: none;
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const lowest = window.innerHeight - dialog.offsetHeight - DIALOG_EDGE_PX;
  dialog.style.top = `${Math.max(Math.min(box.top, lowest), DIALOG_EDGE_PX)}px`;
}
var pressedBeside = /* @__PURE__ */ new WeakSet();
function closeBeside(event) {
  const dialog = event.currentTarget;
  const { clientX: x2, clientY: y3 } = event;
  const box = dialog.getBoundingClientRect();
  const beside = event.target === dialog && (x2 < box.left || x2 > box.right || y3 < box.top || y3 > box.bottom);
  if (event.type === "pointerdown") {
    pressedBeside[beside ? "add" : "delete"](dialog);
  } else if (beside && pressedBeside.has(dialog)) {
    dialog.close();
  }
}

// src/side-scroll.ts
var DRAG_PX = 4;
var FADE_PX = 24;
var sideScrollStyles = /* @__PURE__ */ (() => i`
    .look-side-scroll {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        overscroll-behavior-x: contain;
    }
    .look-side-scroll::-webkit-scrollbar {
        display: none;
    }
    .look-side-scroll > * {
        flex: none;
    }
    .look-side-scroll.look-dragging {
        cursor: grabbing;
        user-select: none;
    }
    .look-side-scroll.look-fade-left {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-right {
        mask-image: linear-gradient(to left, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-left.look-fade-right {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px, #000 calc(100% - ${FADE_PX}px), transparent);
    }
`)();
function markSides(row) {
  const hidden = row.scrollWidth - row.clientWidth;
  row.classList.toggle("look-fade-left", hidden > 1 && row.scrollLeft > 1);
  row.classList.toggle("look-fade-right", hidden > 1 && hidden - row.scrollLeft > 1);
}
function clearOfFades(rowLeft, rowWidth, scrollLeft, buttonLeft, buttonWidth) {
  const start = buttonLeft - rowLeft + scrollLeft;
  if (start - FADE_PX < scrollLeft) return Math.max(0, start - FADE_PX);
  if (start + buttonWidth + FADE_PX > scrollLeft + rowWidth) return start + buttonWidth + FADE_PX - rowWidth;
  return scrollLeft;
}
var SideScroll = class {
  constructor(host, rows) {
    this.rows = rows;
    this.followed = /* @__PURE__ */ new WeakSet();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => entries.forEach((e7) => markSides(e7.target)));
    host.addController(this);
  }
  hostUpdated() {
    for (const row of this.rows()) {
      if (!this.followed.has(row)) {
        this.followed.add(row);
        this.follow(row);
      }
      markSides(row);
    }
  }
  /** A host moved back into the page observes its rows again, as disconnecting it stopped every observation. */
  hostConnected() {
    for (const row of this.rows()) this.resizes?.observe(row);
  }
  hostDisconnected() {
    this.resizes?.disconnect();
  }
  follow(row) {
    this.resizes?.observe(row);
    row.addEventListener("scroll", () => markSides(row), { passive: true });
    let start;
    let dragged = false;
    row.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || row.scrollWidth <= row.clientWidth) return;
      start = { x: event.clientX, left: row.scrollLeft, id: event.pointerId };
      dragged = false;
    });
    row.addEventListener("pointermove", (event) => {
      if (!start || event.pointerId !== start.id) return;
      const moved = event.clientX - start.x;
      if (!dragged && Math.abs(moved) < DRAG_PX) return;
      if (!dragged) {
        dragged = true;
        try {
          row.setPointerCapture(event.pointerId);
        } catch {
        }
        row.classList.add("look-dragging");
      }
      row.scrollLeft = start.left - moved;
    });
    const end = () => {
      start = void 0;
      row.classList.remove("look-dragging");
    };
    row.addEventListener("pointerup", end);
    row.addEventListener("pointercancel", end);
    row.addEventListener(
      "click",
      (event) => {
        if (dragged) {
          dragged = false;
          event.stopPropagation();
          event.preventDefault();
          return;
        }
        const button = event.target.closest("button");
        if (!button || button.parentElement !== row) return;
        const rowBox = row.getBoundingClientRect();
        const box = button.getBoundingClientRect();
        const left = clearOfFades(rowBox.left, row.clientWidth, row.scrollLeft, box.left, box.width);
        const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (left !== row.scrollLeft) row.scrollTo({ left, behavior: still ? "auto" : "smooth" });
      },
      true
    );
  }
};

// src/size.ts
var ROW = 56;
var ROW_GAP = 8;
var MOST_TILES = 2;
var SIDES = 34;
var HEADER = 46;
var TILES = 106;
var PILLS = 38;
var CHART_GAP = 10;
var LOANS_GAP = 6;
var LOAN_ROW = 44;
function rowsOf(config, loans2) {
  if (config.layout === "line") {
    return 1;
  }
  const height = SIDES + HEADER + (loans2 === 0 ? 0 : loans2 <= MOST_TILES ? TILES : LOANS_GAP + loans2 * LOAN_ROW) + (config.show_ranges === false ? 0 : PILLS) + CHART_GAP + (config.chart_rows ?? CHART_ROWS.preferred) * (ROW + ROW_GAP);
  return Math.ceil((height + ROW_GAP) / (ROW + ROW_GAP));
}
function heightOf(rows) {
  return rows * (ROW + ROW_GAP) - ROW_GAP;
}
function validChartRows(rows) {
  return rows === void 0 || rows === null || Number.isInteger(rows) && Number(rows) >= CHART_ROWS.least && Number(rows) <= CHART_ROWS.most;
}

// src/styles.ts
var styles = [
  lookHeader,
  lookPills,
  lookPlot,
  lookTip,
  lookMessage,
  lookLine,
  lookDialog,
  sideScrollStyles,
  i`
        :host {
            display: block;
            --euribor-rate: var(--euribor-card-rate, var(--primary-color));
            --euribor-ecb: var(--euribor-card-ecb, var(--secondary-text-color));
        }

        ha-card {
            /* ha-card's own transition covers every property, so a change in the card's height would slide. */
            transition: none;
            box-sizing: border-box;
            overflow: hidden;
            container: euribor / inline-size;
        }

        /* The parts' heights and gaps are what size.ts adds up. */
        .card {
            --pad: 16px;
            position: relative;
            box-sizing: border-box;
            height: 100%;
            padding: var(--pad);
            display: flex;
            flex-direction: column;
        }

        /* A container query measures the card inside its border, so this is a card under 400 px. */
        @container euribor (max-width: 397px) {
            .card {
                --pad: 12px;
            }
        }

        .card > * {
            flex: none;
            min-width: 0;
        }

        .cut {
            display: block;
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        /* Centred on the digits, whose middle is 0.36em above the baseline. */
        .arrow {
            width: 0.8em;
            height: 0.8em;
            margin: 0 0.2em;
            vertical-align: -0.04em;
            fill: currentColor;
        }

        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            padding: 0;
            margin: 0;
            cursor: pointer;
        }

        [role="button"] {
            cursor: pointer;
            -webkit-touch-callout: none;
            user-select: none;
        }

        button:focus-visible,
        [role="button"]:focus-visible,
        .plot:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* ---- The header ---- */

        .reading {
            position: relative;
            flex: none;
            font-size: 24px;
            line-height: 30px;
            border-radius: 8px;
        }
        .reading.old {
            color: var(--secondary-text-color);
        }

        .look-sub {
            height: 16px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }
        .look-sub.warn {
            color: var(--warning-color, #ffa600);
        }

        .close {
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
            line-height: 0;
        }

        /* ---- The loans ---- */

        .up {
            color: var(--error-color, #db4437);
        }
        .down {
            color: var(--success-color, #43a047);
        }
        .wait {
            color: var(--warning-color, #ffa600);
        }

        .dot {
            display: inline-block;
            width: 8px;
            height: 8px;
            margin-inline-end: 6px;
            border-radius: 50%;
        }

        .tiles {
            display: grid;
            gap: 8px;
            height: 94px;
            margin-top: 12px;
        }
        .tile {
            box-sizing: border-box;
            min-width: 0;
            padding: 8px 10px;
            border-radius: 12px;
            background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-value {
            font-size: 24px;
            line-height: 30px;
            color: var(--primary-text-color);
        }
        .tile b,
        .loan b {
            font-weight: 500;
        }

        .loans {
            margin-top: 6px;
        }
        .loan {
            position: relative;
            box-sizing: border-box;
            height: 44px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .loan + .loan {
            border-top: 1px solid var(--divider-color);
        }
        /* The lit area, 4 px past the row's texts and 2 px off the rules. */
        .loan::after {
            content: "";
            position: absolute;
            inset: 2px -4px;
            border-radius: 8px;
            pointer-events: none;
        }
        .loan:focus-visible {
            outline: none;
        }
        .loan:focus-visible::after {
            outline: 2px solid var(--primary-color);
        }
        .loan > span {
            min-width: 0;
        }
        .loan > span:last-child {
            flex: none;
            text-align: end;
        }
        .loan-main {
            font-size: 14px;
            line-height: 18px;
        }
        .loan-more {
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .loan > span:first-child .loan-more {
            padding-inline-start: 14px;
        }

        /* ---- The chart ---- */

        .ranges {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            height: 26px;
            margin-top: 12px;
        }
        /* The pills' focus rings need 3 px round them, which the scrolling row would cut off. */
        .look-pills {
            min-width: 0;
            margin: -3px;
            padding: 3px;
            flex-wrap: nowrap;
        }
        .change {
            flex: none;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        /* A card under 430 px has no room beside the pills. */
        @container euribor (max-width: 427px) {
            .change {
                display: none;
            }
        }

        .card > .chart {
            position: relative;
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            margin-top: 10px;
        }
        .plot {
            flex: 1 1 0;
            min-height: 0;
            cursor: crosshair;
            /* A finger drawn sideways moves along the chart, up and down it still scrolls the page. */
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            display: block;
        }
        .plot .number {
            left: 3px;
            font-variant-numeric: tabular-nums;
        }
        .plot .look-legend {
            top: 3px;
            right: 3px;
            box-sizing: border-box;
            max-width: calc(100% - 6px);
            gap: 10px;
            overflow: hidden;
        }
        .look-legend > span {
            display: flex;
            align-items: center;
            gap: 4px;
        }
        .look-legend i {
            width: 10px;
            height: 3px;
            border-radius: 2px;
        }
        /* A dash in each loan's colour, shorter when there are more than two. */
        .look-legend .many i {
            width: 6px;
        }
        /* Dashed like the ECB's line, 4 on and 3 off, ending on a dash. */
        .look-legend .ecb-key {
            width: 11px;
            height: 2px;
            border-radius: 0;
            background: repeating-linear-gradient(to right, var(--euribor-ecb) 0 4px, transparent 4px 7px);
        }

        .axis {
            flex: none;
            position: relative;
            height: 18px;
            overflow: hidden;
            font-size: 10.5px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .axis span {
            position: absolute;
            transform: translateX(-50%);
            white-space: nowrap;
        }

        .grid {
            stroke: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .rate {
            fill: none;
            stroke: var(--euribor-rate);
            stroke-width: 1.8;
            stroke-linejoin: round;
        }
        .ecb-step {
            fill: none;
            stroke: var(--euribor-ecb);
            stroke-width: 1.5;
            stroke-dasharray: 4 3;
        }
        .ecb,
        .ecb-label {
            fill: var(--euribor-ecb);
        }
        .ecb-mark {
            stroke: var(--euribor-ecb);
            opacity: 0.35;
        }
        .ecb-label {
            font-size: 10.5px;
        }
        .lock {
            stroke-width: 3;
            stroke-linecap: round;
            opacity: 0.8;
        }
        .marker {
            fill: var(--card-background-color, #fff);
            stroke-width: 2;
        }
        .hover {
            stroke: var(--secondary-text-color);
            opacity: 0.6;
        }
        .hover-dot {
            fill: var(--euribor-rate);
        }

        .look-tip b {
            font-weight: 600;
        }
        .look-tip > span {
            display: flex;
            justify-content: space-between;
            gap: 12px;
        }

        /* ---- The line and the whole card over it ---- */

        .look-line:focus-visible {
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
        }
        .line-rate {
            flex: none;
            font-size: 16px;
            line-height: 24px;
        }
        .line-rate.old {
            color: var(--secondary-text-color);
        }

        /* As wide as the card and as high as the window lets it be. */
        .look-dialog {
            padding: 0;
            max-height: calc(100dvh - 16px);
            overflow: auto;
        }
        .look-dialog > * {
            flex: none;
            width: 100%;
        }
        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        @media (hover: hover) {
            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .tile[role="button"]:hover,
            .loan[role="button"]:hover::after,
            .look-line[role="button"]:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .reading[role="button"]:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                box-shadow: 0 0 0 4px color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
        }
    `
];

// src/euribor-card.ts
var HISTORY_START = "1998-12-30";
var START_SLACK_DAYS = 7;
var RETRY_MS = 6e4;
var MAX_RETRIES = 5;
var REDRAW_MS = 6e4;
var LINE_OPTIONS = ["layout", "title", "icon", "grid_options", "layout_options", "visibility"];
var EuriborCard = class extends i4 {
  constructor() {
    super();
    this.size = { width: 0, height: 0 };
    this.lineFit = { rest: "words", label: true };
    /** The number of loans last found, which the height keeps while the sensors are unavailable. */
    this.loanCount = 0;
    this.drawnAt = 0;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    this.pointAt = (event) => {
      const { input, scale: drawn } = this;
      if (input && drawn) {
        const box = event.currentTarget.getBoundingClientRect();
        this.hover = nearest(input.rates, drawn.dayAt((event.clientX - box.left) / box.width * input.width))?.day;
      }
    };
    /** The arrow keys move along the days drawn, Home and End to their ends. */
    this.moveAlong = (event) => {
      const rates = this.input?.rates ?? [];
      const last = rates.length - 1;
      const at = rates.findIndex((point) => point.day === this.hover);
      const current = at < 0 ? last : at;
      const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[event.key];
      if (next !== void 0 && last >= 0) {
        event.preventDefault();
        this.hover = rates[Math.min(Math.max(next, 0), last)].day;
      }
    };
    this.openWhole = () => {
      const dialog = this.renderRoot.querySelector(".look-dialog");
      if (!dialog || dialog.open || !this.config) {
        return;
      }
      const inner = document.createElement("euribor-card");
      inner.toggleAttribute("in-dialog", true);
      inner.setConfig(
        Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key)))
      );
      inner.hass = this.hass;
      this.inner = inner;
      dialog.replaceChildren(inner);
      dialog.showModal();
      this.place();
      this.dialogResizes?.observe(dialog);
      window.addEventListener("resize", this.place);
      window.addEventListener("scroll", this.place, true);
      void inner.updateComplete.then(this.place);
    };
    /** Over the card, where it stays through scrolls and resizes. */
    this.place = () => {
      const dialog = this.renderRoot.querySelector("dialog[open]");
      const card = this.renderRoot.querySelector("ha-card");
      if (dialog && card) {
        placeDialog(dialog, card);
      }
    };
    this.dialogResizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(this.place);
    this.wholeClosed = () => {
      this.stopFollowing();
      this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
      this.inner = void 0;
      this.renderRoot.querySelector(".look-line")?.focus();
    };
    new SideScroll(this, () => this.renderRoot?.querySelectorAll(".look-side-scroll") ?? []);
  }
  static getConfigElement() {
    return document.createElement("euribor-card-editor");
  }
  static getStubConfig(hass) {
    return { entity: hass ? rateSensors(hass)[0] ?? "" : "" };
  }
  setConfig(config) {
    const fail = (key) => {
      throw new Error(translate(browserLanguage(), `errors.${key}`));
    };
    if (!config) {
      fail("invalid_configuration");
    }
    if (!LAYOUTS.includes(config.layout ?? "full")) {
      fail("invalid_layout");
    }
    if (!validChartRows(config.chart_rows)) {
      fail("invalid_chart_rows");
    }
    const named = { loans_on_chart: LOAN_MARKS, ecb: ECB_MODES, range: RANGES.map(({ key }) => key) };
    for (const [name, values] of Object.entries(named)) {
      const value = config[name];
      if (value !== void 0 && value !== null && !values.some((allowed) => allowed === value)) {
        throw new Error(`${translate(browserLanguage(), "errors.invalid_configuration")}: ${name} (${values.join(", ")})`);
      }
    }
    if (config.loans !== void 0 && config.loans !== null && !Array.isArray(config.loans)) {
      throw new Error(`${translate(browserLanguage(), "errors.invalid_configuration")}: loans ([])`);
    }
    if (config.range !== this.config?.range) {
      this.range = void 0;
    }
    this.config = { ...config, title: config.title == null ? void 0 : String(config.title) };
  }
  // ---- The height ----
  getCardSize() {
    return Math.ceil(heightOf(this.rows()) / 50);
  }
  /** One section at the most. The rows follow from the configuration and the loans, so a sections view's layout tab can't change them. */
  getGridOptions() {
    const rows = this.rows();
    return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
  }
  rows() {
    return rowsOf(this.config ?? {}, this.loanCount);
  }
  // ---- The card's life ----
  connectedCallback() {
    super.connectedCallback();
    if (this.hass) {
      this.requestUpdate();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizes?.disconnect();
    this.observed = void 0;
    this.stopFollowing();
    this.renderRoot.querySelector("dialog[open]")?.close();
  }
  /** Home Assistant hands over a new `hass` at every change of any state, and few of them are the integration's. */
  shouldUpdate(changed) {
    const previous = changed.get("hass");
    const hass = this.hass;
    if (!previous || !hass || [...changed.keys()].some((key) => key !== "hass") || Date.now() - this.drawnAt > REDRAW_MS) {
      return true;
    }
    return previous.entities !== hass.entities || previous.locale !== hass.locale || previous.language !== hass.language || previous.config?.time_zone !== hass.config?.time_zone || ownEntities(hass).some((id) => previous.states[id] !== hass.states[id]);
  }
  willUpdate(changed) {
    if (changed.size === 1 && changed.has("hover")) {
      return;
    }
    this.drawnAt = Date.now();
    this.found = this.hass && this.config?.entity ? sources(this.hass, this.config.entity, this.isLine() ? [] : this.config.loans) : void 0;
    this.loanCount = this.found?.loans.length ?? this.loanCount;
    if (this.found) {
      this.statistics = this.statistics?.history === this.found.history ? this.statistics : void 0;
      this.failed = this.failed?.history === this.found.history ? this.failed : void 0;
    }
    this.input = this.found && this.chartInput(this.found);
    this.scale = this.input && scale(this.input);
  }
  updated(changed) {
    super.updated(changed);
    if (this.inner && changed.has("hass")) {
      this.inner.hass = this.hass;
    }
    this.watch();
    if (changed.has("hass") || changed.has("config")) {
      void this.loadStatistics();
    }
  }
  isLine() {
    return this.config?.layout === "line";
  }
  /** Watches the plot, or the whole line, whose sizes decide what is drawn. */
  watch() {
    const part = this.renderRoot.querySelector(this.isLine() ? ".look-line" : ".plot") ?? void 0;
    if (part !== this.observed) {
      this.resizes?.disconnect();
      if (part) {
        this.resizes?.observe(part);
      }
      this.observed = part;
    }
    this.measure();
  }
  measure() {
    if (this.isLine()) {
      const fit = measureLine(this.renderRoot, this.lineFit);
      if (fit.rest !== this.lineFit.rest) {
        this.lineFit = fit;
      }
      return;
    }
    const box = this.renderRoot.querySelector(".plot");
    if (box && (box.clientWidth !== this.size.width || box.clientHeight !== this.size.height)) {
      this.size = { width: box.clientWidth, height: box.clientHeight };
    }
  }
  // ---- Drawing ----
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const found = this.found;
    if (!found) {
      return this.isLine() ? b2`<ha-card class="look-line">${this.reason(true)}</ha-card>` : this.card(b2`<div class="card">${this.ownHeader()} ${this.reason(false)}</div>`);
    }
    if (this.isLine()) {
      return b2`${this.card(this.line(found))}
                <dialog
                    class="look-dialog"
                    aria-label=${this.name(found)}
                    @close=${this.wholeClosed}
                    @pointerdown=${closeBeside}
                    @click=${closeBeside}
                ></dialog>`;
    }
    const tiles = found.loans.length <= MOST_TILES;
    return this.card(
      b2`<div class="card">
                ${this.header(found)} ${tiles ? this.tiles(found.loans) : A} ${this.ranges()} ${this.chart(found)}
                ${tiles ? A : this.loanRows(found.loans)}
            </div>`
    );
  }
  card(content) {
    return b2`<ha-card style="height: ${heightOf(this.rows())}px">${content}</ha-card>`;
  }
  /** Why there is no rate to show. */
  reason(beside) {
    const { entity } = this.config;
    const hass = this.hass;
    if (!entity) {
      return problem("setup", this.text("card.no_entity"), { beside });
    }
    if (!hass.states[entity]) {
      return problem("missing", this.text("card.not_found"), { ids: [entity], beside });
    }
    return isOther(hass, entity) ? problem("missing", this.text("card.wrong_entity"), { ids: [entity], beside }) : problem("unavailable", this.text("card.unavailable"), { beside });
  }
  /** The header over a problem, with only the icon and the title that the configuration itself has. */
  ownHeader() {
    const title = this.config?.title?.trim();
    const icon = this.config?.icon?.trim();
    return title || icon ? b2`<div class="look-header">
                  ${icon ? b2`<div class="look-disc"><ha-icon .icon=${icon}></ha-icon></div>` : A}
                  ${title ? b2`<span class="look-title" title=${title}>${title}</span>` : A}
              </div>` : A;
  }
  header(found) {
    const title = this.heading(found);
    const days = this.staleDays(found);
    const day2 = found.rate.attributes.latest_date;
    const rate = b2`${this.percent(Number(found.rate.state), 3)}`;
    return b2`<div class="look-header">
                ${this.config?.icon ? b2`<div class="look-disc"><ha-icon .icon=${this.config.icon}></ha-icon></div>` : A}
                <span class="look-title" title=${title}>${title}</span>
                ${this.tappable(found.rate.entity_id, `reading ${days === void 0 ? "" : "old"}`, rate)}
                ${this.hasAttribute("in-dialog") ? b2`<button
                              class="close"
                              title=${this.text("card.close")}
                              aria-label=${this.text("card.close")}
                              @click=${() => this.closest("dialog")?.close()}
                          >
                              <ha-icon icon="mdi:close"></ha-icon>
                          </button>` : A}
            </div>
            <div class="look-sub ${days === void 0 ? "" : "warn"}">
                ${days !== void 0 ? this.text("card.stale", { days: String(days) }) : typeof day2 === "string" ? this.text("card.rate_day", { date: formatDay(this.hass, day2) }) : ""}
            </div>`;
  }
  // ---- The loans ----
  tiles(loans2) {
    if (!loans2.length) {
      return A;
    }
    const one = loans2.length === 1;
    return b2`<div class="tiles" style="grid-template-columns: repeat(${loans2.length}, minmax(0, 1fr))">
            ${loans2.map((loan, index) => {
      const locked = one && loan.locked !== void 0 ? ` \xB7 ${this.text("card.locked_line", { rate: this.number(loan.locked, 3), margin: this.number(loan.margin, 2) })}${loan.roundingStep && loan.rate !== void 0 ? ` \u2248 ${this.number(loan.rate, 3)}` : ""}` : "";
      const pending = this.text(one ? "card.pending_long" : "card.pending");
      const reset = `${this.resetDay(loan)}${locked}`;
      const next = loan.pending ? b2`<span class="wait" title=${pending}>${pending}</span>` : b2`${one ? `${this.text("card.next")} ` : ""}${this.change(loan)}`;
      return this.tappable(
        loan.entity,
        "tile",
        b2`<span class="cut" title=${loan.name}>${this.dot(index)}${loan.name}</span>
                        <div class="tile-value">${this.percent(loan.rate, 3)}</div>
                        <span class="cut">${next}</span>
                        <span class="cut" title=${reset}>${reset}</span>`
      );
    })}
        </div>`;
  }
  loanRows(loans2) {
    return b2`<div class="loans">
            ${loans2.map((loan, index) => {
      const reset = this.text("card.reset", { date: this.resetDay(loan) });
      return this.tappable(
        loan.entity,
        "loan",
        b2`<span>
                            <span class="loan-main cut" title=${loan.name}>${this.dot(index)}${loan.name}</span>
                            <span class="loan-more cut" title=${reset}>${reset}</span>
                        </span>
                        <span>
                            <span class="loan-main cut">${this.percent(loan.rate, 3)}</span>
                            <span class="loan-more cut"
                                >${loan.pending ? b2`<span class="wait">${this.text("card.pending")}</span>` : this.change(loan)}</span
                            >
                        </span>`
      );
    })}
        </div>`;
  }
  dot(index) {
    return b2`<i class="dot" style="background: ${loanColor(index)}"></i>`;
  }
  /** What the loan's rate would change by at the newest Euribor, and to. A rise is red, as a borrower sees it. */
  change(loan) {
    const tone = !loan.change ? "" : loan.change > 0 ? "up" : "down";
    return b2`<b class=${tone}>${this.signed(loan.change)}</b>
            <svg class="arrow" viewBox="4 4 16 16" aria-hidden="true">
                <path d="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z"></path>
            </svg>
            ${this.percent(loan.rateToday, 3)}`;
  }
  resetDay(loan) {
    if (!loan.nextReset) {
      return "\u2013";
    }
    const days = Math.round((Date.parse(loan.nextReset) - Date.parse(this.today())) / 864e5);
    return `${formatFullDay(this.hass, loan.nextReset)} \xB7 ${this.text("card.days", { days: String(days) })}`;
  }
  /** A part that stands for a sensor, which a tap opens. */
  tappable(entity, classes, content) {
    const open = () => this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: entity }, bubbles: true, composed: true }));
    return b2`<div
            class=${classes}
            role="button"
            tabindex="0"
            @click=${open}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    }}
        >
            ${content}
        </div>`;
  }
  // ---- The chart ----
  /** The ranges, with the change over the one shown. The row holds its place while the history loads. */
  ranges() {
    if (this.config?.show_ranges === false) {
      return A;
    }
    const rates = this.statistics?.rates ?? [];
    const current = this.currentRange();
    const change = changeOver(rates, rangeStart(current, rates, rates.at(-1)?.day ?? this.today()));
    return b2`<div class="ranges">
            <div class="look-pills look-side-scroll" role="group" aria-label=${this.text("card.range")}>
                ${this.availableRanges().map(
      (key) => b2`<button
                            class="look-pill ${key === current ? "on" : ""}"
                            aria-pressed=${key === current ? "true" : "false"}
                            @click=${() => {
        this.range = key;
        this.hover = void 0;
      }}
                        >
                            ${this.text(`ranges.${key}`)}
                        </button>`
    )}
            </div>
            ${change === void 0 ? A : b2`<span class="change">${this.text("card.change", { change: this.signed(change) })}</span>`}
        </div>`;
  }
  chart(found) {
    const { input, scale: drawn } = this;
    const empty = this.noChart(found);
    const point = input && this.hover ? input.rates.find((rate) => rate.day === this.hover) : void 0;
    return b2`<div class="chart">
            <div
                class="plot look-plot"
                tabindex="0"
                role="img"
                aria-label=${this.text("card.chart")}
                @pointerdown=${this.pointAt}
                @pointermove=${this.pointAt}
                @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.hover = void 0;
      }
    }}
                @keydown=${this.moveAlong}
                @blur=${() => this.hover = void 0}
            >
                ${i6([input, this.hass?.locale, this.hass?.language], () => input && drawn ? plot(input, drawn, this.chartTexts()) : A)}
                ${input && drawn && point ? pointer(input, drawn, point) : A} ${empty === A ? this.legend(found) : empty}
            </div>
            <div class="axis">
                ${i6([input, this.hass?.locale, this.hass?.language], () => input && drawn ? axis(drawn, input.width, this.chartTexts()) : A)}
            </div>
            ${input && drawn && point ? this.tip(found, input, drawn, point) : A}
        </div>`;
  }
  /** Why the chart has no line, once the history has been read or has failed to be. */
  noChart(found) {
    if (this.input) {
      return A;
    }
    if (this.failed) {
      return nothingToShow("mdi:cloud-off-outline", this.text("card.history_failed"), { middle: true });
    }
    return !found.history || this.statistics && this.size.width ? nothingToShow("mdi:chart-line", this.text("card.no_history"), { middle: true }) : A;
  }
  chartTexts() {
    return {
      number: (value, digits, signed) => formatNumber(this.hass, value, digits, signed),
      percent: percentSign(this.hass),
      day: (day2) => formatDay(this.hass, day2),
      month: (day2) => formatMonth(this.hass, day2)
    };
  }
  chartInput(found) {
    const all = this.statistics?.rates ?? [];
    if (!this.size.width || !this.size.height || !all.length) {
      return void 0;
    }
    const today = this.today();
    const start = rangeStart(this.currentRange(), all, today);
    const rates = all.filter((point) => point.day >= start);
    if (!rates.length) {
      return void 0;
    }
    const ecbAll = found.ecbRate ? this.statistics?.ecb ?? [] : [];
    const before = ecbAll.filter((point) => point.day < start).at(-1);
    return {
      ...this.size,
      start,
      today,
      rates,
      ecb: [...before ? [before] : [], ...ecbAll.filter((point) => point.day >= start)],
      ecbMode: this.ecbMode(),
      loans: found.loans.map((loan, index) => ({
        color: loanColor(index),
        periods: (this.statistics?.periods[loan.entity] ?? []).filter((period) => period.until > start)
      })),
      loanMarks: this.loanMarks(),
      legend: this.hasLegend(found)
    };
  }
  showsEcb(found) {
    return !!found.ecbRate && this.ecbMode() !== "none";
  }
  showsLocked(found) {
    return found.loans.length > 0 && this.loanMarks() !== "none";
  }
  hasLegend(found) {
    return this.showsEcb(found) || this.showsLocked(found);
  }
  // The rate's own line needs no entry, as it is what the title names.
  legend(found) {
    if (!this.hasLegend(found)) {
      return A;
    }
    return b2`<div class="look-plate look-legend">
            ${this.showsLocked(found) ? b2`<span class=${found.loans.length > MOST_TILES ? "many" : ""}
                          >${found.loans.map((_2, index) => b2`<i style="background: ${loanColor(index)}"></i>`)}${this.text("card.locked_legend")}</span
                      >` : A}
            ${this.showsEcb(found) ? b2`<span><i class="ecb-key"></i>${this.text("card.ecb_legend")}</span>` : A}
        </div>`;
  }
  /** The rates of the day pointed at: the Euribor's, the ECB's, and each loan's with today's margin. */
  tip(found, input, drawn, { day: day2, value }) {
    const x2 = drawn.x(Date.parse(`${day2}T12:00:00Z`));
    const place = x2 < input.width / 2 ? `left: ${(x2 + 12).toFixed(0)}px` : `right: ${(input.width - x2 + 12).toFixed(0)}px`;
    const ecb2 = this.showsEcb(found) ? valueOn(this.statistics?.ecb ?? [], day2) : void 0;
    const row = (color, name, rate) => b2`<span
                ><span><i class="dot" style="background: ${color}"></i>${name}</span><span>${rate}</span></span
            >`;
    return b2`<div class="look-tip" style="${place}; top: 4px" aria-hidden="true">
            <b>${formatFullDay(this.hass, day2)}</b>
            ${row("var(--euribor-rate)", "Euribor", this.percent(value, 3))}
            ${ecb2 ? row("var(--euribor-ecb)", this.text("card.ecb_short"), this.percent(ecb2.value, 2)) : A}
            ${found.loans.map((loan, index) => {
      const period = this.statistics?.periods[loan.entity]?.find(({ reset, until }) => reset <= day2 && day2 < until);
      return period ? row(loanColor(index), loan.name, this.percent(period.rate, 3)) : A;
    })}
        </div>`;
  }
  // ---- The line ----
  /** The rate on one row, with its change over the maturity's own length, which opens the whole card. */
  line(found) {
    const title = this.heading(found);
    const rates = this.statistics?.rates ?? [];
    const newest = rates.at(-1);
    const change = changeSince(rates, newest && maturityBefore(found.maturity, newest.day));
    const rate = this.percent(Number(found.rate.state), 3);
    const period = this.text(`periods.${found.maturity.replace(" ", "_")}`);
    const days = this.staleDays(found);
    const rest = change === void 0 ? [] : [{ long: `${period} ${this.signed(change)}`, short: this.signed(change), icon: "mdi:chart-line-variant" }];
    const label = [
      title || this.name(found),
      rate,
      rest[0]?.long,
      days === void 0 ? "" : this.text("card.stale", { days: String(days) })
    ].filter(Boolean).join(", ");
    return b2`<div
            class="look-line look-line-inset look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label=${label}
            title=${label}
            @click=${this.openWhole}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openWhole();
      }
    }}
        >
            ${this.config?.icon ? b2`<div class="look-disc"><ha-icon .icon=${this.config.icon}></ha-icon></div>` : A}
            <span class="look-line-main">${title}</span>
            ${lineRest(rest, this.lineFit)}
            <span class="line-rate ${days === void 0 ? "" : "old"}">${rate}</span>
        </div>`;
  }
  stopFollowing() {
    this.dialogResizes?.disconnect();
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  // ---- The data ----
  async loadStatistics() {
    const found = this.found;
    const hass = this.hass;
    const callWS = hass?.callWS?.bind(hass);
    if (!hass || !callWS || !found?.history) {
      return;
    }
    const ecbHistory = !this.isLine() && this.ecbMode() !== "none" ? found.ecbHistory : void 0;
    const ids = [found.history, ...ecbHistory ? [ecbHistory] : []];
    const start = this.historyStart(found);
    const key = [
      start,
      ...ids.map((id) => `${id}:${this.hass?.states[id]?.state}`),
      ...found.loans.map((loan) => [loan.entity, loan.reset, loan.pending, loan.margin, loan.roundingStep, loan.rounding].join(":"))
    ].join("|");
    const now = Date.now();
    const read2 = this.statistics?.key === key ? this.statistics : void 0;
    if (this.loading === key || read2 && (read2.complete || read2.retries >= MAX_RETRIES || now - read2.readAt < RETRY_MS) || this.failed?.key === key && now - this.failed.at < RETRY_MS) {
      return;
    }
    this.loading = key;
    try {
      const [rows, ...answers] = await Promise.all([
        callWS({
          type: "recorder/statistics_during_period",
          start_time: `${start}T00:00:00Z`,
          statistic_ids: ids,
          period: "day",
          types: ["mean"]
        }),
        ...found.loans.map((loan) => callWS({ type: "euribor_rates/loan_periods", entity_id: loan.entity }))
      ]);
      if (this.loading !== key) {
        return;
      }
      const zone = hass.config?.time_zone;
      const rates = points(rows[found.history], zone);
      const ecb2 = ecbHistory ? points(rows[ecbHistory], zone) : [];
      const newest = (series, id) => !id || series.at(-1)?.day === this.hass?.states[id]?.state;
      this.statistics = {
        key,
        history: found.history,
        rates,
        ecb: ecb2,
        periods: Object.fromEntries(found.loans.map((loan, index) => [loan.entity, periodsFrom(answers[index])])),
        complete: newest(rates, found.history) && newest(ecb2, ecbHistory),
        readAt: now,
        retries: read2 ? read2.retries + 1 : 0
      };
      this.failed = void 0;
    } catch (error) {
      this.failed = { key, history: found.history, at: now };
      console.error("euribor-card: the statistics couldn't be read", error);
    } finally {
      if (this.loading === key) {
        this.loading = void 0;
      }
    }
  }
  /** The first day read: only as far back as the layout draws, the whole history where a range can be chosen. */
  historyStart(found) {
    const back = (day2) => dayOf(moment(day2) - START_SLACK_DAYS * DAY);
    if (this.isLine()) {
      const newest = found.history ? this.hass?.states[found.history]?.state : void 0;
      const from = newest && /^\d{4}-\d{2}-\d{2}$/.test(newest) ? maturityBefore(found.maturity, newest) : void 0;
      return from ? back(from) : HISTORY_START;
    }
    const months = RANGES.find(({ key }) => key === (this.config?.range ?? "1y"))?.months;
    return this.config?.show_ranges === false && months ? back(addMonths(this.today(), -months)) : HISTORY_START;
  }
  availableRanges() {
    return availableRanges(this.statistics?.rates ?? [], this.today());
  }
  currentRange() {
    const available = this.availableRanges();
    if (this.range && available.includes(this.range) && this.config?.show_ranges !== false) {
      return this.range;
    }
    const preset = this.config?.range ?? "1y";
    return available.includes(preset) ? preset : "all";
  }
  loanMarks() {
    return this.config?.loans_on_chart ?? "lines";
  }
  ecbMode() {
    return this.config?.ecb ?? "steps";
  }
  /** How many days ago the newest rate was published, when that is too long ago for it to be the newest there is. */
  staleDays(found) {
    const hours = (Date.now() - Date.parse(found.published?.state ?? "")) / 36e5;
    return hours > STALE_HOURS ? Math.floor(hours / 24) : void 0;
  }
  // ---- Texts ----
  name(found) {
    return this.hass?.formatEntityName?.(found.rate, [{ type: "device" }]) || String(found.rate.attributes.friendly_name ?? "Euribor");
  }
  /** A title of only spaces is none. */
  heading(found) {
    return this.config?.title ? this.config.title.trim() : this.name(found);
  }
  today() {
    return todayIn(this.hass?.config?.time_zone);
  }
  number(value, digits) {
    return formatNumber(this.hass, value, digits);
  }
  percent(value, digits) {
    return value === void 0 || Number.isNaN(value) ? "\u2013" : `${this.number(value, digits)}${percentSign(this.hass)}`;
  }
  signed(value) {
    return value === void 0 ? "\u2013" : formatNumber(this.hass, value, 3, true);
  }
  text(key, replacements) {
    return translate(languageOf(this.hass), key, replacements);
  }
};
EuriborCard.styles = styles;
__decorateClass([
  n4({ attribute: false })
], EuriborCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], EuriborCard.prototype, "layout", 2);
__decorateClass([
  r5()
], EuriborCard.prototype, "config", 2);
__decorateClass([
  r5()
], EuriborCard.prototype, "statistics", 2);
__decorateClass([
  r5()
], EuriborCard.prototype, "range", 2);
__decorateClass([
  r5()
], EuriborCard.prototype, "hover", 2);
__decorateClass([
  r5()
], EuriborCard.prototype, "size", 2);
__decorateClass([
  r5()
], EuriborCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], EuriborCard.prototype, "failed", 2);
if (!customElements.get("euribor-card")) {
  console.info(
    `%c  EURIBOR-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "euribor-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/euribor_rates#euribor-card",
    preview: true
  });
  customElements.define("euribor-card", EuriborCard);
}
export {
  EuriborCard
};
