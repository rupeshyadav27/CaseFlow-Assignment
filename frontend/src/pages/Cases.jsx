import React from 'react';
import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Upload, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const statuses = ['', 'New', 'Assigned', 'In Progress', 'Submitted', 'Cleared', 'Discrepant'];
const maxFileSize = 10 * 1024 * 1024;
const acceptedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

export default function Cases() {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState({});
  const [documentCounts, setDocumentCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState('');
  const [savingStatusId, setSavingStatusId] = useState('');
  const [error, setError] = useState('');

  async function loadCases() {
    try {
      setLoading(true);
      const { data } = await api.get('/cases', { params: { search, status } });
      const loadedCases = data.data.cases;
      setCases(loadedCases);
      if (user.role === 'agent') {
        const documentResults = await Promise.all(loadedCases
          .filter((caseItem) => caseItem.status === 'In Progress')
          .map(async (caseItem) => {
            try {
              const documentResponse = await api.get('/documents', { params: { caseId: caseItem._id } });
              return [caseItem._id, documentResponse.data.data.documents.length];
            } catch {
              return [caseItem._id, 0];
            }
          }));
        setDocumentCounts(Object.fromEntries(documentResults));
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load cases');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCases(); }, [search, status]);

  function chooseFile(caseId, event) {
    const file = event.target.files?.[0];
    setError('');
    if (!file) return;
    if (!acceptedTypes.includes(file.type)) {
      setError('Only PDF, JPG, PNG, and WEBP files are allowed');
      event.target.value = '';
      return;
    }
    if (file.size > maxFileSize) {
      setError('File size cannot exceed 10MB');
      event.target.value = '';
      return;
    }
    setSelectedFiles((current) => ({ ...current, [caseId]: file }));
  }

  async function uploadDocument(caseId) {
    const file = selectedFiles[caseId];
    if (!file) return;
    try {
      setUploadingId(caseId);
      setError('');
      const formData = new FormData();
      formData.append('caseId', caseId);
      formData.append('file', file);
      await api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSelectedFiles((current) => ({ ...current, [caseId]: null }));
      setDocumentCounts((current) => ({ ...current, [caseId]: (current[caseId] || 0) + 1 }));
      await loadCases();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not upload document');
    } finally {
      setUploadingId('');
    }
  }

  function nextStatuses(caseId, caseStatus) {
    if (user.role !== 'agent') return [];
    if (caseStatus === 'Assigned') return ['In Progress'];
    if (caseStatus === 'In Progress' && documentCounts[caseId] > 0) return ['Submitted'];
    return [];
  }

  async function updateStatus(caseId, nextStatus) {
    if (!nextStatus) return;
    try {
      setSavingStatusId(caseId);
      setError('');
      await api.patch(`/cases/${caseId}/status`, { status: nextStatus });
      await loadCases();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update status');
    } finally {
      setSavingStatusId('');
    }
  }

  return <section className="page"><header className="page-header"><div><p className="eyebrow">Work queue</p><h1>Cases</h1><p className="muted">Search, review, and move work forward.</p></div></header><div className="toolbar"><label className="search-box"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search clients, subjects, or types" /></label><button className={`secondary-button ${filtersOpen ? 'active-control' : ''}`} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={17} /> Filters</button></div>{filtersOpen && <div className="filter-panel"><label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}>{statuses.map((item) => <option value={item} key={item}>{item || 'All statuses'}</option>)}</select></label><button className="secondary-button" onClick={() => setStatus('')}>Clear filter</button></div>}{error && <div className="form-error">{error}</div>}<div className="table-wrap"><table><thead><tr><th>Client / subject</th><th>Type</th><th>Status</th><th>Due date</th><th>Owner</th><th>Actions</th></tr></thead><tbody>{loading ? <tr><td colSpan="6" className="empty">Loading cases...</td></tr> : cases.length === 0 ? <tr><td colSpan="6" className="empty">No cases match this search.</td></tr> : cases.map((caseItem) => { const isAssignedAgent = user.role === 'agent' && String(caseItem.assignedTo?._id) === String(user.id); const availableStatuses = nextStatuses(caseItem._id, caseItem.status); const canUpload = isAssignedAgent && caseItem.status === 'In Progress'; const canAssign = user.role === 'manager' && caseItem.status === 'New'; return <tr key={caseItem._id}><td><Link className="case-link" to={`/cases/${caseItem._id}`}><strong>{caseItem.clientName}</strong><span>{caseItem.subjectName}</span></Link></td><td>{caseItem.caseType}</td><td><span className={`pill ${caseItem.status.toLowerCase().replaceAll(' ', '-')}`}>{caseItem.status}</span></td><td>{new Date(caseItem.dueDate).toLocaleDateString()}</td><td>{caseItem.assignedTo?.name || <span className="unassigned-owner"><UserPlus size={15} /> Unassigned</span>}</td><td><div className="table-actions">{canAssign && <Link className="assign-agent-button" to={`/cases/${caseItem._id}#assignment`} aria-label={`Assign ${caseItem.clientName} case to an agent`}><UserPlus size={16} /> Assign agent</Link>}{canUpload && <><label className="table-upload"><Upload size={15} />{selectedFiles[caseItem._id] ? 'File selected' : 'Choose file'}<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(caseItem._id, event)} /></label><button className="table-action-button" disabled={!selectedFiles[caseItem._id] || uploadingId === caseItem._id} onClick={() => uploadDocument(caseItem._id)}>{uploadingId === caseItem._id ? 'Uploading...' : 'Upload'}</button></>}{availableStatuses.length > 0 && <select className="table-status-select" value="" disabled={savingStatusId === caseItem._id} onChange={(event) => updateStatus(caseItem._id, event.target.value)}><option value="">Update status</option>{availableStatuses.map((nextStatus) => <option key={nextStatus}>{nextStatus}</option>)}</select>}</div></td></tr>; })}</tbody></table></div></section>;
}
