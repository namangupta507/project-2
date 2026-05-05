"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import { useEffect, useState } from "react"

interface Props {
    value: string
    onChange: (value: string) => void
}

export default function ContentEditor({ value, onChange }: Props) {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
        ],
        content: value,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML())
        },
    })

    // ✅ Keep editor in sync if value changes externally
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value)
        }
    }, [value, editor])

    if (!mounted || !editor) return null

    return (
        <div className="border rounded shadow-sm">

            {/* 🔥 TOOLBAR */}
            <div className="d-flex flex-wrap gap-2 p-2 border-bottom bg-light">

                <button
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={`btn btn-sm ${editor.isActive("bold") ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    B
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={`btn btn-sm ${editor.isActive("italic") ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    I
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    className={`btn btn-sm ${editor.isActive("underline") ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    U
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    className={`btn btn-sm ${editor.isActive("heading", { level: 1 }) ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    H1
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={`btn btn-sm ${editor.isActive("heading", { level: 2 }) ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    H2
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={`btn btn-sm ${editor.isActive("bulletList") ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    • List
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={`btn btn-sm ${editor.isActive("orderedList") ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    1. List
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={`btn btn-sm ${editor.isActive("blockquote") ? "btn-primary" : "btn-outline-secondary"}`}
                >
                    ❝
                </button>

                <button
                    onClick={() => editor.chain().focus().undo().run()}
                    className="btn btn-sm btn-outline-secondary"
                >
                    Undo
                </button>

                <button
                    onClick={() => editor.chain().focus().redo().run()}
                    className="btn btn-sm btn-outline-secondary"
                >
                    Redo
                </button>

            </div>

            {/* ✍️ EDITOR AREA */}
            <div className="p-3">
                <EditorContent editor={editor} />
            </div>

        </div>
    )
}
