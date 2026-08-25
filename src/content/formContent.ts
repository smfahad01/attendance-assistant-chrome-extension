import type { PendingSubmissions } from "../shared/pendingSubmission";

console.log("📝 Form Content Loaded");

async function submitAttendance() {

    /*
     * The scheduler puts the course ID in the
     * Google Form URL hash.
     *
     * Example:
     * #attendance-course=abc123
     */

    const hash =
        window.location.hash;

    const prefix =
        "#attendance-course=";

    if (!hash.startsWith(prefix)) {

        console.log(
            "❌ No attendance course ID found in form URL."
        );

        return;
    }

    const courseId =
        decodeURIComponent(
            hash.slice(prefix.length)
        );

    if (!courseId) {

        console.log(
            "❌ Course ID is empty."
        );

        return;
    }

    /*
     * Check whether this specific course
     * has a pending submission.
     */

    const result =
        await chrome.storage.local.get(
            "pendingSubmissions"
        );

    const pendingSubmissions =
        (result.pendingSubmissions ||
            {}) as PendingSubmissions;

    const pendingSubmission =
        pendingSubmissions[courseId];

    if (!pendingSubmission) {

        console.log(
            `❌ No pending submission for course: ${courseId}`
        );

        return;
    }

    console.log(
        `📝 Pending submission found for course: ${courseId}`
    );

    console.log(
        `📅 Attendance date: ${pendingSubmission.attendanceDate}`
    );

    /*
     * Wait for Google Form to finish rendering.
     */

    await new Promise(
        resolve => setTimeout(resolve, 2000)
    );

    /*
     * Tick "Record email" if present.
     */

    const checkbox =
        document.querySelector(
            'div[role="checkbox"]'
        ) as HTMLElement | null;

    if (checkbox) {

        console.log(
            "☑️ Checking email box"
        );

        checkbox.click();

        await new Promise(
            resolve => setTimeout(resolve, 500)
        );
    }

    /*
     * Find the Submit button.
     */

    const submitButton =
        Array.from(
            document.querySelectorAll(
                'div[role="button"]'
            )
        ).find(
            button =>
                button.textContent?.trim() === "Submit"
        ) as HTMLElement | undefined;

    if (!submitButton) {

        console.log(
            "❌ Submit button not found."
        );

        return;
    }

    console.log(
        `🚀 Clicking Submit for course: ${courseId}`
    );

    submitButton.click();

    /*
     * Give Google Forms a few seconds to submit,
     * then notify the background script which
     * course was submitted.
     */

    setTimeout(() => {

        console.log(
            `📨 Sending ATTENDANCE_SUBMITTED for course: ${courseId}`
        );

        chrome.runtime.sendMessage({
            type: "ATTENDANCE_SUBMITTED",
            courseId: courseId,
        });

    }, 3000);
}

window.addEventListener(
    "load",
    submitAttendance
);