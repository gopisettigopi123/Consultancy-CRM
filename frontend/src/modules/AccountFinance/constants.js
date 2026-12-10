export const EMPTY_PAYMENT_FORM = {
  employee: '',
  paymentId: '',
  month: new Date().toISOString().slice(0, 7),
  basicSalary: '',
  allowances: '',
  deductions: '',
  paymentMode: 'Bank Transfer',
  transactionReference: '',
  paidDate: new Date().toISOString().slice(0, 10),
  notes: '',
  status: 'Processing',
};

export const PAYMENT_STATUSES = ['Processing', 'Paid', 'On Hold'];
export const PAYMENT_MODES = ['Bank Transfer', 'Cash', 'Cheque', 'UPI', 'Other'];

export const getTimelineBadgeProps = (status) => ({
  status: status === 'Paid' ? 'success' : status === 'On Hold' ? 'reject' : 'submit',
  label: status,
});
