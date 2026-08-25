import "./popup.css";

import type { Course } from "../shared/types";
import { addCourse, updateCourse } from "../storage/courseStorage";
import { renderCourses } from "./renderCourses";
import { getLatestAttendanceDate } from "../automation/csvChecker";

const form = document.getElementById("courseForm") as HTMLFormElement;

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const courseName = (
        document.getElementById("courseName") as HTMLInputElement
    ).value;

    const sheetUrl = (
        document.getElementById("sheetUrl") as HTMLInputElement
    ).value;

    const formUrl = (
        document.getElementById("formUrl") as HTMLInputElement
    ).value;

    const startTime = (
        document.getElementById("startTime") as HTMLInputElement
    ).value;

    const watchDuration = (
        document.getElementById("watchDuration") as HTMLInputElement
    ).value;

    const selectedDays: string[] = [];

    const dayCheckboxes = document.querySelectorAll(
        '#days input[type="checkbox"]'
    );

    dayCheckboxes.forEach((checkbox) => {

        const input = checkbox as HTMLInputElement;

        if (input.checked) {
            selectedDays.push(input.value);
        }

    });

    const course: Course = {
        id: crypto.randomUUID(),
        courseName,
        sheetUrl,
        formUrl,
        days: selectedDays,
        startTime,
        watchDurationMinutes: Number(watchDuration),
        enabled: true,
    };

    // Save the course first
    await addCourse(course);

    // Initialize baseline attendance date
    const latest = await getLatestAttendanceDate(course);

    if (latest) {

        course.lastAttendanceDate = latest;

        await updateCourse(course);

        console.log("📝 Initial attendance date:", latest);

    }

    await chrome.runtime.sendMessage({
        type: "REFRESH_ALARMS",
    });

    await renderCourses();

    console.log("✅ Course saved!");
    console.log(course);

    form.reset();

});

renderCourses();