import { getCourses, deleteCourse } from "../storage/courseStorage";

export async function renderCourses(): Promise<void> {
    const coursesList = document.getElementById("coursesList");

    if (!coursesList) return;

    const courses = await getCourses();

    if (courses.length === 0) {
        coursesList.innerHTML = `
            <p>No courses added yet.</p>
        `;
        return;
    }

    coursesList.innerHTML = "";

    courses.forEach((course) => {
        const card = document.createElement("div");

        card.className = "course-card";

        card.innerHTML = `
            <h4>${course.courseName}</h4>

            <p>${course.days.join(" • ")}</p>

            <p>${course.startTime} • ${course.watchDurationMinutes} min</p>

            <button class="delete-btn">
                Delete
            </button>
        `;

        const deleteButton = card.querySelector(".delete-btn") as HTMLButtonElement;

        deleteButton.addEventListener("click", async () => {
            await deleteCourse(course.id);

            await renderCourses();
        });

        coursesList.appendChild(card);
    });
}