import { useCallback, useRef, useState } from 'react'
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react'

const ALLOWED_TYPES  = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_BYTES = 10 * 1024 * 1024

export default function ImageUploader({ onFile, file, previewUrl }) {
  const inputRef   = useRef(null)
  const [drag, setDrag] = useState(false)
  const [err,  setErr]  = useState('')

  const validate = useCallback((f) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      setErr('Please upload a JPG, PNG, or WEBP image.')
      return false
    }
    if (f.size > MAX_SIZE_BYTES) {
      setErr('Image exceeds the 10 MB size limit.')
      return false
    }
    setErr('')
    return true
  }, [])

  const handleFiles = useCallback((files) => {
    const f = files?.[0]
    if (!f) return
    if (validate(f)) onFile(f)
  }, [validate, onFile])

  const onInputChange = (e) => handleFiles(e.target.files)
  const onDrop = (e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files) }
  const onDragOver  = (e) => { e.preventDefault(); setDrag(true)  }
  const onDragLeave = ()  => setDrag(false)
  const clear = () => { onFile(null); setErr(''); if (inputRef.current) inputRef.current.value = '' }

  return (
    <div className="space-y-3">
      {!file ? (
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            drag ? 'border-teal-500 bg-teal-50' : 'border-slate-300 hover:border-teal-400 hover:bg-slate-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={onInputChange}
          />
          <UploadCloud className={`mx-auto w-10 h-10 mb-3 ${drag ? 'text-teal-500' : 'text-slate-400'}`} />
          <p className="text-sm font-semibold text-slate-700">Drop retinal fundus image here</p>
          <p className="text-xs text-slate-500 mt-1">or <span className="text-teal-700 underline">click to browse</span></p>
          <p className="text-xs text-slate-400 mt-2">JPG · PNG · WEBP — max 10 MB</p>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
          <img
            src={previewUrl}
            alt="Uploaded retinal fundus"
            className="w-full max-h-72 object-contain"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 px-3 py-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs text-white/90 truncate">
              <ImageIcon className="w-3.5 h-3.5 flex-shrink-0" />
              {file.name}
              <span className="text-white/60">· {(file.size / 1024).toFixed(0)} KB</span>
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); clear() }}
              className="ml-2 p-1 rounded-full bg-white/20 hover:bg-white/40 text-white transition flex-shrink-0"
              aria-label="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {err && (
        <p className="text-xs text-red-600 font-medium flex items-center gap-1">
          <span>⚠</span> {err}
        </p>
      )}
    </div>
  )
}
