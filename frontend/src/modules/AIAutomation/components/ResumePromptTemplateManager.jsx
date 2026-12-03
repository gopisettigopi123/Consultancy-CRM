import { useCallback, useEffect, useState } from 'react';
import { MdAdd, MdEdit, MdPowerSettingsNew, MdSave, MdClose } from 'react-icons/md';
import { useNotifications } from '../../../context/NotificationContext';
import {
  createResumeStudioTemplate,
  getManagedResumeStudioTemplates,
  updateResumeStudioTemplate,
} from '../api';

const sectionOptions = [
  ['professional_summary', 'Professional summary'],
  ['technical_skills', 'Technical skills'],
  ['client_responsibilities', 'Client responsibilities'],
  ['project_descriptions', 'Project descriptions'],
  ['environment', 'Environment / technologies'],
];

const emptyTemplate = () => ({
  name: '',
  description: '',
  professionalSummaryPoints: 4,
  responsibilitiesPerClient: 5,
  minimumWordsPerResponsibility: 18,
  humanProfessionalLanguage: true,
  currentProjectPresentTense: true,
  previousProjectPastTense: true,
  preserveOriginalFormatting: true,
  customInstructions: '',
  sections: sectionOptions.map(([value]) => value),
  isActive: true,
});

const errorMessage = (error) => error?.response?.data?.error || 'Could not save the prompt template.';

const ResumePromptTemplateManager = ({ activeCompany, onTemplatesChanged }) => {
  const { notify } = useNotifications();
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(emptyTemplate);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingTemplateId, setUpdatingTemplateId] = useState('');

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getManagedResumeStudioTemplates(activeCompany);
      setTemplates(data?.data || []);
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [activeCompany, notify]);

  useEffect(() => {
    setEditingId('');
    setForm(emptyTemplate());
    loadTemplates();
  }, [loadTemplates]);

  const resetForm = () => {
    setForm(emptyTemplate());
    setEditingId('');
  };

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const toggleSection = (section, checked) => {
    const sections = checked
      ? [...new Set([...form.sections, section])]
      : form.sections.filter((item) => item !== section);
    if (!sections.length) {
      notify('Choose at least one section for this template.', 'warning');
      return;
    }
    updateField('sections', sections);
  };

  const startEditing = (template) => {
    setEditingId(template._id);
    setForm({
      ...emptyTemplate(),
      ...template,
      sections: template.sections || [],
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateResumeStudioTemplate(editingId, form, activeCompany);
        notify('Prompt template updated.');
      } else {
        await createResumeStudioTemplate(form, activeCompany);
        notify('Prompt template created.');
      }
      resetForm();
      await loadTemplates();
      await onTemplatesChanged?.();
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (template) => {
    if (updatingTemplateId) return;
    setUpdatingTemplateId(template._id);
    try {
      await updateResumeStudioTemplate(template._id, { isActive: !template.isActive }, activeCompany);
      notify(template.isActive ? 'Prompt template deactivated.' : 'Prompt template activated.');
      await loadTemplates();
      await onTemplatesChanged?.();
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setUpdatingTemplateId('');
    }
  };

  return (
    <div className="border rounded p-3 mt-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h6 className="fw-semibold mb-1">Prompt templates</h6>
          <p className="small text-muted-crm mb-0">Manage company-specific writing preferences. Templates do not authorize invented experience.</p>
        </div>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={resetForm}>
          <MdAdd className="me-1" />New template
        </button>
      </div>

      <form onSubmit={submit} className="border rounded p-3 mb-3">
        <div className="row g-2">
          <div className="col-12 col-md-6">
            <label htmlFor="resume-template-name" className="form-label small fw-semibold">Template name</label>
            <input id="resume-template-name" className="form-control form-control-sm" maxLength={80} required value={form.name} onChange={(event) => updateField('name', event.target.value)} />
          </div>
          <div className="col-12 col-md-6">
            <label htmlFor="resume-template-description" className="form-label small fw-semibold">Description</label>
            <input id="resume-template-description" className="form-control form-control-sm" maxLength={300} value={form.description} onChange={(event) => updateField('description', event.target.value)} />
          </div>
          <div className="col-12 col-md-4">
            <label htmlFor="resume-template-summary-count" className="form-label small fw-semibold">Summary points</label>
            <input id="resume-template-summary-count" className="form-control form-control-sm" type="number" min="1" max="8" value={form.professionalSummaryPoints} onChange={(event) => updateField('professionalSummaryPoints', Number(event.target.value))} />
          </div>
          <div className="col-12 col-md-4">
            <label htmlFor="resume-template-responsibilities" className="form-label small fw-semibold">Responsibilities per client</label>
            <input id="resume-template-responsibilities" className="form-control form-control-sm" type="number" min="1" max="12" value={form.responsibilitiesPerClient} onChange={(event) => updateField('responsibilitiesPerClient', Number(event.target.value))} />
          </div>
          <div className="col-12 col-md-4">
            <label htmlFor="resume-template-min-words" className="form-label small fw-semibold">Minimum words per responsibility</label>
            <input id="resume-template-min-words" className="form-control form-control-sm" type="number" min="5" max="60" value={form.minimumWordsPerResponsibility} onChange={(event) => updateField('minimumWordsPerResponsibility', Number(event.target.value))} />
          </div>
          <div className="col-12">
            <span className="form-label small fw-semibold d-block">Sections to suggest</span>
            <div className="d-flex flex-wrap gap-3">
              {sectionOptions.map(([value, label]) => (
                <div className="form-check" key={value}>
                  <input
                    id={`resume-template-section-${value}`}
                    className="form-check-input"
                    type="checkbox"
                    checked={form.sections.includes(value)}
                    onChange={(event) => toggleSection(value, event.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor={`resume-template-section-${value}`}>{label}</label>
                </div>
              ))}
            </div>
          </div>
          <div className="col-12 col-md-6">
            {[
              ['humanProfessionalLanguage', 'Use natural, professional language'],
              ['currentProjectPresentTense', 'Use present tense for current projects'],
            ].map(([field, label]) => (
              <div className="form-check" key={field}>
                <input id={`resume-template-${field}`} className="form-check-input" type="checkbox" checked={form[field]} onChange={(event) => updateField(field, event.target.checked)} />
                <label className="form-check-label small" htmlFor={`resume-template-${field}`}>{label}</label>
              </div>
            ))}
          </div>
          <div className="col-12 col-md-6">
            {[
              ['previousProjectPastTense', 'Use past tense for previous projects'],
              ['preserveOriginalFormatting', 'Keep suggestions compatible with original formatting'],
            ].map(([field, label]) => (
              <div className="form-check" key={field}>
                <input id={`resume-template-${field}`} className="form-check-input" type="checkbox" checked={form[field]} onChange={(event) => updateField(field, event.target.checked)} />
                <label className="form-check-label small" htmlFor={`resume-template-${field}`}>{label}</label>
              </div>
            ))}
          </div>
          <div className="col-12">
            <label htmlFor="resume-template-instructions" className="form-label small fw-semibold">Custom writing instructions</label>
            <textarea id="resume-template-instructions" className="form-control form-control-sm" rows={3} maxLength={2000} value={form.customInstructions} onChange={(event) => updateField('customInstructions', event.target.value)} />
            <small className="text-muted-crm">Instructions are treated as preferences and cannot override evidence or safety checks.</small>
          </div>
        </div>
        <div className="d-flex gap-2 mt-3">
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? <span className="spinner-border spinner-border-sm me-1" /> : <MdSave className="me-1" />}
            {editingId ? 'Save changes' : 'Create template'}
          </button>
          {editingId && <button type="button" className="btn btn-outline-secondary btn-sm" onClick={resetForm} disabled={saving}><MdClose className="me-1" />Cancel edit</button>}
        </div>
      </form>

      <div className="d-flex flex-column gap-2">
        {loading ? <div className="text-center py-2"><span className="spinner-border spinner-border-sm" /></div> : null}
        {!loading && !templates.length && <p className="small text-muted-crm mb-0">No saved templates for this company yet.</p>}
        {templates.map((template) => (
          <div key={template._id} className="d-flex flex-wrap justify-content-between align-items-center gap-2 border rounded p-2">
            <div>
              <strong className="small">{template.name}</strong>
              <span className={`badge ms-2 ${template.isActive ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                {template.isActive ? 'Active' : 'Inactive'}
              </span>
              {template.description && <div className="small text-muted-crm">{template.description}</div>}
            </div>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => startEditing(template)} disabled={Boolean(updatingTemplateId)}><MdEdit className="me-1" />Edit</button>
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => toggleActive(template)} disabled={Boolean(updatingTemplateId)}>
                {updatingTemplateId === template._id && <span className="spinner-border spinner-border-sm me-1" />}
                <MdPowerSettingsNew className="me-1" />{template.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResumePromptTemplateManager;
