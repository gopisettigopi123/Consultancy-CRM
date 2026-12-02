export const EMPTY_ATTENDANCE_FORM = {
  employeeName: '',
  date: new Date().toISOString().slice(0, 10),
  checkIn: '09:00 AM',
  checkOut: '06:00 PM',
  duration: '9h 00m',
  status: 'Present',
  notes: '',
};
