// Clears the app's data on the iOS simulator through the helper of the run or
// the language tour (scripts/lib/sim-clear.mjs, its address in SIM_CLEAR_URL):
// the app stays installed, as Maestro's clearState leaves it on Android
// (subflows/launch-clean.yaml, language/welcome.yaml). A clear that fails stops
// the flow rather than start the app on the previous flow's data.
var response = http.post(SIM_CLEAR_URL, { body: '' });
if (!response.ok) {
  throw new Error('Uygulamanın verisi silinemedi (' + response.status + '): ' + response.body);
}
