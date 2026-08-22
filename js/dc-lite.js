/*
 * dc-lite — a small binding runtime for the markup Claude Design emits.
 *
 * The design file ships its logic as a class whose render step returns a plain
 * view-model object, and its markup as HTML carrying four constructs:
 *
 *   {{ path }}                          text and attribute interpolation
 *   <sc-if value="{{ path }}">          conditional subtree
 *   <sc-for list="{{ path }}" as="c">   repeated subtree
 *   onClick / onChange / onFocus / onKeyDown="{{ path }}"   handlers
 *
 * Rather than re-render the page from a string on every state change, the
 * template is compiled once into a plan tree and instantiated into a live
 * instance tree that is then updated in place. Template structure is fixed, so
 * the only things that ever move are sc-if toggles and sc-for list lengths.
 * Everything else is an attribute or text write on a node that keeps its
 * identity — which is what lets the search box hold focus and caret, the rails
 * hold their scroll position, and CSS transitions actually run.
 */
(function (global) {
  "use strict";

  // Keys are lowercase because the HTML parser folds attribute names: the
  // design writes onClick, the DOM reports onclick.
  var EVENTS = {
    onclick: "click", onchange: "input", oninput: "input", onfocus: "focus",
    onblur: "blur", onkeydown: "keydown", onkeyup: "keyup", onsubmit: "submit"
  };
  var PROPS = { value: "value", checked: "checked", disabled: "disabled", readonly: "readOnly" };
  var BINDING = /\{\{([^}]*)\}\}/g;

  // ---------------------------------------------------------------- scope

  // Loop variables live in a parent-linked chain; anything not found there is
  // read off the view model returned by renderVals().
  function hasVar(name, scope) {
    for (var s = scope; s; s = s.parent) if (name in s.vars) return true;
    return false;
  }

  function lookup(name, scope) {
    for (var s = scope; s; s = s.parent) if (name in s.vars) return s.vars[name];
    return undefined;
  }

  function evaluate(expr, scope, root) {
    expr = expr.trim();
    if (expr === "true") return true;
    if (expr === "false") return false;
    if (expr === "null") return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    var parts = expr.split(".");
    var val = hasVar(parts[0], scope) ? lookup(parts[0], scope) : (root ? root[parts[0]] : undefined);
    for (var i = 1; i < parts.length && val != null; i++) val = val[parts[i]];
    return val;
  }

  // A value containing {{ }} becomes a list of literal strings and {expr}
  // holes; a value with none stays static and is never touched again.
  function segments(text) {
    if (text.indexOf("{{") === -1) return null;
    var segs = [], last = 0, m;
    BINDING.lastIndex = 0;
    while ((m = BINDING.exec(text))) {
      if (m.index > last) segs.push(text.slice(last, m.index));
      segs.push({ expr: m[1] });
      last = m.index + m[0].length;
    }
    if (last < text.length) segs.push(text.slice(last));
    return segs;
  }

  // A lone hole returns the raw value (handlers, booleans, numbers); anything
  // mixed with literal text is stringified.
  function interpolate(segs, scope, root) {
    if (segs.length === 1 && typeof segs[0] === "object") return evaluate(segs[0].expr, scope, root);
    var out = "";
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (typeof s === "string") { out += s; continue; }
      var v = evaluate(s.expr, scope, root);
      out += v == null ? "" : v;
    }
    return out;
  }

  // -------------------------------------------------------------- compile

  function compileNodes(nodes) {
    var plans = [];
    for (var i = 0; i < nodes.length; i++) {
      var plan = compileNode(nodes[i]);
      if (plan) plans.push(plan);
    }
    return plans;
  }

  function compileNode(node) {
    if (node.nodeType === 3) {
      var segs = segments(node.data);
      return segs ? { type: "text", segs: segs } : { type: "static", node: node };
    }
    if (node.nodeType !== 1) return null;

    var tag = node.tagName.toLowerCase();
    if (tag === "sc-if") {
      return {
        type: "if",
        segs: segments(node.getAttribute("value") || "") || [""],
        children: compileNodes(node.childNodes)
      };
    }
    if (tag === "sc-for") {
      return {
        type: "for",
        segs: segments(node.getAttribute("list") || "") || [""],
        as: node.getAttribute("as") || "item",
        children: compileNodes(node.childNodes)
      };
    }

    var attrs = [], events = [], drop = [];
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i];
      var name = a.name.toLowerCase();
      var ev = EVENTS[name];
      var segs2 = segments(a.value);
      if (ev) {
        if (segs2) events.push({ event: ev, segs: segs2 });
        drop.push(a.name);
      } else if (segs2) {
        attrs.push({ name: a.name, prop: PROPS[name] || null, segs: segs2 });
      }
    }
    // on* attributes must come off the template node itself: they are inert
    // inside <template>, but a clone appended to the document would compile
    // "{{ handler }}" as inline JavaScript.
    for (var d = 0; d < drop.length; d++) node.removeAttribute(drop[d]);
    return { type: "element", node: node, attrs: attrs, events: events, children: compileNodes(node.childNodes) };
  }

  // ---------------------------------------------------------- instantiate

  function build(plans, parent, scope, root) {
    var insts = [];
    for (var i = 0; i < plans.length; i++) insts.push(buildOne(plans[i], parent, scope, root));
    return insts;
  }

  function buildOne(plan, parent, scope, root) {
    var inst = { plan: plan };
    if (plan.type === "static") {
      inst.node = plan.node.cloneNode(false);
      parent.appendChild(inst.node);
    } else if (plan.type === "text") {
      inst.node = document.createTextNode("");
      inst.last = null;
      parent.appendChild(inst.node);
    } else if (plan.type === "if") {
      inst.anchor = document.createComment("sc-if");
      parent.appendChild(inst.anchor);
      inst.on = false;
      inst.children = null;
      inst.nodes = [];
    } else if (plan.type === "for") {
      inst.anchor = document.createComment("sc-for");
      parent.appendChild(inst.anchor);
      inst.rows = [];
    } else {
      // Shallow clone, so the node keeps its namespace (SVG) and static attrs.
      inst.node = plan.node.cloneNode(false);
      inst.cache = [];
      inst.handlers = {};
      bindEvents(inst, plan);
      parent.appendChild(inst.node);
      inst.children = build(plan.children, inst.node, scope, root);
    }
    update(inst, scope, root);
    return inst;
  }

  // Listeners attach once; each render only refreshes the handler slot, so the
  // closures handed out by renderVals() are always the ones that fire.
  function bindEvents(inst, plan) {
    for (var i = 0; i < plan.events.length; i++) {
      (function (ev) {
        inst.node.addEventListener(ev, function (e) {
          var fn = inst.handlers[ev];
          if (typeof fn === "function") fn(e);
        });
      })(plan.events[i].event);
    }
  }

  // -------------------------------------------------------------- update

  function update(inst, scope, root) {
    var plan = inst.plan;

    if (plan.type === "static") return;

    if (plan.type === "text") {
      var t = interpolate(plan.segs, scope, root);
      t = t == null ? "" : String(t);
      if (t !== inst.last) { inst.last = t; inst.node.data = t; }
      return;
    }

    if (plan.type === "if") {
      var on = !!interpolate(plan.segs, scope, root);
      if (on && !inst.on) {
        var frag = document.createDocumentFragment();
        inst.children = build(plan.children, frag, scope, root);
        inst.nodes = [].slice.call(frag.childNodes);
        inst.anchor.parentNode.insertBefore(frag, inst.anchor);
        inst.on = true;
      } else if (!on && inst.on) {
        detach(inst.nodes);
        inst.nodes = [];
        inst.children = null;
        inst.on = false;
      } else if (on) {
        updateAll(inst.children, scope, root);
      }
      return;
    }

    if (plan.type === "for") {
      var list = interpolate(plan.segs, scope, root);
      if (!list || typeof list.length !== "number") list = [];
      var rows = inst.rows;
      for (var j = 0; j < list.length; j++) {
        var row = rows[j];
        if (row) {
          row.scope.vars[plan.as] = list[j];
          row.scope.vars[plan.as + "Index"] = j;
          updateAll(row.insts, row.scope, root);
          continue;
        }
        row = { scope: { vars: {}, parent: scope }, nodes: [], insts: null };
        row.scope.vars[plan.as] = list[j];
        row.scope.vars[plan.as + "Index"] = j;
        var f = document.createDocumentFragment();
        row.insts = build(plan.children, f, row.scope, root);
        row.nodes = [].slice.call(f.childNodes);
        inst.anchor.parentNode.insertBefore(f, inst.anchor);
        rows[j] = row;
      }
      while (rows.length > list.length) detach(rows.pop().nodes);
      return;
    }

    // element
    var el = inst.node;
    for (var a = 0; a < plan.attrs.length; a++) {
      var spec = plan.attrs[a];
      var val = interpolate(spec.segs, scope, root);
      if (spec.prop === "value") {
        var sv = val == null ? "" : String(val);
        if (el.value !== sv) el.value = sv;              // never fight the caret
        continue;
      }
      if (spec.prop) {
        var bv = !!val && val !== "false";
        if (el[spec.prop] !== bv) el[spec.prop] = bv;
        continue;
      }
      var str = val == null ? "" : String(val);
      if (inst.cache[a] === str) continue;
      inst.cache[a] = str;
      if (str === "") el.removeAttribute(spec.name);
      else el.setAttribute(spec.name, str);
    }
    for (var e = 0; e < plan.events.length; e++) {
      var spec2 = plan.events[e];
      inst.handlers[spec2.event] = interpolate(spec2.segs, scope, root);
    }
    updateAll(inst.children, scope, root);
  }

  function detach(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
    }
  }

  function updateAll(insts, scope, root) {
    if (!insts) return;
    for (var i = 0; i < insts.length; i++) update(insts[i], scope, root);
  }

  // -------------------------------------------------------------- DCLogic

  // The base class the design's component expects: state, props, setState in
  // both its forms, forceUpdate, and the mount/update lifecycle hooks.
  function DCLogic(props) {
    this.props = props || {};
    this.state = {};
    this._insts = null;
    this._queued = false;
    this._mounted = false;
  }

  DCLogic.prototype.mount = function (templateEl, hostEl) {
    var content = templateEl.content || templateEl;
    this._plans = compileNodes(content.childNodes);
    this._scope = { vars: {}, parent: null };
    this._insts = build(this._plans, hostEl, this._scope, this.renderVals());
    this._mounted = true;
    if (this.componentDidMount) this.componentDidMount();
    return this;
  };

  DCLogic.prototype.setState = function (patch) {
    var next = typeof patch === "function" ? patch(this.state) : patch;
    if (!next) return;
    for (var k in next) {
      if (Object.prototype.hasOwnProperty.call(next, k)) this.state[k] = next[k];
    }
    this._schedule();
  };

  DCLogic.prototype.forceUpdate = function () { this._schedule(); };

  // Renders coalesce on a microtask, so a burst of setState calls (a TMDB batch
  // landing, a count-up frame) costs one pass.
  DCLogic.prototype._schedule = function () {
    if (!this._mounted || this._queued) return;
    this._queued = true;
    var self = this;
    Promise.resolve().then(function () {
      self._queued = false;
      self._render();
    });
  };

  DCLogic.prototype._render = function () {
    var vm;
    try {
      vm = this.renderVals();
    } catch (err) {
      console.error("[foresee] renderVals failed:", err);
      return;
    }
    updateAll(this._insts, this._scope, vm);
    if (this.componentDidUpdate) this.componentDidUpdate(this.props);
  };

  global.DCLogic = DCLogic;
})(window);
