import { useEffect, useRef, useState } from 'react'
import { FileText, Upload, Eye, Wand2, X } from 'lucide-react'
import toast from 'react-hot-toast'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.md']

export default function Documents() {
  const [progress, setProgress] = useState(0)
  const [uploadedName, setUploadedName] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const intervalRef = useRef<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current)
      }
    }
  }, [])

  const simulateGenerate = () => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current)
    setProgress(15)
    intervalRef.current = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          if (intervalRef.current !== null) window.clearInterval(intervalRef.current)
          toast.success('Template document generated!')
          return 100
        }
        return p + 17
      })
    }, 180)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const lower = file.name.toLowerCase()
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext))
    if (!validExt) {
      toast.error('Unsupported file type. Allowed: PDF, DOCX, TXT, MD.')
      return
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error('File exceeds 5MB limit.')
      return
    }
    setUploadedName(file.name)
    toast.success(`Template "${file.name}" attached.`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text)]">
          Document Templates
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Upload standard legal templates and automate contract generation.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-4">
          <div className="font-bold text-[var(--text)] flex items-center gap-2">
            <Upload size={17} className="text-[var(--accent)]" /> Upload Template
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-[var(--border-strong)] rounded-2xl p-8 text-center hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <FileText size={28} className="mx-auto text-[var(--accent)] mb-2" />
            <div className="text-sm font-semibold text-[var(--text)]">
              {uploadedName ? `Selected: ${uploadedName}` : 'Click to upload a template'}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">
              PDF, DOCX, TXT, or MD (max 5 MB)
            </div>
          </button>
        </div>

        <div className="surface-card p-6 space-y-4">
          <div className="font-bold text-[var(--text)] flex items-center gap-2">
            <Wand2 size={17} className="text-[var(--ai-accent)]" /> Auto-Generate Contract
          </div>
          <p className="text-[var(--text-muted)] text-sm">
            Generate standardized purchase agreements and property inspection packets.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary text-xs px-5" onClick={simulateGenerate}>
              Generate Packet
            </button>
            <button type="button" className="btn-outline text-xs px-5" onClick={() => setPreviewOpen(true)}>
              <Eye size={14} /> Preview
            </button>
          </div>
          <div className="space-y-1.5">
            <div className="w-full h-2.5 rounded-full bg-[var(--surface-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
                style={{ width: `${Math.min(100, progress)}%` }}
              />
            </div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              {Math.min(100, progress)}% complete
            </div>
          </div>
        </div>
      </div>

      {previewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl dropdown-card p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[var(--text)]">Template Preview</h2>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--overlay-hover)] cursor-pointer"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text)] whitespace-pre-wrap leading-relaxed">
              {`STANDARD PURCHASE AGREEMENT\n\nTemplate: ${uploadedName || 'Default Executive Agreement'}\nStatus: Ready for AI Field Population & E-Signature`}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
