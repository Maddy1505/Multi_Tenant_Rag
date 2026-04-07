import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { documentsAPI, MOCK_DELAY } from '../services/api'
import toast from 'react-hot-toast'

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
}

const FILE_ICONS = {
  'application/pdf': { color: 'text-red-400', bg: 'bg-red-400/10', ext: 'PDF' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { color: 'text-blue-400', bg: 'bg-blue-400/10', ext: 'DOCX' },
  'text/plain': { color: 'text-ink-300', bg: 'bg-ink-300/10', ext: 'TXT' },
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UploadCard({ onUploadSuccess }) {
  const [files, setFiles] = useState([])

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) {
      toast.error(`${rejected.length} file(s) rejected. Only PDF, DOCX, TXT allowed.`)
    }
    const newFiles = accepted.map(f => ({
      file: f,
      id: Math.random().toString(36).slice(2),
      status: 'pending',
      progress: 0,
      error: null,
    }))
    setFiles(prev => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: 50 * 1024 * 1024,
    multiple: true,
  })

  const uploadFile = async (fileItem) => {
    setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'uploading', progress: 0 } : f))
    try {
      const formData = new FormData()
      formData.append('file', fileItem.file)
      // Mock: simulate upload
      await MOCK_DELAY(1500)
      // Real: await documentsAPI.upload(formData, (p) => { setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, progress: p } : f)) })
      setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'done', progress: 100 } : f))
      toast.success(`${fileItem.file.name} uploaded successfully!`)
      onUploadSuccess?.()
    } catch (err) {
      const msg = err?.response?.data?.message || 'Upload failed'
      setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'error', error: msg } : f))
      toast.error(msg)
    }
  }

  const removeFile = (id) => setFiles(prev => prev.filter(f => f.id !== id))

  const uploadAll = () => files.filter(f => f.status === 'pending').forEach(uploadFile)

  const hasPending = files.some(f => f.status === 'pending')

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-ink-100 font-display font-semibold">Upload Documents</h3>
        <span className="tag bg-ink-800 text-ink-400">PDF · DOCX · TXT</span>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200
          ${isDragActive && !isDragReject ? 'border-volt-400 bg-volt-400/5 scale-[1.01]' : ''}
          ${isDragReject ? 'border-red-400 bg-red-400/5' : ''}
          ${!isDragActive ? 'border-ink-600/50 hover:border-ink-500 hover:bg-ink-800/30' : ''}
        `}
      >
        <input {...getInputProps()} />
        <div className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-all ${
          isDragActive && !isDragReject ? 'bg-volt-400/20 border border-volt-400/40' : 'bg-ink-800 border border-ink-700'
        }`}>
          <Upload size={24} className={isDragActive && !isDragReject ? 'text-volt-400' : 'text-ink-400'} />
        </div>
        {isDragReject ? (
          <p className="text-red-400 font-medium">Invalid file type</p>
        ) : isDragActive ? (
          <p className="text-volt-400 font-medium font-display">Drop to upload</p>
        ) : (
          <>
            <p className="text-ink-200 font-medium mb-1">Drag & drop files here</p>
            <p className="text-ink-500 text-sm">or <span className="text-volt-400 underline underline-offset-2">browse files</span></p>
            <p className="text-ink-600 text-xs mt-2">Max 50MB per file</p>
          </>
        )}
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((fileItem) => {
            const info = FILE_ICONS[fileItem.file.type] || { color: 'text-ink-400', bg: 'bg-ink-400/10', ext: '???' }
            return (
              <div key={fileItem.id} className="flex items-center gap-3 p-3 rounded-xl bg-ink-800/60 border border-ink-700/40 group">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${info.bg}`}>
                  <span className={`text-[10px] font-mono font-bold ${info.color}`}>{info.ext}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-ink-200 text-sm font-medium truncate">{fileItem.file.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-ink-500 text-xs">{formatBytes(fileItem.file.size)}</span>
                    {fileItem.status === 'uploading' && (
                      <>
                        <span className="text-ink-600">·</span>
                        <span className="text-volt-400 text-xs">{fileItem.progress}%</span>
                      </>
                    )}
                    {fileItem.status === 'error' && (
                      <span className="text-red-400 text-xs">{fileItem.error}</span>
                    )}
                  </div>
                  {fileItem.status === 'uploading' && (
                    <div className="h-1 bg-ink-700 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-volt-400 rounded-full transition-all duration-300"
                        style={{ width: `${fileItem.progress}%` }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {fileItem.status === 'pending' && (
                    <button
                      onClick={() => uploadFile(fileItem)}
                      className="px-3 py-1.5 rounded-lg bg-volt-400/15 text-volt-400 text-xs font-medium hover:bg-volt-400/25 transition-colors"
                    >
                      Upload
                    </button>
                  )}
                  {fileItem.status === 'uploading' && <Loader2 size={16} className="text-volt-400 animate-spin" />}
                  {fileItem.status === 'done' && <CheckCircle size={16} className="text-volt-400" />}
                  {fileItem.status === 'error' && <AlertCircle size={16} className="text-red-400" />}
                  {fileItem.status !== 'uploading' && (
                    <button
                      onClick={() => removeFile(fileItem.id)}
                      className="w-6 h-6 ml-1 rounded-md flex items-center justify-center text-ink-500 hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}

          {hasPending && (
            <button onClick={uploadAll} className="btn-primary w-full mt-2">
              Upload All Pending
            </button>
          )}
        </div>
      )}
    </div>
  )
}
