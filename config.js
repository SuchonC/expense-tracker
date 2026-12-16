// My Money — runtime config (safe to edit; loaded before the app script).
//
// APPEND_ENDPOINT_URL: leave empty ("") — entries then live only on
// this phone (the default, and fine on its own).
//
// Optional future sync: deploy apps-script/Code.gs as a web app against
// a spreadsheet YOU control (see README), then paste its /exec URL
// here. When set, each new expense is also POSTed there once
// (text/plain, no-cors friendly) so it lands in that spreadsheet.
window.MY_MONEY_CONFIG = {
  APPEND_ENDPOINT_URL: ""
};
