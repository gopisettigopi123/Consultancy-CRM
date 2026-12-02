import {
  MdPeople,
  MdSchool,
  MdCampaign,
  MdSend,
  MdEvent,
  MdBusiness,
  MdQuiz,
} from 'react-icons/md';

export const PRIMARY_STAT_CARDS = [
  { icon: <MdPeople />, label: 'Candidates', key: 'totalCandidates', color: 'purple' },
  { icon: <MdSchool />, label: 'In Training', key: 'candidatesInTraining', color: 'cyan' },
  { icon: <MdQuiz />, label: 'Mock Tests', key: 'totalMocks', color: 'amber' },
  { icon: <MdCampaign />, label: 'In Marketing', key: 'candidatesInMarketing', color: 'green' },
  { icon: <MdBusiness />, label: 'Vendors', key: 'totalVendors', color: 'red' },
  { icon: <MdSend />, label: 'Submissions', key: 'totalSubmissions', color: 'purple' },
  { icon: <MdEvent />, label: 'Interviews', key: 'interviewScheduled', color: 'cyan' },
];
