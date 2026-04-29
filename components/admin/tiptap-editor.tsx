/**
 * components/admin/tiptap-editor.tsx
 * TipTap v3 Rich Text Editör — Sharp Light Mode
 */
"use client";

import { useEffect, useCallback } from "react";
import { EditorProvider, useCurrentEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold, Italic, Underline as UnderlineIcon,
  Heading2, Heading3, List, ListOrdered,
  Quote, ImageIcon, Link2, AlignLeft, AlignCenter,
  Undo, Redo, Minus,
} from "lucide-react";

/* ── Araç Çubuğu ─────────────────────────────────────── */
function Toolbar() {
  const { editor } = useCurrentEditor();
  if (!editor) return null;

  const btn = (
    active: boolean,
    onClick: () => void,
    icon: React.ReactNode,
    title: string,
    disabled = false
  ) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`
        p-1.5 transition-colors rounded-sm
        ${active
          ? "bg-gray-900 text-white"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"}
        ${disabled ? "opacity-30 cursor-not-allowed" : ""}
      `}
    >
      {icon}
    </button>
  );

  const addImage = () => {
    const url = prompt("Görsel URL'sini girin:");
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const setLink = () => {
    const prev = editor.getAttributes("link").href;
    const url  = prompt("Bağlantı URL:", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().unsetLink().run();
    } else {
      editor.chain().focus().setLink({ href: url, target: "_blank" }).run();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-gray-200 bg-gray-50">
      {/* Geri/İleri */}
      {btn(!editor.can().undo(), () => editor.chain().focus().undo().run(), <Undo size={15} />, "Geri Al", !editor.can().undo())}
      {btn(!editor.can().redo(), () => editor.chain().focus().redo().run(), <Redo size={15} />, "İleri Al", !editor.can().redo())}

      <div className="w-px h-5 bg-gray-200 mx-1" />

      {/* Biçimlendirme */}
      {btn(editor.isActive("bold"),      () => editor.chain().focus().toggleBold().run(),      <Bold size={15} />,          "Kalın (Ctrl+B)")}
      {btn(editor.isActive("italic"),    () => editor.chain().focus().toggleItalic().run(),    <Italic size={15} />,        "İtalik (Ctrl+I)")}
      {btn(editor.isActive("underline"), () => editor.chain().focus().toggleUnderline().run(), <UnderlineIcon size={15} />, "Altı Çizili")}

      <div className="w-px h-5 bg-gray-200 mx-1" />

      {/* Başlıklar */}
      {btn(
        editor.isActive("heading", { level: 2 }),
        () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        <Heading2 size={15} />, "Başlık 2"
      )}
      {btn(
        editor.isActive("heading", { level: 3 }),
        () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
        <Heading3 size={15} />, "Başlık 3"
      )}

      <div className="w-px h-5 bg-gray-200 mx-1" />

      {/* Listeler */}
      {btn(editor.isActive("bulletList"),  () => editor.chain().focus().toggleBulletList().run(),  <List size={15} />,        "Madde Listesi")}
      {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), <ListOrdered size={15} />, "Sıralı Liste")}

      <div className="w-px h-5 bg-gray-200 mx-1" />

      {/* Alıntı ve Ayırıcı */}
      {btn(editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), <Quote size={15} />, "Alıntı")}
      {btn(false, () => editor.chain().focus().setHorizontalRule().run(), <Minus size={15} />, "Yatay Çizgi")}

      <div className="w-px h-5 bg-gray-200 mx-1" />

      {/* Hizalama */}
      {btn(editor.isActive({ textAlign: "left" }),   () => editor.chain().focus().setTextAlign("left").run(),   <AlignLeft size={15} />,   "Sola Hizala")}
      {btn(editor.isActive({ textAlign: "center" }), () => editor.chain().focus().setTextAlign("center").run(), <AlignCenter size={15} />, "Ortala")}

      <div className="w-px h-5 bg-gray-200 mx-1" />

      {/* Medya & Link */}
      {btn(editor.isActive("link"),  setLink,    <Link2 size={15} />,    "Bağlantı Ekle")}
      {btn(false,                     addImage,   <ImageIcon size={15} />, "Görsel URL Ekle")}
    </div>
  );
}

/* ── Karakter Sayacı ─────────────────────────────────── */
function CharCount() {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  const chars = editor.getText().length;
  const words = editor.getText().split(/\s+/).filter(Boolean).length;
  return (
    <div className="px-3 py-1.5 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-3 text-[11px] text-gray-400">
      <span>{words} kelime</span>
      <span>{chars} karakter</span>
    </div>
  );
}

/* ── İçerik Senkronizasyonu ──────────────────────────── */
function ContentSync({ onChange }: { onChange: (html: string) => void }) {
  const { editor } = useCurrentEditor();

  useEffect(() => {
    if (!editor) return;
    const handler = () => onChange(editor.getHTML());
    editor.on("update", handler);
    return () => { editor.off("update", handler); };
  }, [editor, onChange]);

  return null;
}

/* ── Ana Editör Bileşeni ─────────────────────────────── */
const extensions = [
  StarterKit.configure({
    heading:      { levels: [2, 3, 4] },
    bulletList:   { keepMarks: true, keepAttributes: false },
    orderedList:  { keepMarks: true, keepAttributes: false },
  }),
  Underline,
  Image.configure({ inline: false, allowBase64: false }),
  Link.configure({ openOnClick: false, autolink: true }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Placeholder.configure({ placeholder: "Haber içeriğini buraya yazın…" }),
];

interface TipTapEditorProps {
  value:    string;
  onChange: (html: string) => void;
  minHeight?: number;
}

export function TipTapEditor({ value, onChange, minHeight = 400 }: TipTapEditorProps) {
  const stableOnChange = useCallback(onChange, [onChange]);

  return (
    <div className="border border-gray-300 bg-white focus-within:border-gray-400 transition-colors">
      <EditorProvider
        extensions={extensions}
        content={value}
        immediatelyRender={false}
        slotBefore={<Toolbar />}
        slotAfter={<CharCount />}
        editorProps={{
          attributes: {
            class: [
              "outline-none px-5 py-4 overflow-y-auto",
              /* Prose stilleri */
              "prose prose-sm max-w-none",
              "prose-headings:font-black prose-headings:text-gray-900",
              "prose-p:text-gray-800 prose-p:leading-[1.8] prose-p:text-[15px]",
              "prose-a:text-[#c0001e] prose-a:no-underline hover:prose-a:underline",
              "prose-blockquote:border-l-4 prose-blockquote:border-[#c0001e]",
              "prose-blockquote:bg-red-50 prose-blockquote:py-2 prose-blockquote:px-4",
              "prose-blockquote:not-italic prose-blockquote:text-gray-700",
              "prose-img:rounded prose-img:max-w-full prose-img:shadow-sm",
              "prose-strong:text-gray-900 prose-strong:font-black",
              "prose-ul:list-disc prose-ol:list-decimal",
              "[&_.is-editor-empty::before]:text-gray-400 [&_.is-editor-empty::before]:content-[attr(data-placeholder)] [&_.is-editor-empty::before]:float-left [&_.is-editor-empty::before]:pointer-events-none [&_.is-editor-empty::before]:h-0",
            ].join(" "),
            style: `min-height: ${minHeight}px`,
          },
        }}
      >
        <ContentSync onChange={stableOnChange} />
      </EditorProvider>
    </div>
  );
}
