import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import { buildHeaderHtml, buildFooterHtml, ERZINGER_SYMBOL_URL } from "@/lib/proposalChrome";

const A4_HEIGHT = 1123;

const outerH = (el) => {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return r.height + parseFloat(cs.marginTop || 0) + parseFloat(cs.marginBottom || 0);
};

const waitForImages = (root) =>
  Promise.all(
    Array.from(root.querySelectorAll("img")).map((img) =>
      img.complete && img.naturalWidth
        ? Promise.resolve()
        : new Promise((res) => { img.onload = () => res(); img.onerror = () => res(); })
    )
  );

const wrapTextNodes = (container) => {
  Array.from(container.childNodes).forEach((n) => {
    if (n.nodeType === 3 && n.textContent.trim()) {
      const p = document.createElement("p");
      p.textContent = n.textContent;
      n.replaceWith(p);
    }
  });
};

/** Preview fiel do documento Erzinger — páginas A4 paginadas, cada uma com
 *  cabeçalho, marca d'água, corpo e rodapé (fixo no rodapé da página). */
const ProposalDocument = forwardRef(function ProposalDocument({ coverHtml, bodyHtml, chromeCtx }, ref) {
  const [pages, setPages] = useState(null);
  const wrapRef = useRef(null);

  useImperativeHandle(ref, () => ({ getContainer: () => wrapRef.current }), []);

  useEffect(() => {
    let cancelled = false;
    let measurer = null;

    const run = async () => {
      try { await (document.fonts?.ready || Promise.resolve()); } catch {}

      measurer = document.createElement("div");
      measurer.style.cssText = "position:fixed;left:-10000px;top:0;visibility:hidden;";
      const page = document.createElement("div");
      page.className = "proposal-doc";
      page.style.minHeight = "0";
      page.style.height = "auto";
      measurer.appendChild(page);

      const header = document.createElement("div");
      header.innerHTML = buildHeaderHtml();
      const body = document.createElement("div");
      body.className = "proposal-doc-body";
      body.style.flex = "none";
      const footer = document.createElement("div");
      footer.innerHTML = buildFooterHtml(chromeCtx || {});
      page.append(header, body, footer);
      document.body.appendChild(measurer);

      await waitForImages(header);
      await waitForImages(footer);
      const availH = A4_HEIGHT - 72 - 72 - outerH(header) - outerH(footer);

      const tmp = document.createElement("div");
      tmp.innerHTML = bodyHtml || "";
      wrapTextNodes(tmp);
      const children = Array.from(tmp.children);
      children.forEach((c) => body.appendChild(c));
      await waitForImages(body);

      const result = [];
      if (coverHtml) result.push({ type: "cover", html: coverHtml });

      if (children.length === 0) {
        result.push({ type: "body", html: bodyHtml || "" });
      } else {
        let cur = [];
        let pageStart = children[0].offsetTop;
        for (const child of children) {
          const top = child.offsetTop;
          const bottom = top + child.offsetHeight;
          if (cur.length > 0 && bottom - pageStart > availH) {
            result.push({ type: "body", nodes: cur });
            cur = [];
            pageStart = top;
          }
          cur.push(child);
        }
        if (cur.length) result.push({ type: "body", nodes: cur });
      }

      const finalPages = result.map((p) => {
        if (p.type === "cover") return { type: "cover", html: p.html };
        const d = document.createElement("div");
        p.nodes.forEach((n) => d.appendChild(n.cloneNode(true)));
        return { type: "body", html: d.innerHTML };
      });

      if (!cancelled) setPages(finalPages);
    };

    run();
    return () => {
      cancelled = true;
      if (measurer && measurer.parentNode) measurer.parentNode.removeChild(measurer);
    };
  }, [bodyHtml, coverHtml, chromeCtx]);

  const renderPages = pages || [
    ...(coverHtml ? [{ type: "cover", html: coverHtml }] : []),
    { type: "body", html: bodyHtml || "" },
  ];

  return (
    <div className="proposal-doc-wrap" ref={wrapRef}>
      {renderPages.map((p, i) => (
        <div className="proposal-doc" key={i}>
          <div className="proposal-watermark">
            <img src={ERZINGER_SYMBOL_URL} alt="" crossOrigin="anonymous" />
          </div>
          <div dangerouslySetInnerHTML={{ __html: buildHeaderHtml() }} />
          <div className="proposal-doc-body">
            {p.type === "cover" ? (
              <div dangerouslySetInnerHTML={{ __html: p.html }} />
            ) : p.html ? (
              <div dangerouslySetInnerHTML={{ __html: p.html }} />
            ) : (
              <p className="text-center text-muted-foreground" style={{ marginTop: 48 }}>
                Clique em "Montar proposta" para gerar o documento com os dados do projeto.
              </p>
            )}
          </div>
          <div dangerouslySetInnerHTML={{ __html: buildFooterHtml(chromeCtx || {}) }} />
          <div className="proposal-page-number">{i + 1}</div>
        </div>
      ))}
    </div>
  );
});

export default ProposalDocument;