import {
  MdDashboard,
  MdSchool,
  MdQuiz,
  MdPeople,
  MdBusiness,
  MdCampaign,
  MdSend,
  MdPerson,
  MdPayments,
  MdAssignmentInd,
  MdManageAccounts,
  MdSecurity,
  MdHistory,
  MdAccountBalance,
  MdAutoAwesome,
  MdCode,
  MdDescription,
  MdFactCheck,
  MdManageSearch,
  MdAdminPanelSettings,
  MdEventAvailable,
  MdWorkOutline,
  MdEvent,
  MdPersonSearch,
} from 'react-icons/md';

export const navSections = [
  {
    section: 'WORKSPACE',
    items: [
      {
        label: 'Dashboard',
        icon: <MdDashboard />,
        to: '/',
        permissions: ['view_dashboard'],
      },
    ],
  },
  {
    section: 'OPERATIONS',
    items: [
      {
        category: 'Recruitment & Marketing',
        icon: <MdCampaign />,
        items: [
          { label: 'Candidates', to: '/candidates', icon: <MdPeople />, permissions: ['view_candidates', 'manage_candidates'] },
          { label: 'Job Requirements', to: '/requirements', icon: <MdWorkOutline />, permissions: ['view_marketing', 'manage_marketing', 'view_submissions', 'manage_submissions'] },
          { label: 'Vendors', to: '/vendors', icon: <MdBusiness />, permissions: ['view_vendors', 'manage_vendors'] },
          { label: 'Candidate Marketing', to: '/marketing', icon: <MdCampaign />, permissions: ['view_marketing', 'manage_marketing'] },
          { label: 'Submissions', to: '/submissions', icon: <MdSend />, permissions: ['view_submissions', 'manage_submissions'] },
          { label: 'Interview Calendar', to: '/interviews', icon: <MdEvent />, permissions: ['view_submissions', 'manage_submissions', 'view_training', 'manage_training'] },
        ],
      },
      {
        category: 'Training & Assessment',
        icon: <MdSchool />,
        items: [
          { label: 'Training', to: '/training', icon: <MdSchool />, permissions: ['view_training', 'manage_training'] },
          { label: 'Mock Interviews', to: '/mocks', icon: <MdQuiz />, permissions: ['view_mocks', 'manage_mocks'] },
        ],
      },
      {
        category: 'Human Resources',
        icon: <MdAssignmentInd />,
        items: [
          { label: 'Employees', to: '/employees', icon: <MdPeople />, permissions: ['view_hr', 'manage_hr'] },
          { label: 'Attendance', to: '/attendance', icon: <MdEventAvailable />, permissions: ['view_hr', 'manage_hr'] },
          { label: 'Payroll', to: '/payroll', icon: <MdPayments />, permissions: ['view_hr', 'manage_hr'] },
        ],
      },
      {
        category: 'Accounts & Finance',
        icon: <MdAccountBalance />,
        items: [
          { label: 'Finance Details', to: '/balance', icon: <MdAccountBalance />, permissions: ['view_finance', 'manage_finance'] },
        ],
      },
      {
        category: 'AI & Automation',
        icon: <MdAutoAwesome />,
        items: [
          { label: 'AI Technology Finder', to: '/ai/tech-finder', icon: <MdCode />, permissions: ['use_ai_hub', 'manage_automations'] },
          { label: 'AI JD Extractor', to: '/ai/jd-extractor', icon: <MdDescription />, permissions: ['use_ai_hub', 'manage_automations'] },
          { label: 'AI Resume Tailoring Studio', to: '/ai/resume-studio', icon: <MdFactCheck />, permissions: ['use_ai_hub', 'manage_automations'] },
          { label: 'Smart Candidate Search', to: '/ai/smart-search', icon: <MdManageSearch />, permissions: ['use_ai_hub', 'manage_automations'] },
          { label: 'AI JD-to-Candidate Match', to: '/ai/jd-match', icon: <MdPersonSearch />, permissions: ['use_ai_hub', 'manage_automations'] },
        ],
      },
    ],
  },
  {
    section: 'ADMINISTRATION',
    items: [
      {
        category: 'Access Management',
        icon: <MdManageAccounts />,
        items: [
          { label: 'Users', to: '/users', icon: <MdPerson />, permissions: ['manage_users'] },
          { label: 'Roles & Permissions', to: '/permissions', icon: <MdSecurity />, permissions: ['manage_roles'] },
        ],
      },
      {
        category: 'System Administration',
        icon: <MdAdminPanelSettings />,
        items: [
          { label: 'System Logs', to: '/system-logs', icon: <MdHistory />, permissions: ['view_logs'] },
        ],
      },
    ],
  },
];

export const navGroups = navSections.flatMap((sec) => sec.items);
