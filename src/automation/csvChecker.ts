import type { Course } from "../shared/types";

export async function getLatestAttendanceDate(
    course: Course
): Promise<string | null> {

    const spreadsheetId =
        course.sheetUrl.split("/")[5];

    const gid =
        new URL(course.sheetUrl)
            .searchParams
            .get("gid") ?? "0";

    const csvUrl =
        `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`;

    const response = await fetch(csvUrl, {
        cache: "no-store",
    });

    if (!response.ok) {

        console.error(
            `❌ Google Sheet request failed: ${response.status} ${response.statusText}`
        );

        return null;
    }

    const csv = await response.text();

    const header = csv.split("\n")[0];

    const cells = header.split(",");

    const dateRegex =
        /^\d{1,2}\s[A-Za-z]{3}\s\d{4}$/;

    const dates = cells.filter(
        cell => dateRegex.test(cell.trim())
    );

    if (dates.length === 0) {

        console.log(
            "❌ No attendance dates found in sheet."
        );

        return null;
    }

    const latest =
        dates[dates.length - 1].trim();

    console.log(
        "📅 Latest attendance date:",
        latest
    );

    return latest;
}