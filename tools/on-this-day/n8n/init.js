// Init: today's date in India time. Test runs may pass {month, day} and get private uploads.
const MODE = "__MODE__";
const body = $input.first().json.body ?? {};
const ist = new Date(Date.now() + 330 * 60000);
const month = MODE === "public" ? ist.getUTCMonth() + 1 : Number(body.month ?? ist.getUTCMonth() + 1);
const day = MODE === "public" ? ist.getUTCDate() : Number(body.day ?? ist.getUTCDate());
const names = ["January","February","March","April","May","June","July","August","September","October","November","December"];
if (!(month >= 1 && month <= 12 && day >= 1 && day <= 31)) throw new Error("Bad date");
return [{ json: { mode: MODE, month, day, monthName: names[month - 1], mm: String(month).padStart(2, "0"), dd: String(day).padStart(2, "0"), runId: "otd_" + Date.now() } }];
