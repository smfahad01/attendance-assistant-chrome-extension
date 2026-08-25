import {
    reconcileAttendanceDates,
} from "../automation/reconciliation";

(globalThis as any).reconcileAttendanceDates =
    reconcileAttendanceDates;

import {
    createCourseAlarms,
    createReconciliationAlarm,
    RECONCILIATION_ALARM_NAME,
} from "../automation/alarms";

import { handleAlarm } from "../automation/scheduler";

import {
    getCourses,
    saveCourses,
} from "../storage/courseStorage";

import type { PendingSubmissions } from "../shared/pendingSubmission";

console.log("🚀 Background Started");

/*
 * ==========================================
 * EXTENSION INSTALLED
 * ==========================================
 */

chrome.runtime.onInstalled.addListener(async () => {

    await createCourseAlarms();

    await createReconciliationAlarm();

});

/*
 * ==========================================
 * CHROME STARTUP
 * ==========================================
 */

chrome.runtime.onStartup.addListener(async () => {

    await createCourseAlarms();

    await createReconciliationAlarm();

});

/*
 * ==========================================
 * ALARMS
 * ==========================================
 *
 * Handles:
 *
 * course.id
 *
 * course.id + ":watch"
 *
 * attendance-reconciliation
 *
 */

chrome.alarms.onAlarm.addListener(async (alarm) => {

    console.log(
        `⏰ Alarm fired: ${alarm.name}`
    );

    /*
     * Daily attendance reconciliation.
     */

    if (
        alarm.name ===
        RECONCILIATION_ALARM_NAME
    ) {

        await reconcileAttendanceDates();

        return;
    }

    /*
     * Normal course/watch alarms.
     */

    await handleAlarm(alarm.name);

});

/*
 * ==========================================
 * MESSAGES
 * ==========================================
 */

chrome.runtime.onMessage.addListener(async (message) => {

    /*
     * Manual reconciliation test.
     */

    if (message.type === "TEST_RECONCILIATION") {

        await reconcileAttendanceDates();

        return;
    }


    /*
     * Refresh alarms after adding or
     * changing a course.
     *
     * createCourseAlarms() uses clearAll(),
     * so the reconciliation alarm must also
     * be recreated afterwards.
     */

    if (message.type === "REFRESH_ALARMS") {

        await createCourseAlarms();

        await createReconciliationAlarm();

        return;
    }


    /*
     * Attendance form successfully submitted.
     */

    if (message.type === "ATTENDANCE_SUBMITTED") {

        /*
         * The form content script MUST provide
         * the course ID.
         */

        const courseId =
            message.courseId as string | undefined;

        if (!courseId) {

            console.log(
                "❌ ATTENDANCE_SUBMITTED received without courseId."
            );

            return;
        }

        const result =
            await chrome.storage.local.get(
                "pendingSubmissions"
            );

        const pendingSubmissions =
            (result.pendingSubmissions ||
                {}) as PendingSubmissions;

        /*
         * Get the pending submission for
         * THIS specific course.
         */

        const pending =
            pendingSubmissions[courseId];

        if (!pending) {

            console.log(
                `❌ No pending submission for course: ${courseId}`
            );

            return;
        }

        const courses =
            await getCourses();

        const course =
            courses.find(
                c => c.id === courseId
            );

        if (!course) {

            console.log(
                "❌ Course not found."
            );

            return;
        }

        /*
         * Save the attendance date that
         * triggered this submission.
         */

        course.lastAttendanceDate =
            pending.attendanceDate;

        await saveCourses(courses);

        /*
         * Remove ONLY this course's
         * pending submission.
         */

        delete pendingSubmissions[courseId];

        await chrome.storage.local.set({
            pendingSubmissions,
        });

        console.log(
            "✅ Updated lastAttendanceDate:",
            course.lastAttendanceDate
        );

        console.log(
            `✅ Cleared pending submission for ${course.courseName}`
        );

    }

});