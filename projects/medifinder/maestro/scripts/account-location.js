// Splits the "Konum, <city>, <country>" row of Hesap bilgileri, copied with
// copyTextFrom, for a flow that has to pick the account's own location again
// (the page application form writes it: TC-ROL-002).
//   output.location, output.city, output.country: the texts as regexes for
//     selectors (Maestro matches text as a regex).
//   output.citySearch: the city in lower-case ASCII, what Maestro types on
//     Android. The pickers also search the records' slugs, the only way an
//     ASCII query finds "İzmir": the label search does not fold Turkish letters.
//   output.countrySearch: the first four letters of the country the same way,
//     which a slug in either language starts with ("turkiye", "turkey").
var value = maestro.copiedText.replace(/^Konum,\s*/, '').trim();
var parts = value.split(', ');
if (parts.length < 2) {
  throw new Error('Hesap bilgileri: Konum satırında şehir ve ülke yok');
}

function pattern(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function ascii(text) {
  var letters = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return text
    .replace(/[İI]/g, 'i')
    .toLowerCase()
    .replace(/[çğıöşüâîû]/g, function (letter) {
      return letters[letter];
    })
    .replace(/[^a-z0-9 -]/g, '');
}

var country = parts[parts.length - 1];
var city = parts.slice(0, -1).join(', ');
output.location = pattern(value);
output.city = pattern(city);
output.country = pattern(country);
output.citySearch = ascii(city);
output.countrySearch = ascii(country).slice(0, 4);
