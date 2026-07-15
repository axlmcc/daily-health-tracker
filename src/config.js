// First-run defaults: which feature modules are enabled the very first time the
// app is opened on a device. After that, the user's own choice (made in
// Settings → Features) is what counts and this list is ignored.
//
// To ship a differently-focused build — say a blood-sugar tracker — just change
// this list. Every module lives in src/modules/<id>/ and is fully self-contained,
// so turning one on or off here (or in Settings) never touches another.
//
// Available module ids: 'weight', 'bloodPressure', 'bloodSugar', 'wellbeing',
// 'seizure', 'medications'.
export const DEFAULT_ENABLED = [
  'weight',
  'bloodPressure',
  'wellbeing',
  'medications',
]
