'use client'

import { useState, useEffect, useRef } from 'react'
import styles from './page.module.css'

export default function Home() {
  const [content, setContent] = useState('')
  const [filename, setFilename] = useState('untitled.txt')
  const [fontSize, setFontSize] = useState(16)
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const words = content.trim().split(/\s+/).filter(word => word.length > 0).length
    const chars = content.length
    setWordCount(words)
    setCharCount(chars)
  }, [content])

  useEffect(() => {
    const savedContent = localStorage.getItem('editorContent')
    const savedFilename = localStorage.getItem('editorFilename')
    const savedFontSize = localStorage.getItem('editorFontSize')
    const savedDarkMode = localStorage.getItem('editorDarkMode')

    if (savedContent) setContent(savedContent)
    if (savedFilename) setFilename(savedFilename)
    if (savedFontSize) setFontSize(parseInt(savedFontSize))
    if (savedDarkMode) setIsDarkMode(savedDarkMode === 'true')
  }, [])

  useEffect(() => {
    localStorage.setItem('editorContent', content)
    localStorage.setItem('editorFilename', filename)
    localStorage.setItem('editorFontSize', fontSize.toString())
    localStorage.setItem('editorDarkMode', isDarkMode.toString())
  }, [content, filename, fontSize, isDarkMode])

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFilename(file.name)
      const reader = new FileReader()
      reader.onload = (event) => {
        setContent(event.target?.result as string)
      }
      reader.readAsText(file)
    }
  }

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all content?')) {
      setContent('')
      setFilename('untitled.txt')
    }
  }

  const applyFormat = (format: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end)

    let newText = ''
    let cursorOffset = 0

    switch (format) {
      case 'bold':
        newText = `**${selectedText}**`
        cursorOffset = 2
        break
      case 'italic':
        newText = `*${selectedText}*`
        cursorOffset = 1
        break
      case 'code':
        newText = `\`${selectedText}\``
        cursorOffset = 1
        break
      case 'heading':
        newText = `# ${selectedText}`
        cursorOffset = 2
        break
      case 'bullet':
        newText = `- ${selectedText}`
        cursorOffset = 2
        break
    }

    const newContent = content.substring(0, start) + newText + content.substring(end)
    setContent(newContent)

    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + cursorOffset, start + cursorOffset + selectedText.length)
    }, 0)
  }

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.dark : ''}`}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <input
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className={styles.filenameInput}
          />
        </div>

        <div className={styles.toolbarCenter}>
          <button onClick={() => applyFormat('bold')} className={styles.toolBtn} title="Bold">
            <strong>B</strong>
          </button>
          <button onClick={() => applyFormat('italic')} className={styles.toolBtn} title="Italic">
            <em>I</em>
          </button>
          <button onClick={() => applyFormat('code')} className={styles.toolBtn} title="Code">
            {'<>'}
          </button>
          <button onClick={() => applyFormat('heading')} className={styles.toolBtn} title="Heading">
            H
          </button>
          <button onClick={() => applyFormat('bullet')} className={styles.toolBtn} title="Bullet">
            •
          </button>
          <div className={styles.separator}></div>
          <label className={styles.fontSizeLabel}>
            Size:
            <input
              type="number"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value) || 16)}
              min="8"
              max="48"
              className={styles.fontSizeInput}
            />
          </label>
        </div>

        <div className={styles.toolbarRight}>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className={styles.btn} title="Toggle Dark Mode">
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <label className={styles.btn}>
            Open
            <input
              type="file"
              accept=".txt,.md,.js,.ts,.jsx,.tsx,.html,.css,.json"
              onChange={handleUpload}
              style={{ display: 'none' }}
            />
          </label>
          <button onClick={handleDownload} className={styles.btn}>
            Save
          </button>
          <button onClick={handleClear} className={styles.btnDanger}>
            Clear
          </button>
        </div>
      </div>

      <div className={styles.editorContainer}>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={styles.editor}
          style={{ fontSize: `${fontSize}px` }}
          placeholder="Start typing..."
          spellCheck={true}
        />
      </div>

      <div className={styles.statusBar}>
        <span>Words: {wordCount}</span>
        <span>Characters: {charCount}</span>
        <span>Lines: {content.split('\n').length}</span>
      </div>
    </div>
  )
}
