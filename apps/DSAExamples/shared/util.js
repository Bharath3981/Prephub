/** el("div", { class: "x", onClick: fn }, child, "text") builds a DOM element. */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) node.setAttribute(key, "");
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  for (const child of children.flat()) if (child != null) node.append(child);
  return node;
}

/** A readable one-line form of any value (undefined, Map, Set and bigint included). */
export function show(value) {
  if (value === undefined) return "undefined";
  if (Object.is(value, -0)) return "-0"; // JSON.stringify would print 0, and 0 and -0 are different answers
  if (typeof value === "function") return `[function ${value.name || "anonymous"}]`;
  if (typeof value === "bigint") return `${value}n`;
  try {
    return JSON.stringify(value, (_key, v) => {
      if (v instanceof Map) return { Map: [...v] };
      if (v instanceof Set) return { Set: [...v] };
      if (typeof v === "bigint") return `${v}n`;
      if (v === undefined) return "undefined";
      return v;
    });
  } catch {
    return String(value);
  }
}

/** Structural equality for plain data: numbers, strings, null, arrays, objects, Map and Set (no cycles). */
export function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Set || b instanceof Set) {
    return a instanceof Set && b instanceof Set && a.size === b.size && [...a].every((x) => b.has(x));
  }
  if (a instanceof Map || b instanceof Map) {
    return a instanceof Map && b instanceof Map && deepEqual([...a], [...b]);
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key]));
}
