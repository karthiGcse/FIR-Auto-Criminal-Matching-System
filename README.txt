Crime Tracking and Criminal Database - Website (front end)
===========================================================

Folder structure
  index.html         main page (obsidian & gold editorial layout)
  dashboard.html     demo officer dashboard (opens after any 6-digit OTP)
  assets/            editorial images for news, community banner, and quote section
  css/style.css      main styling and shared obsidian/gold theme variables
  css/dashboard.css  officer dashboard styling
  js/main.js         menu, search, station map, login popup, OTP demo redirect, report form
  js/dashboard.js    dashboard tabs, sample FIRs, suspect leads, reports, audit log

How to run
  Just double-click index.html. No installation needed.
  (Internet is needed only to load the Google Fonts.)

What is working now
  - Responsive layout (phone, tablet, laptop) and dark mode
  - Officer login popup: enter any valid email and ANY 6-digit OTP to open dashboard.html
  - Demo Officer Dashboard with Overview/FIRs, Suspect Leads matching, Criminal Database, Citizen Reports inbox, and Audit Trail
  - File a report form (saved locally in browser and visible inside the dashboard)

What is still to be built
  - Real OTP email sending and face verification
  - Backend (Node.js + MySQL) and Python ML service
  - Officer dashboard, suspect matching page, audit log page

Note
  All names, numbers and news items are sample data.
  This is a student project and not an official police website.
