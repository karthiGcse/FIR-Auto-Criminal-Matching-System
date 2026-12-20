# Crime Tracking and Criminal Database

A web application idea for police departments to store FIRs and criminal records digitally and to find possible suspect leads from past crime patterns.

> Student project. All names, numbers and news items are **sample data**. This is not an official police website.

## Status

| Part | Status |
|---|---|
| Website front end (HTML, CSS, JavaScript) | Done |
| Officer login popup with OTP step | Demo only |
| File a report form | Demo only |
| Backend (Node.js + MySQL) | Planned |
| ML suspect ranking (Python) | Planned |
| Face verification (deep learning) | Planned |

## Features (front end)

- Responsive layout for phone, tablet and laptop
- Dark mode support
- Officer login popup (email, then 6-digit OTP)
- Sample FIR form with a reference number
- Animated statistics section

## Planned features

- Role-based access (Constable, Inspector, DSP)
- Suspect lead ranking with the reason for each score
- Crime hotspot map
- Login and edit history with before and after values
- PDF investigation report

## Folder structure

```
crime-tracking-website/
  index.html
  css/style.css
  js/main.js
  README.md
```

## How to run

1. Download or clone this repository
2. Open `index.html` in any browser

No installation needed.

## Tech stack

Current: HTML, CSS, JavaScript
Planned: Node.js, MySQL, Python (scikit-learn, TensorFlow), ReportLab

## Limitations

- Suspect lists are leads for investigators to verify, never proof of guilt
- Models will be trained on synthetic data, so accuracy numbers will not reflect real police data

## Author

Karthi G, Erode Sengunthar Engineering College, B.E-CSE, III
