import { getCourses } from "../storage/courseStorage";
import { getLatestAttendanceDate } from "./csvChecker";
import {
    scheduleNextCourseAlarm,
    WATCH_ALARM_SUFFIX,
} from "./alarms";
import type { Course } from "../shared/types";
import type { PendingSubmissions } from "../shared/pendingSubmission";

const WATCH_INTERVAL_MINUTES = 0.5; // 30 seconds

export async function handleAlarm(
    alarmName: string
): Promise<void> {

    const isWatchAlarm =
        alarmName.endsWith(WATCH_ALARM_SUFFIX);

    const courseId = isWatchAlarm
        ? alarmName.slice(
            0,
            -WATCH_ALARM_SUFFIX.length
        )
        : alarmName;

    const courses = await getCourses();

    const course = courses.find(
        c => c.id === courseId
    );

    if (!course) {
        return;
    }

    /*
     * ==========================================
     * START ALARM
     * ==========================================
     *
     * Fires at the scheduled class start time.
     */

    if (!isWatchAlarm) {

        console.log("================================");

        console.log(
            `🚀 Starting attendance watch: ${course.courseName}`
        );

        const watchEnd =
            Date.now() +
            course.watchDurationMinutes * 60 * 1000;

        // Store when the monitoring period ends.
        await chrome.storage.local.set({
            [`watchEnd:${course.id}`]: watchEnd,
        });

        // Check immediately when the class starts.
        const foundNewAttendance =
            await checkCourseAttendance(course);

        if (foundNewAttendance) {

            await stopWatch(course);

            return;
        }

        // Continue checking every 30 seconds.
        await chrome.alarms.create(
            `${course.id}${WATCH_ALARM_SUFFIX}`,
            {
                delayInMinutes: WATCH_INTERVAL_MINUTES,
                periodInMinutes: WATCH_INTERVAL_MINUTES,
                persistAcrossSessions: true,
            }
        );

        console.log(
            `👀 Watching ${course.courseName} for ${course.watchDurationMinutes} minutes.`
        );

        return;
    }

    /*
     * ==========================================
     * WATCH ALARM
     * ==========================================
     *
     * Runs approximately every 30 seconds.
     */

    const result =
        await chrome.storage.local.get(
            `watchEnd:${course.id}`
        );

    const watchEnd =
        result[`watchEnd:${course.id}`] as
        | number
        | undefined;

    // Watch period has ended.
    if (
        !watchEnd ||
        Date.now() >= watchEnd
    ) {

        console.log(
            `⏹️ Watch period ended: ${course.courseName}`
        );

        await stopWatch(course);

        return;
    }

    console.log(
        `🔎 Checking ${course.courseName}...`
    );

    const foundNewAttendance =
        await checkCourseAttendance(course);

    if (foundNewAttendance) {

        await stopWatch(course);
    }
}


/*
 * ==========================================
 * CHECK ATTENDANCE
 * ==========================================
 */

async function checkCourseAttendance(
    course: Course
): Promise<boolean> {

    const latest =
        await getLatestAttendanceDate(course);

    console.log("================================");

    console.log(
        "Course:",
        course.courseName
    );

    if (!latest) {

        console.log(
            "❌ Couldn't find attendance date."
        );

        return false;
    }

    console.log(
        "Saved:",
        course.lastAttendanceDate
    );

    console.log(
        "Latest:",
        latest
    );

    /*
     * No new attendance yet.
     */

    if (
        latest === course.lastAttendanceDate
    ) {

        console.log(
            "✅ No new attendance."
        );

        return false;
    }

    /*
     * Get all pending submissions.
     */

    const pendingResult =
        await chrome.storage.local.get(
            "pendingSubmissions"
        );

    const pendingSubmissions =
        (pendingResult.pendingSubmissions ||
            {}) as PendingSubmissions;

    /*
     * Check ONLY this course.
     *
     * A pending submission for CSE423
     * must not block CSE340.
     */

    const existingPending =
        pendingSubmissions[course.id];

    if (existingPending) {

        console.log(
            `⚠️ Submission already pending for ${course.courseName}.`
        );

        return true;
    }

    console.log(
        "🚀 New attendance detected."
    );

    /*
     * Remember what we're about to submit.
     *
     * Store it under this course's ID.
     */

    pendingSubmissions[course.id] = {
        courseId: course.id,
        attendanceDate: latest,
    };

    await chrome.storage.local.set({
        pendingSubmissions,
    });

    console.log(
        `📝 Pending submission saved for ${course.courseName}: ${latest}`
    );

    /*
     * Open the Google Form.
     *
     * The course ID is included in the URL hash
     * so formContent.ts knows which course
     * this form belongs to.
     */

    console.log(
        `🚀 Opening attendance form: ${course.courseName}`
    );

    await chrome.tabs.create({
        url: `${course.formUrl}#attendance-course=${encodeURIComponent(course.id)}`,
        active: false,
    });

    return true;
}


/*
 * ==========================================
 * STOP WATCH
 * ==========================================
 */

async function stopWatch(
    course: Course
): Promise<void> {

    await chrome.alarms.clear(
        `${course.id}${WATCH_ALARM_SUFFIX}`
    );

    await chrome.storage.local.remove(
        `watchEnd:${course.id}`
    );

    /*
     * Schedule the next occurrence of this course.
     */

    await scheduleNextCourseAlarm(
        course,
        new Date()
    );

    console.log(
        `📅 Next ${course.courseName} alarm scheduled.`
    );
}