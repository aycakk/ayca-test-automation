// Splits a conversation row of İşletmem > Mesajlar, copied with copyTextFrom
// ("<name>, <last message>, <time>"), for a flow that searches the list for
// that conversation (TC-MESAJ-011).
//   output.threadName: the counterpart's name as a regex for selectors (Maestro
//     matches text as a regex).
//   output.threadSearch: three letters of the name that Maestro can type on
//     Android (ASCII only); the list's search keeps the conversations whose
//     name, username or last message contains them, case aside.
var name = maestro.copiedText.split(', ')[0].trim();
if (!name) {
  throw new Error('Mesajlar: sohbet satırında karşı tarafın adı yok');
}
var letters = name.match(/[A-Za-z]{3}/);
if (!letters) {
  throw new Error('Mesajlar: karşı tarafın adında yazılabilir üç harf yok: ' + name);
}
output.threadName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
output.threadSearch = letters[0];
