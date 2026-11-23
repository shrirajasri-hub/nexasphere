import { useState, useMemo } from 'react';
import {
  FileText, Search, Plus, Edit2, Trash2, ShieldCheck,
  FileCheck, AlertTriangle, X, CheckCircle2
} from 'lucide-react';
import './MastersCommon.css';

const INITIAL_DOC_TYPES = [
  {
    id: 1,
    code: 'DOC-PAN',
    title: 'Income Tax Permanent Account Number (PAN Card)',
    category: 'Statutory Identity',
    mandatory: true,
    allowedFormats: 'PDF, JPG, PNG',
    maxSizeMB: 5,
    verificationSLA: '24 Hours',
    status: 'Active'
  },
  {
    id: 2,
    code: 'DOC-AADHAAR',
    title: 'Aadhaar Card (Masked UID Proof)',
    category: 'Statutory Identity',
    mandatory: true,
    allowedFormats: 'PDF, JPG, PNG',
    maxSizeMB: 5,
    verificationSLA: '24 Hours',
    status: 'Active'
  },
  {
    id: 3,
    code: 'DOC-OFFER',
    title: 'Signed Corporate Offer & Appointment Letter',
    category: 'Employment Onboarding',
    mandatory: true,
    allowedFormats: 'PDF',
    maxSizeMB: 10,
    verificationSLA: '48 Hours',
    status: 'Active'
  },
  {
    id: 4,
    code: 'DOC-DEGREE',
    title: 'Highest Academic Degree / Graduation Certificate',
    category: 'Educational Proof',
    mandatory: true,
    allowedFormats: 'PDF, JPG',
    maxSizeMB: 8,
    verificationSLA: '72 Hours',
    status: 'Active'
  },
  {
    id: 5,
    code: 'DOC-RELIEVING',
    title: 'Previous Employer Relieving & Service Letter',
    category: 'Employment History',
    mandatory: false,
    allowedFormats: 'PDF',
    maxSizeMB: 10,
    verificationSLA: '48 Hours',
    status: 'Active'
  },
  {
    id: 6,
    code: 'DOC-CHEQUE',
    title: 'Cancelled Cheque / Bank Passbook First Page',
    category: 'Payroll & Banking',
    mandatory: true,
    allowedFormats: 'PDF, JPG, PNG',
    maxSizeMB: 5,
    verificationSLA: '24 Hours',
    status: 'Active'
  },
  {
    id: 7,
    code: 'DOC-MED-CERT',
    title: 'Medical Fitness / Doctor Sickness Certificate',
    category: 'Medical Compliance',
    mandatory: false,
    allowedFormats: 'PDF, JPG',
    maxSizeMB: 5,
    verificationSLA: 'Immediate (Leave Regularisation)',
    status: 'Active'
  }
];

export default function DocumentTypeMaster() {
  const [docTypes, setDocTypes] = useState(() => {
    try {
      const saved = localStorage.getItem('nexa_doc_types_master');
      return saved ? JSON.parse(saved) : INITIAL_DOC_TYPES;
    } catch {
      return INITIAL_DOC_TYPES;
    }
  });

  const [searchQ, setSearchQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    category: 'Statutory Identity',
    mandatory: true,
    allowedFormats: 'PDF, JPG',
    maxSizeMB: 5,
    verificationSLA: '24 Hours',
    status: 'Active'
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const saveToStorage = (updated) => {
    setDocTypes(updated);
    localStorage.setItem('nexa_doc_types_master', JSON.stringify(updated));
  };

  const filtered = useMemo(() => {
    return docTypes.filter(d => {
      const matchesSearch =
        d.title.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.code.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.category.toLowerCase().includes(searchQ.toLowerCase());
      const matchesCat = categoryFilter === 'All' || d.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [docTypes, searchQ, categoryFilter]);

  const handleOpenAdd = () => {
    setEditItem(null);
    setFormData({
      code: `DOC-0${docTypes.length + 1}`,
      title: '',
      category: 'Statutory Identity',
      mandatory: true,
      allowedFormats: 'PDF, JPG',
      maxSizeMB: 5,
      verificationSLA: '24 Hours',
      status: 'Active'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this document type?')) {
      const updated = docTypes.filter(d => d.id !== id);
      saveToStorage(updated);
      flash('Document type removed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editItem) {
      const updated = docTypes.map(d => d.id === editItem.id ? { ...d, ...formData } : d);
      saveToStorage(updated);
      flash('Document type updated');
    } else {
      const newItem = { ...formData, id: Date.now() };
      saveToStorage([...docTypes, newItem]);
      flash('Document type registered');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="master-page">
      <div className="master-header">
        <div className="master-header__left">
          <h1><FileText size={22} className="text-navy" /> Document Types Master</h1>
          <p>Statutory identity proofs, employee onboarding dossiers, allowed formats, and verification SLAs</p>
        </div>
        <div className="master-header__actions">
          <button className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add Document Type
          </button>
        </div>
      </div>

      <div className="master-stats">
        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <FileText size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">{docTypes.length} Types</div>
            <div className="master-stat-card__label">Configured Document Classes</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">
              {docTypes.filter(d => d.mandatory).length} Mandates
            </div>
            <div className="master-stat-card__label">Statutory Mandatory for Onboarding</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">100% AES-256</div>
            <div className="master-stat-card__label">Encrypted Document Vault Storage</div>
          </div>
        </div>

        <div className="master-stat-card">
          <div className="master-stat-card__icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <FileCheck size={22} />
          </div>
          <div>
            <div className="master-stat-card__val">24h SLA</div>
            <div className="master-stat-card__label">HR Compliance Audit Target</div>
          </div>
        </div>
      </div>

      <div className="master-toolbar">
        <div className="master-toolbar__left">
          <div className="master-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by document title, code, or category..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="master-search-input"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="master-filter-select"
          >
            <option value="All">All Categories</option>
            <option value="Statutory Identity">Statutory Identity</option>
            <option value="Employment Onboarding">Employment Onboarding</option>
            <option value="Educational Proof">Educational Proof</option>
            <option value="Employment History">Employment History</option>
            <option value="Payroll & Banking">Payroll & Banking</option>
            <option value="Medical Compliance">Medical Compliance</option>
          </select>
        </div>

        <div className="master-toolbar__right">
          <span style={{ fontSize: '13px', color: 'var(--gray-500)', fontWeight: 500 }}>
            {filtered.length} document types
          </span>
        </div>
      </div>

      <div className="master-table-card">
        <div className="master-table-responsive">
          <table className="master-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Document name & title</th>
                <th>Category</th>
                <th>Mandatory onboarding</th>
                <th>Allowed formats</th>
                <th>Size limit</th>
                <th>Verification sla</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="master-empty">
                      <FileText size={36} />
                      <h4>No document types found</h4>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(d => (
                  <tr key={d.id}>
                    <td>
                      <span className="badge badge--blue" style={{ fontFamily: 'monospace' }}>
                        {d.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--gray-900)' }}>{d.title}</strong>
                    </td>
                    <td>
                      <span className="badge badge--purple">{d.category}</span>
                    </td>
                    <td>
                      <span className={`badge ${d.mandatory ? 'badge--warning' : 'badge--gray'}`}>
                        {d.mandatory ? 'Mandatory (Required)' : 'Optional'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--gray-700)' }}>
                        {d.allowedFormats}
                      </span>
                    </td>
                    <td style={{ fontSize: '12.5px', fontWeight: 600 }}>{d.maxSizeMB} MB</td>
                    <td style={{ fontSize: '12px', color: 'var(--gray-600)' }}>{d.verificationSLA}</td>
                    <td>
                      <span className={`badge ${d.status === 'Active' ? 'badge--active' : 'badge--inactive'}`}>
                        {d.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(d)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => handleDelete(d.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <FileText size={18} />
                {editItem ? `Edit Document Type — ${editItem.code}` : 'Add New Document Type'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label className="form-label">Document Code <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="form-input"
                      placeholder="e.g. DOC-PASSPORT"
                    />
                  </div>

                  <div>
                    <label className="form-label">Category</label>
                    <select
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="form-select"
                    >
                      <option value="Statutory Identity">Statutory Identity</option>
                      <option value="Employment Onboarding">Employment Onboarding</option>
                      <option value="Educational Proof">Educational Proof</option>
                      <option value="Employment History">Employment History</option>
                      <option value="Payroll & Banking">Payroll & Banking</option>
                      <option value="Medical Compliance">Medical Compliance</option>
                    </select>
                  </div>

                  <div className="form-group--full">
                    <label className="form-label">Document Title <span className="required">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={e => setFormData({ ...formData, title: e.target.value })}
                      className="form-input"
                      placeholder="e.g. Valid International Passport Copy"
                    />
                  </div>

                  <div>
                    <label className="form-label">Mandatory for Onboarding?</label>
                    <select
                      value={formData.mandatory ? 'Yes' : 'No'}
                      onChange={e => setFormData({ ...formData, mandatory: e.target.value === 'Yes' })}
                      className="form-select"
                    >
                      <option value="Yes">Yes (Mandatory)</option>
                      <option value="No">No (Optional)</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Max File Size (MB)</label>
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={formData.maxSizeMB}
                      onChange={e => setFormData({ ...formData, maxSizeMB: Number(e.target.value) })}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Allowed Extensions</label>
                    <input
                      type="text"
                      value={formData.allowedFormats}
                      onChange={e => setFormData({ ...formData, allowedFormats: e.target.value })}
                      className="form-input"
                      placeholder="e.g. PDF, JPG, PNG"
                    />
                  </div>

                  <div>
                    <label className="form-label">Audit Verification SLA</label>
                    <input
                      type="text"
                      value={formData.verificationSLA}
                      onChange={e => setFormData({ ...formData, verificationSLA: e.target.value })}
                      className="form-input"
                      placeholder="e.g. 24 Hours"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editItem ? 'Save Changes' : 'Create Document Type'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="master-toast">{toast}</div>}
    </div>
  );
}
