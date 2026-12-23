import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/context'
import { ContractForm } from '../components/ContractForm'
import { DocumentPreview } from '../components/DocumentPreview'
import { LimitNotice } from '../components/LimitNotice'
import { inputClass, labelClass, linkClass } from '../components/ui'
import { Skeleton } from '../components/Skeleton'
import { useLanguage } from '../i18n/useLanguage'
import { createContract, isAtContractLimit } from '../lib/contracts'
import { supabase } from '../lib/supabase'
import type { ContractInput, DocumentRow } from '../lib/types'

type DocumentOption = Pick<DocumentRow, 'id' | 'original_name' | 'storage_path' | 'mime_type'>

/** Manual contract entry. notice_deadline is computed by the database on save. */
export function NewContractPage() {
  const { session } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [documents, setDocuments] = useState<DocumentOption[]>([])
  const [documentId, setDocumentId] = useState(params.get('document') ?? '')
  const [atLimit, setAtLimit] = useState<boolean | null>(null)

  useEffect(() => {
    isAtContractLimit().then(setAtLimit, () => setAtLimit(false))
    supabase
      .from('documents')
      .select('id, original_name, storage_path, mime_type')
      .order('created_at', { ascending: false })
      .then(({ data }) => setDocuments(data ?? []))
  }, [])

  const selectedDocument = documents.find((doc) => doc.id === documentId)

  async function handleSave(input: ContractInput) {
    if (!session) throw new Error('Not signed in')
    await createContract(session.user.id, input, documentId || null)
    if (documentId) {
      await supabase.from('documents').update({ status: 'confirmed' }).eq('id', documentId)
    }
    navigate('/')
  }

  if (atLimit === null) return <Skeleton />
  if (atLimit) return <div><LimitNotice /></div>

  const form = (
    <ContractForm
      onSave={handleSave}
      before={documents.length > 0 && (
        <label className={labelClass}>
          {t.form.document}
          <select value={documentId} onChange={(e) => setDocumentId(e.target.value)} className={inputClass}>
            <option value="">{t.form.noDocument}</option>
            {documents.map((doc) => (
              <option key={doc.id} value={doc.id}>{doc.original_name ?? doc.id}</option>
            ))}
          </select>
        </label>
      )}
    />
  )

  // One layout for both cases, so picking a document does not clear the form.
  return (
    <section className={selectedDocument ? 'lg:mx-[calc(50%-min(50vw,36rem))] lg:px-6' : ''}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-ink-950">{t.form.title}</h1>
        {!selectedDocument && <Link to="/upload" className={`${linkClass} text-sm`}>{t.contracts.upload}</Link>}
      </div>
      <div className={selectedDocument ? 'grid items-start gap-8 lg:grid-cols-2' : ''}>
        {selectedDocument && (
          <div key="document" className="lg:sticky lg:top-4">
            <DocumentPreview storagePath={selectedDocument.storage_path} mimeType={selectedDocument.mime_type} />
          </div>
        )}
        <div key="form">{form}</div>
      </div>
    </section>
  )
}
