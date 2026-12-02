export const SUBMISSION_STATUS_OPTIONS = ['Submitted', 'Interview Scheduled', 'Rejected', 'Selected'];

export const EMPTY_SUBMISSION_FORM = {
  candidate: '',
  vendor: '',
  clientName: '',
  submissionDate: '',
  rate: '',
  status: 'Submitted',
};

export const getSubmissionStatusClass = (status) => {
  if (status === 'Selected') return 'badge-selected';
  if (status === 'Rejected') return 'badge-rejected';
  if (status === 'Interview Scheduled') return 'badge-interview';
  return 'badge-submitted';
};
