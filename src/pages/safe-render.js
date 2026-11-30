(function (global) {
  const allowedElements = new Set([
    "A", "B", "BLOCKQUOTE", "BR", "CAPTION", "CODE", "DD", "DIV", "DL", "DT",
    "EM", "H1", "H2", "H3", "H4", "H5", "H6", "HR", "I", "IMG", "LI", "OL",
    "P", "PRE", "S", "SMALL", "SPAN", "STRONG", "SUB", "SUP", "TABLE", "TBODY",
    "TD", "TFOOT", "TH", "THEAD", "TR", "U", "UL",
  ]);
  const dropContentElements = new Set([
    "APPLET", "EMBED", "FORM", "IFRAME", "OBJECT", "SCRIPT", "STYLE", "TEMPLATE",
  ]);

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character]);
  }

  function safeURL(value) {
    if (typeof value !== "string" || !value.trim()) return "";

    try {
      const url = new URL(value.trim(), global.location.href);
      const isSecure = url.protocol === "https:";
      const isLocal = url.protocol === "http:" && url.origin === global.location.origin;
      if ((!isSecure && !isLocal) || url.username || url.password) return "";
      return url.href;
    } catch {
      return "";
    }
  }

  function plainText(value, removeTables) {
    const parsed = new DOMParser().parseFromString(String(value ?? ""), "text/html");
    parsed.querySelectorAll("script, style, iframe, object, embed, template").forEach(element => element.remove());
    if (removeTables) parsed.querySelectorAll("table").forEach(table => table.remove());
    return (parsed.body.textContent || "").replace(/\s+/g, " ").trim();
  }

  function setSanitizedHTML(target, value) {
    const parsed = new DOMParser().parseFromString(String(value ?? ""), "text/html");
    const fragment = document.createDocumentFragment();

    function copyChildren(source, destination) {
      for (const child of source.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) {
          destination.appendChild(document.createTextNode(child.nodeValue || ""));
          continue;
        }
        if (child.nodeType !== Node.ELEMENT_NODE) continue;

        const tag = child.tagName;
        if (dropContentElements.has(tag)) continue;
        if (!allowedElements.has(tag)) {
          copyChildren(child, destination);
          continue;
        }

        const clean = document.createElement(tag.toLowerCase());
        if (tag === "A") {
          const href = safeURL(child.getAttribute("href") || "");
          if (href) {
            clean.setAttribute("href", href);
            clean.setAttribute("rel", "noopener noreferrer");
          }
        } else if (tag === "IMG") {
          const src = safeURL(child.getAttribute("src") || "");
          if (src) clean.setAttribute("src", src);
          clean.setAttribute("alt", child.getAttribute("alt") || "");
        } else if (tag === "TD" || tag === "TH") {
          for (const attribute of ["colspan", "rowspan"]) {
            const value = child.getAttribute(attribute);
            if (value && /^\d{1,2}$/.test(value) && Number(value) > 0) {
              clean.setAttribute(attribute, value);
            }
          }
        }

        copyChildren(child, clean);
        destination.appendChild(clean);
      }
    }

    copyChildren(parsed.body, fragment);
    target.replaceChildren(fragment);
  }

  global.SafeRender = Object.freeze({ escapeHTML, plainText, safeURL, setSanitizedHTML });
})(window);
