import { getCourses } from "../storage/courseStorage";
import type { Course } from "../shared/types";

const DAY_MAP: Record<string, number> = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
};

export const WATCH_ALARM_SUFFIX = ":watch";

/*
 * ==========================================
 * RECONCILIATION ALARM
 * ==========================================
 *
 * Runs once every 24 hours.
 *
 * This is separate from the normal course
 * attendance watch alarms.
 */

export const RECONCILIATION_ALARM_NAME =
    "attendance-reconciliation";

const RECONCILIATION_INTERVAL_MINUTES =
    24 * 60;


/*
 * ==========================================
 * NEXT COURSE TIME
 * ==========================================
 */

function getNextCourseTime(
    course: Course,
    from: Date
): Date | null {

    const [hour, minute] = course.startTime
        .split(":")
        .map(Number);

    let nextAlarm: Date | null = null;

    for (const day of course.days) {

        const targetDay = DAY_MAP[day];

        if (targetDay === undefined) continue;

        const candidate = new Date(from);

        let daysUntil =
            targetDay - candidate.getDay();

        if (daysUntil < 0) {
            daysUntil += 7;
        }

        candidate.setDate(
            candidate.getDate() + daysUntil
        );

        candidate.setHours(
            hour,
            minute,
            0,
            0
        );

        if (
            daysUntil === 0 &&
            candidate.getTime() <= from.getTime()
        ) {
            candidate.setDate(
                candidate.getDate() + 7
            );
        }

        if (
            nextAlarm === null ||
            candidate.getTime() < nextAlarm.getTime()
        ) {
            nextAlarm = candidate;
        }
    }

    return nextAlarm;
}


/*
 * ==========================================
 * SCHEDULE NEXT COURSE
 * ==========================================
 */

export async function scheduleNextCourseAlarm(
    course: Course,
    from: Date = new Date()
): Promise<void> {

    if (!course.enabled) return;

    const nextAlarm =
        getNextCourseTime(course, from);

    if (!nextAlarm) return;

    await chrome.alarms.create(course.id, {
        when: nextAlarm.getTime(),
        persistAcrossSessions: true,
    });

    console.log(
        `⏰ ${course.courseName} scheduled for ${nextAlarm.toLocaleString()}`
    );
}


/*
 * ==========================================
 * ACTIVE WATCH WINDOW
 * ==========================================
 */

/*
 * Checks whether the course is currently inside
 * today's attendance watch window.
 */

export function getActiveWatchEnd(
    course: Course,
    now: Date = new Date()
): number | null {

    const [hour, minute] = course.startTime
        .split(":")
        .map(Number);

    const start = new Date(now);

    start.setHours(
        hour,
        minute,
        0,
        0
    );

    // Today must be one of the selected class days.
    const todayName = Object.keys(DAY_MAP)
        .find(day => DAY_MAP[day] === now.getDay());

    if (!todayName || !course.days.includes(todayName)) {
        return null;
    }

    const end =
        start.getTime() +
        course.watchDurationMinutes * 60 * 1000;

    // Not started yet.
    if (now.getTime() < start.getTime()) {
        return null;
    }

    // Watch window has already ended.
    if (now.getTime() >= end) {
        return null;
    }

    return end;
}


/*
 * ==========================================
 * RESUME ACTIVE WATCHES
 * ==========================================
 */

export async function resumeActiveWatches(): Promise<void> {

    const courses = await getCourses();

    const now = new Date();

    for (const course of courses) {

        if (!course.enabled) continue;

        const watchEnd =
            getActiveWatchEnd(course, now);

        if (!watchEnd) continue;

        console.log(
            `🔄 Resuming active watch: ${course.courseName}`
        );

        await chrome.storage.local.set({
            [`watchEnd:${course.id}`]: watchEnd,
        });

        await chrome.alarms.create(
            `${course.id}${WATCH_ALARM_SUFFIX}`,
            {
                delayInMinutes: 0.5,
                periodInMinutes: 0.5,
                persistAcrossSessions: true,
            }
        );
    }
}


/*
 * ==========================================
 * CREATE RECONCILIATION ALARM
 * ==========================================
 */

export async function createReconciliationAlarm(): Promise<void> {

    await chrome.alarms.create(
        RECONCILIATION_ALARM_NAME,
        {
            delayInMinutes:
                RECONCILIATION_INTERVAL_MINUTES,

            periodInMinutes:
                RECONCILIATION_INTERVAL_MINUTES,

            persistAcrossSessions: true,
        }
    );

    console.log(
        "🔄 Daily attendance reconciliation alarm scheduled."
    );
}


/*
 * ==========================================
 * CREATE COURSE ALARMS
 * ==========================================
 */

export async function createCourseAlarms(): Promise<void> {

    await chrome.alarms.clearAll();

    const courses = await getCourses();

    for (const course of courses) {

        if (!course.enabled) continue;

        /*
         * If we're currently inside this course's
         * attendance window, resume monitoring.
         */

        const activeWatch =
            getActiveWatchEnd(course);

        if (activeWatch) {

            await chrome.storage.local.set({
                [`watchEnd:${course.id}`]: activeWatch,
            });

            await chrome.alarms.create(
                `${course.id}${WATCH_ALARM_SUFFIX}`,
                {
                    delayInMinutes: 0.5,
                    periodInMinutes: 0.5,
                    persistAcrossSessions: true,
                }
            );

            console.log(
                `🔄 ${course.courseName} is currently in its watch window.`
            );

            continue;
        }

        await scheduleNextCourseAlarm(course);
    }
}