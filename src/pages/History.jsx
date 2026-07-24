import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Footer from '../components/Footer'
import { Button, Loader, Toast, Modal, Input } from '../components/ui'
import { getAnalyses, deleteAnalysis, updateAnalysis } from '../utils/api'

function History() {
  const navigate = useNavigate()
  const [analyses, setAnalyses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editTarget, setEditTarget] = useState(null)
  const [editResponse, setEditResponse] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const showToast = (message, type = 'success') => {
    setToast({ visible: false, message: '', type })
    setTimeout(() => setToast({ visible: true, message, type }), 50)
  }

  const fetchAnalyses = async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true)
    else setIsLoading(true)
    try {
      const data = await getAnalyses()
      setAnalyses(data)
    } catch (err) {
      showToast('Could not load saved analyses from server', 'error')
    }
    if (isRefresh) setIsRefreshing(false)
    else setIsLoading(false)
  }

  useEffect(() => {
    fetchAnalyses()
  }, [])

  const handleDeleteConfirm = async () => {
    try {
      await deleteAnalysis(deleteTarget)
      setAnalyses(analyses.filter(a => a._id !== deleteTarget))
      showToast('Analysis deleted', 'success')
    } catch (err) {
      showToast('Failed to delete analysis', 'error')
    }
    setDeleteTarget(null)
  }

  const handleEditOpen = (a) => {
    setEditTarget(a._id)
    setEditResponse(a.response)
  }

  const handleEditSave = async () => {
    if (!editResponse.trim()) {
      showToast('Response cannot be empty', 'error')
      return
    }
    setIsSaving(true)
    try {
      const updated = await updateAnalysis(editTarget, { response: editResponse })
      setAnalyses(analyses.map(a => a._id === editTarget ? updated : a))
      showToast('Response updated successfully', 'success')
      setEditTarget(null)
    } catch (err) {
      showToast('Failed to update response', 'error')
    }
    setIsSaving(false)
  }

  const sentimentStyles = {
    Positive: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300',
    Neutral: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300',
    Negative: 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4ef] dark:bg-stone-900">
      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 w-full">
        <div className="flex items-start justify-between mb-10">
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#e8682a' }}>
              Saved History
            </span>
            <h1 className="text-4xl font-bold mt-1 mb-2 text-[#1a1a1a] dark:text-white">
              Past Analyses
            </h1>
            <p className="text-sm text-[#8a7a6a] dark:text-stone-400">
              Reviews saved from the dashboard, fetched live from the backend API.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => fetchAnalyses(true)} disabled={isRefreshing}>
            {isRefreshing ? 'Refreshing...' : '🔄 Refresh'}
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader variant="spinner" size="lg" />
          </div>
        ) : analyses.length === 0 ? (
          <div className="bg-white dark:bg-stone-800 rounded-2xl border border-[#e8e0d4] dark:border-stone-700 p-16 text-center">
            <div className="text-4xl mb-4">📭</div>
            <h3 className="text-lg font-semibold text-[#1a1a1a] dark:text-white mb-2">No saved analyses yet</h3>
            <p className="text-sm text-[#8a7a6a] dark:text-stone-400 mb-6">
              Go to the Dashboard, analyze a guest review, and click Save to see it here.
            </p>
            <Button variant="primary" size="sm" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {analyses.map((a) => (
              <div key={a._id} className="bg-white dark:bg-stone-800 rounded-2xl border border-[#e8e0d4] dark:border-stone-700 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-[#1a1a1a] dark:text-stone-200 mb-3">{a.review}</p>
                    <div className="flex gap-2 mb-3 flex-wrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${sentimentStyles[a.sentiment] || ''}`}>
                        {a.sentiment}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-300">
                        {a.theme}
                      </span>
                    </div>
                    <p className="text-sm italic text-[#6a5a4a] dark:text-stone-400">"{a.response}"</p>
                    <p className="text-xs mt-2 text-[#8a7a6a] dark:text-stone-500">
                      Saved {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button variant="outline" size="sm" onClick={() => handleEditOpen(a)}>
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteTarget(a._id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Analysis">
        <p className="mb-4">Are you sure you want to delete this analysis? This action cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="primary" size="sm" onClick={handleDeleteConfirm}>Yes, delete</Button>
          <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>Cancel</Button>
        </div>
      </Modal>

      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Suggested Response">
        <div className="space-y-4">
          <p className="text-sm text-[#8a7a6a] dark:text-stone-400">
            Edit the AI-generated management response for this review.
          </p>
          <Input
            label="Suggested Response"
            type="text"
            placeholder="Enter updated response..."
            value={editResponse}
            onChange={(e) => setEditResponse(e.target.value)}
          />
          <div className="flex gap-3">
            <Button variant="primary" size="sm" onClick={handleEditSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save changes'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setEditTarget(null)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.visible}
        onDismiss={() => setToast({ ...toast, visible: false })}
      />
    </div>
  )
}

export default History