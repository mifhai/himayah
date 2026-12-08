"use client";

import { useMemo } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  Heading,
  Italic,
  Link,
  List,
  Paragraph,
  Table,
  TableToolbar,
  Underline,
  type EditorConfig,
} from "ckeditor5";
import indonesian from "ckeditor5/translations/id.js";
import "ckeditor5/ckeditor5.css";
import "@/components/ui/rich-text-content.css";
import "@/components/form/rich-text-editor.css";

export interface RichTextEditorProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  /** Nama area tulis untuk pembaca layar */
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
}

const BASE_CONFIG: EditorConfig = {
  licenseKey: "GPL",
  language: "id",
  translations: [indonesian],
  plugins: [
    BlockQuote,
    Bold,
    Essentials,
    Heading,
    Italic,
    Link,
    List,
    Paragraph,
    Table,
    TableToolbar,
    Underline,
  ],
  toolbar: [
    "undo",
    "redo",
    "|",
    "heading",
    "|",
    "bold",
    "italic",
    "underline",
    "|",
    "link",
    "bulletedList",
    "numberedList",
    "blockQuote",
    "|",
    "insertTable",
  ],
  heading: {
    options: [
      { model: "paragraph", title: "Paragraf", class: "ck-heading_paragraph" },
      {
        model: "heading2",
        view: "h2",
        title: "Judul",
        class: "ck-heading_heading2",
      },
      {
        model: "heading3",
        view: "h3",
        title: "Subjudul",
        class: "ck-heading_heading3",
      },
    ],
  },
  link: { defaultProtocol: "https://" },
  table: { contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"] },
};

/** CKEditor 5 dengan isi berupa HTML. Pakai lewat `RichTextEditor` agar dimuat saat dibutuhkan. */
export function RichTextEditorCore({
  id,
  value,
  onChange,
  label,
  placeholder,
  disabled,
  invalid,
}: RichTextEditorProps) {
  const config = useMemo(
    () => ({ ...BASE_CONFIG, label, placeholder }),
    [label, placeholder]
  );

  return (
    <div id={id} className="rich-text-editor" data-invalid={invalid || undefined}>
      <CKEditor
        editor={ClassicEditor}
        config={config}
        data={value}
        disabled={disabled}
        onChange={(_, editor) => onChange(editor.getData())}
      />
    </div>
  );
}
