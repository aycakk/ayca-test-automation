// Splits an identity row copied with copyTextFrom for a flow that switches
// identities and finds one again (TC-ROL-005). Android reads a row as
// "[<initials>, ]<name>, <e-mail, category or status>": the initials come
// from the avatar when the identity has no picture (the home chip, the rows
// of the account menu's "Profil değiştir").
//   output[NAME]: the identity's name as a regex for selectors (Maestro
//     matches text as a regex); NAME is the runScript's env, e.g. "main".
var parts = maestro.copiedText.split(', ');
parts.pop();
if (parts.length > 1 && /^[A-ZÇĞİÖŞÜ]{1,2}$/.test(parts[0])) {
  parts.shift();
}
var name = parts.join(', ').trim();
if (!name) {
  throw new Error('Kimlik satırında ad yok: ' + maestro.copiedText);
}
output[NAME] = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
