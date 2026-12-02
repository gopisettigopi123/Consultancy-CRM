export const EMPTY_INTERVIEW_FORM = {
  candidate: '',
  candidateName: '',
  clientName: '',
  round: 'Technical',
  interviewDate: '',
  timezone: 'America/New_York',
  meetingLink: '',
  interviewer: '',
  status: 'Scheduled',
  company: 'BNS',
};

export const INTERVIEW_STATUS_OPTIONS = ['Scheduled', 'Completed', 'Rescheduled', 'Cancelled'];
export const INTERVIEW_ROUND_OPTIONS = ['Screening', 'Technical', 'Final', 'Mock'];
export const INTERVIEW_TIMEZONE_OPTIONS = [
  { value: 'America/New_York', label: 'EST (America/New_York)' },
  { value: 'America/Chicago', label: 'CST (America/Chicago)' },
  { value: 'America/Los_Angeles', label: 'PST (America/Los_Angeles)' },
  { value: 'Asia/Kolkata', label: 'IST (Asia/Kolkata)' },
];
