// Event details shared across the site.

// The live host. The address without "www" redirects here, so every canonical URL uses this one.
export const SITE_URL = "https://www.hackon-line.co.in";
export const SITE_NAME = "Hack On-Line";
export const CONTACT_EMAIL = "hackon.line2027@gmail.com";

export const EVENT_START = "2027-02-27T09:00:00+05:30";
export const EVENT_END = "2027-02-28T09:00:00+05:30";

export const TEAM_MAX = 5;

/** Registration and team changes close when hacking starts */
export const registrationOpen = (now = Date.now()) => now < Date.parse(EVENT_START);

const calendarParams = new URLSearchParams({
  action: "TEMPLATE",
  text: "Hack On-Line 2027: 24-hour virtual hackathon",
  dates: "20270227T033000Z/20270228T033000Z",
  location: "Online",
  details: [
    "Times in IST:",
    "27 Feb, 8:45 AM: problem tracks released",
    "27 Feb, 9:00 AM: hacking starts",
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
