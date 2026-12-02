import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wand2, Copy, Share, Target, FileText, CheckCircle, RefreshCw, Eye } from 'lucide-react'
import { AI_ASSISTANT_NAME } from '../../shared/config'
import toast from 'react-hot-toast'

const adTemplates = {
  facebook: [
    'STUNNING {propertyType} IN {location}\n\nExperience modern architectural living designed for {audience}.\n\n{description}\n\nSchedule a private tour today.',
  ],
  instagram: [
    'New Listing Alert · {location}\n\nDesigned for {audience}. {description}\n\nTap the link in bio for multi-currency pricing & private tour times.',
  ],
  website: [
    'Featured Property Showcase — {location}\n\nThis {propertyType} pairs smart automation with timeless craft for {audience}.\n\nHighlights: {description}',
  ],
}

const platforms = [
  { id: 'facebook', name: 'Facebook' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'website', name: 'Web Portal' },
]

const audiences = ['First-time buyers', 'Young professionals', 'Growing families', 'Global investors']

export default function AgentMarketing() {
  const [formData, setFormData] = useState({
    propertyName: 'Banana Island Waterfront Villa',
    propertyType: 'Villa',
    location: 'Ikoyi, Lagos',
    description: 'Infinity lagoon pool, brise-soleil privacy screens, floor-to-ceiling low-E glass.',
    audience: 'Global investors',
    platform: 'instagram',
  })
  const [generatedAd, setGeneratedAd] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [copiedAd, setCopiedAd] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const generateAd = async () => {
    if (!formData.propertyName.trim() || !formData.location.trim()) {
      toast.error('Please enter property name and location.')
      return
    }
    setIsGenerating(true)
    setGeneratedAd('')
    await new Promise((r) => setTimeout(r, 600))
    const list = adTemplates[formData.platform as keyof typeof adTemplates]
    const output = list[0]
      .replace(/{propertyType}/g, formData.propertyType)
      .replace(/{location}/g, formData.location)
      .replace(/{audience}/g, formData.audience.toLowerCase())
      .replace(/{description}/g, formData.description || 'Modern amenities and smart design')
    setGeneratedAd(output)
    setIsGenerating(false)
    toast.success('AI ad copy generated')
  }

  const copyToClipboard = async () => {
    if (!generatedAd) return
    try {
      await navigator.clipboard.writeText(generatedAd)
      setCopiedAd(true)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopiedAd(false), 2000)
    } catch {
      toast.error('Clipboard unavailable')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)] flex items-center gap-2">
            <Wand2 className="text-[var(--accent)]" size={26} />
            AI Marketing Studio
          </h1>
          <p className="text-sm text-[var(--text-muted)]">Generate high-converting listing copy with {AI_ASSISTANT_NAME}.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-4">
          <h2 className="font-bold text-[var(--text)] flex items-center gap-2">
            <Target size={17} className="text-[var(--accent)]" /> Listing Brief
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Property Name *</label>
              <input
                value={formData.propertyName}
                onChange={(e) => setFormData({ ...formData, propertyName: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Location *</label>
              <input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Property Type</label>
              <select
                value={formData.propertyType}
                onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
              >
                <option value="Villa">Villa</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Duplex">Duplex</option>
                <option value="Residence">Residence</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Target Audience</label>
              <select
                value={formData.audience}
                onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
              >
                {audiences.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Key Highlights</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] resize-none"
            />
          </div>

          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Channel</div>
            <div className="grid grid-cols-3 gap-2">
              {platforms.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, platform: p.id })}
                  className={`py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    formData.platform === p.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)]'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <button type="button" onClick={() => void generateAd()} disabled={isGenerating} className="w-full btn-primary text-sm">
            {isGenerating ? <RefreshCw size={16} className="animate-spin" /> : <Wand2 size={16} />}
            {isGenerating ? 'Drafting Copy...' : 'Generate AI Ad Copy'}
          </button>
        </div>

        {/* Output */}
        <div className="surface-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[var(--text)] flex items-center gap-2">
                <FileText size={17} className="text-[var(--ai-accent)]" /> Generated Output
              </h2>
              {generatedAd && (
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="btn-outline text-xs px-3 py-1.5 min-h-[34px]"
                >
                  <Eye size={13} /> Preview
                </button>
              )}
            </div>
            <div className="min-h-[220px] p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] whitespace-pre-wrap leading-relaxed">
              {generatedAd || 'Complete the brief and click Generate AI Ad Copy to craft tailored campaign copy.'}
            </div>
          </div>

          {generatedAd && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
              <button type="button" onClick={() => void copyToClipboard()} className="btn-outline text-xs px-4 py-2 min-h-[38px]">
                {copiedAd ? <CheckCircle size={14} /> : <Copy size={14} />}
                {copiedAd ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => toast.success(`Queued for ${formData.platform} publishing`)}
                className="btn-primary text-xs px-4 py-2 min-h-[38px]"
              >
                <Share size={14} /> Publish Draft
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showPreview && generatedAd && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl dropdown-card p-6 space-y-4"
            >
              <h3 className="font-bold text-[var(--text)]">Channel Preview ({formData.platform})</h3>
              <div className="p-4 rounded-xl bg-[var(--surface-muted)] text-sm text-[var(--text)] whitespace-pre-wrap">
                {generatedAd}
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={() => setShowPreview(false)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
