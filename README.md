\# Attendance Assistant



A Chrome extension designed to automate the \*\*ZLMN attendance system\*\* by monitoring scheduled attendance sheets and automatically submitting the corresponding Google Form when a new attendance session is detected.



\## Features



\* ⏰ \*\*Scheduled Attendance Monitoring\*\*



&#x20; \* Set a course schedule with class days, start time, and monitoring duration.

&#x20; \* Automatically starts monitoring around the scheduled class time.



\* 📅 \*\*Attendance Detection\*\*



&#x20; \* Checks the connected Google Sheet for new attendance dates.

&#x20; \* Uses the latest attendance date as the source of truth.

&#x20; \* Checks periodically during the configured monitoring window.



\* 📝 \*\*Automatic Form Submission\*\*



&#x20; \* Opens the configured Google Form when a new attendance session is detected.

&#x20; \* Automatically interacts with the form and submits the attendance.

&#x20; \* Associates each submission with the correct course.



\* 🔄 \*\*Attendance Reconciliation\*\*



&#x20; \* Periodically compares saved attendance dates with the latest date in the Google Sheet.

&#x20; \* Prevents outdated or duplicate pending submissions from remaining active.



\* 🎓 \*\*Multiple Course Support\*\*



&#x20; \* Add and manage multiple courses independently.

&#x20; \* Each course can have its own schedule, Google Sheet, Google Form, and monitoring duration.



\* 💾 \*\*Local Data Storage\*\*



&#x20; \* Course information and attendance state are stored using Chrome's local storage API.



\## How It Works



The extension follows a scheduled workflow:



```text

Course Schedule

&#x20;     ↓

Scheduled Alarm

&#x20;     ↓

Monitor Attendance Sheet

&#x20;     ↓

New Attendance Date Detected?

&#x20;     ↓

&#x20;    Yes

&#x20;     ↓

Open Google Form

&#x20;     ↓

Automatically Submit Attendance

&#x20;     ↓

Update Saved Attendance State

```



The extension checks the configured Google Sheet for a new attendance column/date. When a new attendance session appears during the configured watch window, the extension opens the corresponding Google Form and handles the submission.



After submission, the attendance state for that specific course is updated.



\## Technologies Used



\* \*\*TypeScript\*\*

\* \*\*Vite\*\*

\* \*\*Chrome Extension Manifest V3\*\*

\* \*\*Chrome Extensions API\*\*



&#x20; \* `chrome.alarms`

&#x20; \* `chrome.storage`

&#x20; \* `chrome.tabs`

&#x20; \* `chrome.scripting`

\* \*\*Google Sheets\*\*

\* \*\*Google Forms\*\*



\## Project Structure



```text

attendance-assistant/

│

├── public/

│   └── Extension assets

│

├── src/

│   ├── automation/

│   │   ├── alarms.ts

│   │   ├── csvChecker.ts

│   │   ├── reconciliation.ts

│   │   └── scheduler.ts

│   │

│   ├── background/

│   │   └── background.ts

│   │

│   ├── content/

│   │   ├── formContent.ts

│   │   └── sheetContent.ts

│   │

│   ├── popup/

│   │   ├── popup.html

│   │   ├── popup.ts

│   │   ├── popup.css

│   │   └── renderCourses.ts

│   │

│   ├── storage/

│   │   └── courseStorage.ts

│   │

│   ├── shared/

│   │   ├── constants.ts

│   │   ├── pendingSubmission.ts

│   │   ├── types.ts

│   │   └── utils.ts

│   │

│   └── manifest.ts

│

├── package.json

├── package-lock.json

├── tsconfig.json

├── vite.config.ts

└── .gitignore

```



\## Installation



\### Requirements



\* Google Chrome or another Chromium-based browser

\* Node.js and npm



\### 1. Clone the repository



```bash

git clone https://github.com/YOUR\_USERNAME/attendance-assistant-chrome-extension.git

cd attendance-assistant-chrome-extension

```



\### 2. Install dependencies



```bash

npm install

```



\### 3. Build the extension



```bash

npm run build

```



This generates the production extension files in the `dist/` directory.



\### 4. Load the extension in Chrome



1\. Open Chrome.

2\. Navigate to:



```text

chrome://extensions/

```



3\. Enable \*\*Developer mode\*\*.

4\. Click \*\*Load unpacked\*\*.

5\. Select the generated `dist/` folder.



\## Configuration



Open the \*\*Attendance Assistant\*\* extension popup and add a course.



For each course, configure:



\* Course name

\* Google Sheet attendance URL

\* Google Form URL

\* Class days

\* Class start time

\* Attendance monitoring duration



The extension stores course configuration locally in Chrome.



\## Permissions



The extension uses the following Chrome permissions:



| Permission  | Purpose                                       |

| ----------- | --------------------------------------------- |

| `storage`   | Store course schedules and attendance state   |

| `tabs`      | Open attendance forms when required           |

| `scripting` | Support interaction with supported pages      |

| `alarms`    | Schedule course monitoring and reconciliation |



The extension requests access to relevant Google services, including Google Forms and Google Sheets.



\## Development



Start the Vite development environment with:



```bash

npm run dev

```



Build the extension with:



```bash

npm run build

```



Preview the Vite output with:



```bash

npm run preview

```



\## Notes



This project was developed specifically around the \*\*ZLMN attendance workflow\*\* and its use of Google Sheets and Google Forms.



The extension is intended as a personal/student automation project and may require modification if the underlying attendance system, Google Forms, or Google Sheets structure changes.



\## Project



\*\*Attendance Assistant — Chrome Extension\*\*



Built as a student automation project to simplify and automate the repetitive attendance workflow used by the ZLMN system.



