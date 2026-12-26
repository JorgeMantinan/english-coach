// Local dry-run of the retention job: reads the real at-risk list and the
// user directory as service_role, but SENDS NOTHING. Run from the repo root:
//
//   $env:AWS_PROFILE="manti"; $env:AWS_REGION="eu-north-1"
//   $env:AMPLIFY_BACKEND_URL="https://mantienglish.backend.amplify.app"
//   node ops/retention-dryrun.js
//
// Never prints email addresses — only counts.
process.env.AWS_REGION = process.env.AWS_REGION || "eu-north-1";
const { runRetention } = require("../api/retention");

runRetention({ dryRun: true })
  .then(summary => {
    console.log("DRY-RUN OK (no email was sent)");
    console.log(JSON.stringify(summary, null, 2));
    process.exit(0);
  })
  .catch(e => {
    console.error("DRY-RUN FAILED:", (e && e.message) || e);
    process.exit(1);
  });
