import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, Trash2, Upload } from 'lucide-react';
import api from '../services/api';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = 'application/pdf,image/jpeg,image/png,image/webp';

export default function DocumentPanel({ caseId, canUpload, canDelete }) {
  const fileInputRef = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');

  async function loadDocuments() {
    try {
      setLoading(true);
      const { data } = await api.get('/documents', { params: { caseId } });
      setDocuments(data.data.documents);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load documents');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, [caseId]);

  function chooseFile(event) {
    const file = event.target.files?.[0];
    setError('');
    if (!file) return;
    if (!ACCEPTED_TYPES.split(',').includes(file.type)) {
      setError('Only PDF, JPG, PNG, and WEBP files are allowed');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File size cannot exceed 10MB');
      event.target.value = '';
      return;
    }
    setSelectedFile(file);
  }

  async function uploadFile(event) {
    event.preventDefault();
    if (!selectedFile) return;
    try {
      setWorking(true);
      setError('');
      const formData = new FormData();
      formData.append('caseId', caseId);
      formData.append('file', selectedFile);
      await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await loadDocuments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not upload document');
    } finally {
      setWorking(false);
    }
  }

  async function downloadDocument(document) {
    try {
      setWorking(true);
      const response = await api.get(`/documents/${document._id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.originalName;
      link.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not download document');
    } finally {
      setWorking(false);
    }
  }

  async function deleteDocument(documentId) {
    if (!window.confirm('Delete this document?')) return;
    try {
      setWorking(true);
      setError('');
      await api.delete(`/documents/${documentId}`);
      await loadDocuments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete document');
    } finally {
      setWorking(false);
    }
  }

  return <section className="documents-panel">
    <div className="section-heading document-heading">
      <div><p className="eyebrow">Case files</p><h2>Documents</h2></div>
      <FileText size={20} color="#7b9296" />
    </div>
    {canUpload && <form className="upload-form" onSubmit={uploadFile}>
      <input ref={fileInputRef} type="file" accept={ACCEPTED_TYPES} onChange={chooseFile} />
      <button className="secondary-button" type="submit" disabled={!selectedFile || working}><Upload size={17} />{working ? 'Uploading...' : 'Upload document'}</button>
      {selectedFile && <span className="file-selection">{selectedFile.name}</span>}
    </form>}
    {error && <div className="form-error">{error}</div>}
    {loading ? <p className="muted">Loading documents...</p> : documents.length === 0 ? <p className="muted">No documents uploaded yet.</p> : <div className="document-list">{documents.map((document) => <article className="document-row" key={document._id}><div className="document-meta"><FileText size={18} /><span><strong>{document.originalName}</strong><small>{(document.fileSize / 1024 / 1024).toFixed(2)} MB · Uploaded by {document.uploadedBy?.name || 'Unknown'}</small></span></div><div className="document-actions"><button className="icon-button" title="Download document" onClick={() => downloadDocument(document)} disabled={working}><Download size={17} /></button>{canDelete && <button className="icon-button danger-button" title="Delete document" onClick={() => deleteDocument(document._id)} disabled={working}><Trash2 size={17} /></button>}</div></article>)}</div>}
  </section>;
}
