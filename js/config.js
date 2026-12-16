// Backend connection for the browser. In production this file (copied into
// dist/ by the build) holds the deployed values; locally the dev server
// generates the same route from `local run`'s environment, so this copy is
// never what a localhost page reads.
// Filled in after the first backend deploy:
//   backendUrl     = the Data API + auth endpoint (deployment get)
//   publishableKey = the client key (hpk_...), safe for browsers
window.AMPLIFY_CONFIG = {
  backendUrl: "",
  publishableKey: ""
};
