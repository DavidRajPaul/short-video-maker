// Any failed step ends here with one alert email.
const j = $input.first().json;
let why = j.reason || j.error?.message || j.message || "Unknown error";
if (/reconnect|invalid_grant|expired|revoked|unauthori[sz]ed|401/i.test(String(why))) why = "The On This Day YouTube login needs to be reconnected in n8n (" + String(why).slice(0, 120) + ")";
const init = $("Init").first().json;
return [{ json: { subject: "MISSED - On This Day quiz - " + init.monthName + " " + init.day, body: "Today's On This Day history quiz was not posted.\n\nReason: " + String(why).slice(0, 400) + "\nRun: " + init.runId + "\nMode: " + init.mode } }];
