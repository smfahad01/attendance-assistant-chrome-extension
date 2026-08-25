import type { Course } from "../shared/types";
import { STORAGE_KEY } from "../shared/constants";

/**
 * Returns all saved courses.
 */
export async function getCourses(): Promise<Course[]> {

    const { [STORAGE_KEY]: courses = [] } =
        await chrome.storage.local.get(STORAGE_KEY);

    return courses as Course[];

}

/**
 * Saves the entire course list.
 */
export async function saveCourses(courses: Course[]): Promise<void> {

    console.log("💾 Saving courses...");
    console.log(courses);

    await chrome.storage.local.set({
        [STORAGE_KEY]: courses,
    });

    const saved = await chrome.storage.local.get(STORAGE_KEY);

    console.log("✅ Saved to storage:");
    console.log(saved[STORAGE_KEY]);

}

/**
 * Adds a new course.
 */
export async function addCourse(course: Course): Promise<void> {

    const courses = await getCourses();

    courses.push(course);

    await saveCourses(courses);

}

/**
 * Updates an existing course.
 */
export async function updateCourse(updatedCourse: Course): Promise<void> {

    const courses = await getCourses();

    const updatedCourses = courses.map(course =>
        course.id === updatedCourse.id
            ? updatedCourse
            : course
    );

    await saveCourses(updatedCourses);

}

/**
 * Deletes a course.
 */
export async function deleteCourse(id: string): Promise<void> {

    const courses = await getCourses();

    const remainingCourses = courses.filter(
        course => course.id !== id
    );

    await saveCourses(remainingCourses);

}