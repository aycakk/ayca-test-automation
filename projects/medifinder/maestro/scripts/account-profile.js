// Reads the public profile of one of our own test accounts from the test
// backend (apiv3) at run time, for flows that send a consultation request to
// it, so every request stays between our own test accounts (TC-TEKLIF-014,
// TC-TEKLIF-015). The account comes in as EMAIL and PASSWORD (a role's
// MAESTRO_<ROLE>_EMAIL and MAESTRO_<ROLE>_PASSWORD); neither is printed.
//   output.profileUsername: the account's username, for a
//     medifinder://users/<username> link.
//   output.profileName: the name its profile shows ("<first> <last>"), as a
//     regex for selectors (Maestro matches text as a regex).
//   output.serviceName: the Turkish name of the profile's first active
//     service (GET /profile/<username>/ service_offerings, named by
//     GET /bootstrap/), as a regex: the consultation form's service picker
//     lists exactly these, and a flow taps the row by this name (the rows have
//     no labels of their own, and the form behind the sheet shares the screen).
// It signs in through the API (POST /user/login/) and reads GET /user/me/;
// nothing is written.
var BASE = 'https://apiv3.medifinder.com/api';
var AGENT = 'MediFinder-QA-readiness-check';

function pattern(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function data(response, what) {
  if (!response.ok) {
    throw new Error('Test sunucusu ' + what + ' için ' + response.status + ' döndü');
  }
  var body = json(response.body);
  return body && body.data ? body.data : body;
}

var login = data(
  http.post(BASE + '/user/login/', {
    headers: { 'Content-Type': 'application/json', 'User-Agent': AGENT },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  }),
  'giriş'
);
var token = login.access || (login.tokens && login.tokens.access);
if (!token) {
  throw new Error('Test hesabıyla API girişi jeton döndürmedi');
}
var me = data(
  http.get(BASE + '/user/me/', {
    headers: { Authorization: 'Bearer ' + token, 'User-Agent': AGENT },
  }),
  '/user/me/'
);
var identity = me.identity || {};
if (!identity.username) {
  throw new Error('Test hesabının kullanıcı adı yok');
}
output.profileUsername = identity.username;
output.profileName = pattern([identity.first_name, identity.last_name].join(' ').trim());

var publicHeaders = { headers: { 'User-Agent': AGENT, 'Accept-Language': 'tr' } };
var profile = data(http.get(BASE + '/profile/' + identity.username + '/', publicHeaders), '/profile/');
var offerings = (profile.profile && profile.profile.service_offerings) || [];
var serviceId = null;
for (var i = 0; i < offerings.length && serviceId === null; i++) {
  if (offerings[i].is_active !== false && offerings[i].service_id > 0) serviceId = offerings[i].service_id;
}
if (serviceId === null) {
  throw new Error('Test hekiminin profilinde hizmet yok: konsültasyon formunda seçilecek hizmet gerekir');
}
var services = data(http.get(BASE + '/bootstrap/', publicHeaders), '/bootstrap/').service || [];
for (var j = 0; j < services.length && !output.serviceName; j++) {
  if (services[j].id === serviceId) output.serviceName = pattern(services[j].name);
}
if (!output.serviceName) {
  throw new Error('Hizmet ' + serviceId + ' katalogda (bootstrap) yok');
}
