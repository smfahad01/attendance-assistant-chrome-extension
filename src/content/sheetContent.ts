import { getTodaySheetFormat } from "../shared/utils";

console.log("📄 Sheet checker started");

async function checkAttendance() {

    const spreadsheetId = window.location.pathname.split("/")[3];

    const gid = new URL(window.location.href).searchParams.get("gid") ?? "0";

    const url =`https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`;

    const response = await fetch(url);

    console.log("Status:", response.status);

    const csv = await response.text();

    const firstRow = csv.split("\n")[0];

    const today = getTodaySheetFormat();

    console.clear();

    console.log("Looking for:", today);
    console.log(url);

    console.log(firstRow);

    if (firstRow.includes(today)) {

        console.log("✅ Attendance Found");

    } else {

        console.log("❌ Waiting...");

    }

}

checkAttendance();

setInterval(checkAttendance, 20000);