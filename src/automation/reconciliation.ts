import {
    getCourses,
    saveCourses,
} from "../storage/courseStorage";

import {
    getLatestAttendanceDate,
} from "./csvChecker";

import type { PendingSubmissions } from "../shared/pendingSubmission";


/*
 * ==========================================
 * RECONCILE ATTENDANCE DATES
 * ==========================================
 *
 * This runs outside the normal attendance
 * watch window.
 *
 * The CSV/sheet is treated as the source
 * of truth for the latest attendance date.
 *
 * If the CSV has a newer date than the
 * saved date, update lastAttendanceDate.
 *
 * Any pending submission for that course is
 * considered stale after reconciliation
 * and is removed.
 */

export async function reconcileAttendanceDates(): Promise<void> {

    console.log(
        "🔄 Starting attendance reconciliation..."
    );

    const courses = await getCourses();

    const pendingResult =
        await chrome.storage.local.get(
            "pendingSubmissions"
        );

    const pendingSubmissions =
        (pendingResult.pendingSubmissions ||
            {}) as PendingSubmissions;


    let coursesChanged = false;
    let pendingChanged = false;


    for (const course of courses) {

        if (!course.enabled) {
            continue;
        }


        /*
         * Print the course BEFORE fetching its
         * latest date so the csvChecker log
         * clearly belongs to this course.
         */

        console.log(
            "================================"
        );

        console.log(
            "Course:",
            course.courseName
        );

        console.log(
            "Saved:",
            course.lastAttendanceDate
        );


        const latest =
            await getLatestAttendanceDate(course);


        console.log(
            "Latest:",
            latest
        );


        if (!latest) {

            console.log(
                `❌ Could not determine latest attendance for ${course.courseName}.`
            );

            continue;
        }


        /*
         * ==========================================
         * PARSE DATES
         * ==========================================
         */

        const savedTime =
            course.lastAttendanceDate
                ? parseAttendanceDate(
                    course.lastAttendanceDate
                )
                : null;

        const latestTime =
            parseAttendanceDate(
                latest
            );


        if (
            savedTime === null ||
            latestTime === null
        ) {

            console.log(
                `⚠️ Could not compare dates for ${course.courseName}.`
            );

            continue;
        }


        /*
         * ==========================================
         * NEWER ATTENDANCE FOUND
         * ==========================================
         *
         * The watch window has already ended,
         * so the CSV/sheet is now authoritative.
         */

        if (latestTime > savedTime) {

            console.log(
                `🔄 Updating ${course.courseName}: ${course.lastAttendanceDate} → ${latest}`
            );


            course.lastAttendanceDate =
                latest;

            coursesChanged = true;


            /*
             * Any pending submission for this
             * course is now stale because the
             * CSV has already confirmed the
             * attendance date.
             */

            if (
                pendingSubmissions[course.id]
            ) {

                console.log(
                    `🧹 Clearing stale pending submission for ${course.courseName}.`
                );

                delete pendingSubmissions[
                    course.id
                ];

                pendingChanged = true;
            }


            continue;
        }


        /*
         * ==========================================
         * SAME DATE
         * ==========================================
         */

        if (latestTime === savedTime) {

            console.log(
                "✅ Saved date is already up to date."
            );


            /*
             * If a pending submission remains
             * even though the CSV already matches
             * the saved date, it is stale.
             */

            if (
                pendingSubmissions[course.id]
            ) {

                console.log(
                    `🧹 Clearing stale pending submission for ${course.courseName}.`
                );

                delete pendingSubmissions[
                    course.id
                ];

                pendingChanged = true;
            }


            continue;
        }


        /*
         * ==========================================
         * CSV DATE IS OLDER
         * ==========================================
         *
         * Never move the saved date backwards.
         */

        console.log(
            `⚠️ CSV date is older than saved date for ${course.courseName}. No change made.`
        );
    }


    /*
     * ==========================================
     * SAVE COURSES
     * ==========================================
     */

    if (coursesChanged) {

        console.log(
            "💾 Saving reconciled courses..."
        );

        await saveCourses(courses);
    }


    /*
     * ==========================================
     * SAVE PENDING SUBMISSIONS
     * ==========================================
     */

    if (pendingChanged) {

        await chrome.storage.local.set({
            pendingSubmissions,
        });
    }


    console.log(
        "✅ Attendance reconciliation complete."
    );
}


/*
 * ==========================================
 * DATE PARSER
 * ==========================================
 *
 * Converts:
 *
 * "19 Aug 2026"
 *
 * into a timestamp so dates can be compared.
 */

function parseAttendanceDate(
    value: string
): number | null {

    const match =
        value.match(
            /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/
        );

    if (!match) {
        return null;
    }


    const day =
        Number(match[1]);

    const month =
        match[2];

    const year =
        Number(match[3]);


    const months: Record<string, number> = {

        Jan: 0,
        Feb: 1,
        Mar: 2,
        Apr: 3,
        May: 4,
        Jun: 5,
        Jul: 6,
        Aug: 7,
        Sep: 8,
        Oct: 9,
        Nov: 10,
        Dec: 11,

    };


    const monthIndex =
        months[month];


    if (monthIndex === undefined) {
        return null;
    }


    return Date.UTC(
        year,
        monthIndex,
        day
    );
}