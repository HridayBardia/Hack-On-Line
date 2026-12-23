// Event details shared across the site.

// The live host. The address without "www" redirects here, so every canonical URL uses this one.
export const SITE_URL = "https://www.hackon-line.co.in";
export const SITE_NAME = "Hack On-Line";
export const CONTACT_EMAIL = "hackon.line2027@gmail.com";

export const EVENT_START = "2027-02-27T09:00:00+05:30";
export const EVENT_END = "2027-02-28T09:00:00+05:30";

/** New registrations close at the end of 30 January 2027, IST */
export const REGISTRATION_END = "2027-01-31T00:00:00+05:30";
export const REGISTRATION_DEADLINE_TEXT = "January 30, 2027 (11:59 PM IST)";

export const TEAM_MAX = 5;

/** New registrations close at REGISTRATION_END */
export const registrationOpen = (now = Date.now()) => now < Date.parse(REGISTRATION_END);

/** Projects (README, live link, repo) can be submitted only while hacking: from kickoff to code freeze */
export const submissionsOpen = (now = Date.now()) => now >= Date.parse(EVENT_START) && now < Date.parse(EVENT_END);

/** People already registered can still form and change teams until hacking starts */
export const teamsOpen = (now = Date.now()) => now < Date.parse(EVENT_START);

const calendarParams = new URLSearchParams({
  action: "TEMPLATE",
  text: "Hack On-Line 2027: 24-hour virtual hackathon",
  // Starts at 8:45 AM IST, when the problem statements come out, so reminders arrive in time
  dates: "20270227T031500Z/20270228T033000Z",
  location: "Online",
  details: [
    "Times in IST:",
    "27 Feb, 8:45 AM: problem statements come out, in your portal and on Unstop",
    "27 Feb, 9:00 AM: hacking starts, start building",
    "27 Feb, 6:00 PM: judging round 1",
    "28 Feb, 8:00 AM: judging round 2",
    "28 Feb, 9:00 AM: code freeze and submissions close",
    "28 Feb, 11:00 AM: top 10 round",
    "28 Feb, 6:30 PM: awards",
    "",
    SITE_URL,
  ].join("\n"),
});

export const CALENDAR_URL = `https://calendar.google.com/calendar/render?${calendarParams}`;
