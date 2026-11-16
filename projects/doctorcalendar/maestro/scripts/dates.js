// Dr Calendar date labels for Maestro flows (runScript, GraalJS). Sets output.dates.
//
// Mirrors dc-mobile e12b821: src/lib/date.ts (addDays, addMonths clamped to the month's last day)
// and the Turkish Intl formats the app uses:
//   today/tomorrow/nextMonth/backMonth: formatDate(d, 'tr', { day: 'numeric', month: 'short', year: 'numeric' }) -> "16 Kas 2026"
//     (calendar DateNavigator label, src/app/(app)/(tabs)/calendar.tsx)
//   todayCard: shortDate() = { day: '2-digit', month: 'short', year: 'numeric' } -> "06 Kas 2026"
//     (Randevular list item, src/features/appointments/model.ts)
//   now: "HH:MM" of this moment, for comparing against today's free slot times.
//
// Runs on the machine that drives the device, in its local time zone. The app reads "today" in the
// doctor's calendar zone (me.timezone): run where the host, the emulator and the calendar share a zone.
var MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function pad(n) {
  return (n < 10 ? '0' : '') + n;
}

function label(d) {
  return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}

function cardLabel(d) {
  return pad(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}

function addMonths(d, amount) {
  var year = d.getFullYear();
  var month = d.getMonth() + amount;
  var last = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(d.getDate(), last));
}

var now = new Date();
var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
var tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
var nextMonth = addMonths(today, 1);
// "Previous" from next month: equals today unless next month was clamped (e.g. 31 Jan -> 28 Feb -> 28 Jan).
var backMonth = addMonths(nextMonth, -1);

output.dates = {
  today: label(today),
  tomorrow: label(tomorrow),
  nextMonth: label(nextMonth),
  backMonth: label(backMonth),
  todayCard: cardLabel(today),
  now: pad(now.getHours()) + ':' + pad(now.getMinutes()),
};
