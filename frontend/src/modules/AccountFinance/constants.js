export const EMPTY_PAYMENT_FORM = {
  candidate: '',
  company: '',
  amount: '',
  dueDate: '',
  status: 'Upcoming',
};

export const MOCK_INVOICES = [
  { id: 'INV-7701', client: 'Google', amount: '₹12,50,000', type: 'Credit', status: 'Settled', date: '2026-04-01' },
  { id: 'INV-7702', client: 'Microsoft', amount: '₹8,20,000', type: 'Credit', status: 'Pending', date: '2026-04-05' },
  { id: 'INV-7703', client: 'AWS Cloud', amount: '₹1,50,000', type: 'Debit', status: 'Settled', date: '2026-03-28' },
  { id: 'INV-7704', client: 'DigitalOcean', amount: '₹45,000', type: 'Debit', status: 'Settled', date: '2026-03-30' },
  { id: 'INV-7705', client: 'Meta Platforms', amount: '₹15,00,000', type: 'Credit', status: 'Upcoming', date: '2026-04-20' },
];

export const getTimelineBadgeProps = (status) => {
  switch (status) {
    case 'Paid': return { status: 'success', label: 'Paid' };
    case 'Overdue': return { status: 'reject', label: 'Overdue' };
    case 'Due in 2 Days': return { status: 'submit', label: 'Due in 2 Days' };
    case 'Next Week': return { status: 'interview', label: 'Next Week' };
    default: return { status: 'training', label: status };
  }
};
