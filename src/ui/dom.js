export const $ = id => document.getElementById(id);
export const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
};
export const button = (text, onclick, props = {}) =>
  el("button", { type: "button", textContent: text, onclick, ...props });
