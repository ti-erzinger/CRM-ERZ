import React, { useCallback, useEffect, useMemo, useRef } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { base44 } from "@/api/base44Client";

let blotRegistered = false;

/** Blot de imagem que persiste largura (width) e alinhamento (align/float). */
function registerResizableImage(Quill) {
  if (blotRegistered || !Quill) return;
  blotRegistered = true;
  const Image = Quill.import("formats/image");
  class ResizableImage extends Image {
    static formats(node) {
      const f = {};
      const w = node.getAttribute("width") || (node.style.width || "").replace(/px$/, "");
      if (w) f.width = w;
      const al = node.style.float;
      if (al && al !== "none") f.align = al;
      return f;
    }
    format(name, value) {
      if (name === "width") {
        if (value) {
          this.domNode.setAttribute("width", value);
          this.domNode.style.width = value + "px";
          this.domNode.style.height = "auto";
        } else {
          this.domNode.removeAttribute("width");
          this.domNode.style.width = "";
        }
      } else if (name === "align") {
        if (value) {
          this.domNode.style.float = value;
          this.domNode.style.margin = value === "right" ? "0 0 8px 12px" : "0 12px 8px 0";
        } else {
          this.domNode.style.float = "";
          this.domNode.style.margin = "";
        }
      } else {
        super.format(name, value);
      }
    }
  }
  Quill.register(ResizableImage, true);
}

if (ReactQuill && ReactQuill.Quill) registerResizableImage(ReactQuill.Quill);

/** Editor rich text: upload de imagens, redimensionar, alinhar (lado a lado),
 *  excluir imagens e tabelas configuráveis (linhas/colunas/cor). */
export default function RichTextEditor({ value, onChange, className = "" }) {
  const quillRef = useRef(null);
  const wrapperRef = useRef(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  const insertImage = useCallback(() => {
    const inputEl = document.createElement("input");
    inputEl.type = "file";
    inputEl.accept = "image/*";
    inputEl.onchange = async () => {
      const file = inputEl.files?.[0];
      if (!file) return;
      const editor = quillRef.current?.getEditor();
      const range = editor?.getSelection(true);
      const index = range ? range.index : editor?.getLength() || 0;
      editor?.insertText(index, "Enviando imagem...");
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      editor?.deleteText(index, "Enviando imagem...".length);
      editor?.insertEmbed(index, "image", file_url);
      editor?.setSelection(index + 1, 0);
    };
    inputEl.click();
  }, []);

  const insertTable = useCallback(() => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;
    const range = editor.getSelection(true);
    const index = range ? range.index : editor.getLength();
    editor.clipboard.dangerouslyPasteHTML(
      index,
      '<table><tbody><tr><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p><br></p>'
    );
  }, []);

  const handleImageFiles = useCallback(async (files) => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;
    for (const file of files) {
      const range = editor.getSelection(true);
      const index = range ? range.index : editor.getLength();
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      editor.insertEmbed(index, "image", file_url);
      editor.setSelection(index + 1, 0);
    }
  }, []);

  const onPaste = useCallback((e) => {
    const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    e.preventDefault();
    handleImageFiles(files);
  }, [handleImageFiles]);

  const onDrop = useCallback((e) => {
    const files = [...(e.dataTransfer?.files || [])].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    e.preventDefault();
    handleImageFiles(files);
  }, [handleImageFiles]);

  // ---- Tabelas: operações sobre a célula em focco ----
  const getCellInfo = useCallback(() => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return null;
    const sel = quill.getSelection();
    if (!sel) return null;
    try {
      const [leaf] = quill.getLeaf(sel.index);
      let node = leaf?.domNode || leaf;
      while (node && node.tagName !== "TD" && node !== quill.root) node = node.parentElement;
      if (!node || node.tagName !== "TD") return null;
      const td = node;
      const tr = td.parentElement;
      const tbody = tr.parentElement;
      const table = tbody.parentElement;
      return {
        td, tr, tbody, table,
        colIndex: Array.from(tr.children).indexOf(td),
        rowIndex: Array.from(tbody.children).indexOf(tr),
      };
    } catch {
      return null;
    }
  }, []);

  const syncPersist = useCallback(() => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return;
    try {
      const delta = quill.clipboard.convert(quill.root.innerHTML);
      quill.setContents(delta, "silent");
    } catch {}
    onChangeRef.current?.(quill.root.innerHTML);
  }, []);

  const insertRow = useCallback((below) => {
    const info = getCellInfo();
    if (!info) return;
    const newTr = document.createElement("tr");
    for (let i = 0; i < info.tr.children.length; i++) {
      const td = document.createElement("td");
      td.innerHTML = "<br>";
      newTr.appendChild(td);
    }
    if (below) info.tr.after(newTr); else info.tr.before(newTr);
    syncPersist();
  }, [getCellInfo, syncPersist]);

  const insertCol = useCallback((right) => {
    const info = getCellInfo();
    if (!info) return;
    for (const r of Array.from(info.tbody.children)) {
      const newTd = document.createElement("td");
      newTd.innerHTML = "<br>";
      const ref = r.children[info.colIndex];
      if (!ref) r.appendChild(newTd);
      else if (right) ref.after(newTd);
      else ref.before(newTd);
    }
    syncPersist();
  }, [getCellInfo, syncPersist]);

  const deleteRow = useCallback(() => {
    const info = getCellInfo();
    if (!info) return;
    info.tr.remove();
    if (!info.tbody.children.length) info.table.remove();
    syncPersist();
  }, [getCellInfo, syncPersist]);

  const deleteCol = useCallback(() => {
    const info = getCellInfo();
    if (!info) return;
    const colCount = info.tbody.children[0]?.children.length || 0;
    for (const r of Array.from(info.tbody.children)) {
      const c = r.children[info.colIndex];
      if (c) c.remove();
    }
    if (colCount <= 1) info.table.remove();
    syncPersist();
  }, [getCellInfo, syncPersist]);

  const cellColor = useCallback(() => {
    const info = getCellInfo();
    if (!info) return;
    const input = document.createElement("input");
    input.type = "color";
    input.value = "#006341";
    input.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
    document.body.appendChild(input);
    const cleanup = () => { try { document.body.removeChild(input); } catch {} };
    input.addEventListener("change", () => {
      info.td.style.background = input.value;
      cleanup();
      syncPersist();
    });
    input.addEventListener("blur", cleanup, { once: true });
    input.click();
  }, [getCellInfo, syncPersist]);

  // ---- Blot + matcher (persistir width/align) + overlay de imagem ----
  useEffect(() => {
    const quill = quillRef.current?.getEditor?.();
    if (!quill) return;
    registerResizableImage(quill.constructor);

    // Matcher: preserva width/align ao recarregar/colar HTML de imagens.
    try {
      quill.clipboard.addMatcher(Node.ELEMENT_NODE, (node, delta) => {
        if (!node || node.tagName !== "IMG") return delta;
        const ops = delta && delta.ops;
        const imgOp = ops && ops.find((op) => op.insert && typeof op.insert === "object" && op.insert.image);
        if (imgOp) {
          const w = node.getAttribute("width") || (node.style.width || "").replace(/px$/, "");
          const al = node.style.float;
          imgOp.attributes = imgOp.attributes || {};
          if (w) imgOp.attributes.width = w;
          if (al && al !== "none") imgOp.attributes.align = al;
        }
        return delta;
      });
    } catch {}

    const root = quill.root;
    let selectedImg = null;
    let overlay = null;

    const removeOverlay = () => {
      if (overlay) { overlay.remove(); overlay = null; }
      selectedImg = null;
    };
    const positionOverlay = () => {
      if (!selectedImg || !overlay || !wrapperRef.current) return;
      const wRect = wrapperRef.current.getBoundingClientRect();
      const r = selectedImg.getBoundingClientRect();
      overlay.style.left = (r.left - wRect.left) + "px";
      overlay.style.top = (r.top - wRect.top) + "px";
      overlay.style.width = r.width + "px";
      overlay.style.height = r.height + "px";
    };
    const findImgIndex = (img) => {
      try {
        const delta = quill.getContents();
        let idx = 0;
        for (const op of delta.ops) {
          if (op.insert && typeof op.insert === "object" && op.insert.image) {
            const [leaf] = quill.getLeaf(idx);
            if (leaf && leaf.domNode === img) return idx;
          }
          idx += typeof op.insert === "string" ? op.insert.length : 1;
        }
      } catch {}
      return -1;
    };
    const persistImg = () => {
      const w = Math.round(selectedImg.getBoundingClientRect().width);
      selectedImg.setAttribute("width", w);
      onChangeRef.current?.(quill.root.innerHTML);
    };
    const deleteImage = () => {
      if (!selectedImg) return;
      const idx = findImgIndex(selectedImg);
      if (idx >= 0) quill.deleteText(idx, 1);
      else selectedImg.remove();
      removeOverlay();
      onChangeRef.current?.(quill.root.innerHTML);
    };
    const applyAlign = (val) => {
      if (!selectedImg) return;
      if (val === "none") { selectedImg.style.float = ""; selectedImg.style.margin = ""; }
      else { selectedImg.style.float = val; selectedImg.style.margin = val === "right" ? "0 0 8px 12px" : "0 12px 8px 0"; }
      onChangeRef.current?.(quill.root.innerHTML);
    };
    const ensureOverlay = () => {
      if (overlay || !wrapperRef.current) return;
      overlay = document.createElement("div");
      overlay.className = "ql-img-resize";
      ["se", "sw", "ne", "nw"].forEach((corner) => {
        const h = document.createElement("div");
        h.className = "ql-img-handle ql-" + corner;
        h.addEventListener("mousedown", (ev) => startDrag(ev, corner));
        overlay.appendChild(h);
      });
      const alignBar = document.createElement("div");
      alignBar.className = "ql-img-align";
      [["left", "⬅"], ["none", "▬"], ["right", "➡"]].forEach(([val, icon]) => {
        const b = document.createElement("div");
        b.className = "ql-img-align-btn";
        b.textContent = icon;
        b.title = val === "left" ? "Alinhar à esquerda (lado a lado)" : val === "right" ? "Alinhar à direita" : "Normal";
        b.addEventListener("mousedown", (ev) => { ev.preventDefault(); ev.stopPropagation(); applyAlign(val); });
        alignBar.appendChild(b);
      });
      overlay.appendChild(alignBar);
      const del = document.createElement("div");
      del.className = "ql-img-delete";
      del.textContent = "×";
      del.title = "Excluir imagem";
      del.addEventListener("mousedown", (ev) => { ev.preventDefault(); ev.stopPropagation(); deleteImage(); });
      overlay.appendChild(del);
      wrapperRef.current.appendChild(overlay);
    };
    const startDrag = (ev, corner) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (!selectedImg) return;
      const startX = ev.clientX;
      const startW = selectedImg.getBoundingClientRect().width;
      const onMove = (m) => {
        let dx = m.clientX - startX;
        if (corner === "nw" || corner === "sw") dx = -dx;
        const newW = Math.max(40, Math.round(startW + dx));
        selectedImg.style.width = newW + "px";
        selectedImg.style.height = "auto";
        positionOverlay();
      };
      const onUp = () => {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        persistImg();
      };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    };
    const onClick = (e) => {
      const t = e.target;
      if (t && t.tagName === "IMG" && root.contains(t)) {
        selectedImg = t;
        ensureOverlay();
        positionOverlay();
      } else if (overlay && !overlay.contains(t)) {
        removeOverlay();
      }
    };
    const onKeyDown = (e) => {
      if (!selectedImg) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteImage();
      }
    };
    root.addEventListener("click", onClick, true);
    root.addEventListener("keydown", onKeyDown);
    root.addEventListener("scroll", positionOverlay, true);
    window.addEventListener("resize", positionOverlay);
    return () => {
      root.removeEventListener("click", onClick, true);
      root.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("scroll", positionOverlay, true);
      window.removeEventListener("resize", positionOverlay);
      removeOverlay();
    };
  }, []);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline"],
          [{ list: "bullet" }, { list: "ordered" }],
          [{ align: [] }],
          ["link", "image"],
          ["table-insert", "row-below", "col-right", "del-row", "del-col", "cell-color"],
          ["clean"],
        ],
        handlers: {
          image: insertImage,
          "table-insert": insertTable,
          "row-below": () => insertRow(true),
          "col-right": () => insertCol(true),
          "del-row": deleteRow,
          "del-col": deleteCol,
          "cell-color": cellColor,
        },
      },
      clipboard: { matchVisual: false },
    }),
    [insertImage, insertTable, insertRow, insertCol, deleteRow, deleteCol, cellColor]
  );

  return (
    <div className={className} ref={wrapperRef} onPaste={onPaste} onDrop={onDrop} style={{ position: "relative" }}>
      <ReactQuill ref={quillRef} theme="snow" value={value} onChange={onChange} modules={modules} />
    </div>
  );
}