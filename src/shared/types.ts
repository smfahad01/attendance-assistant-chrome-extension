export interface Course {
    id: string;

    courseName: string;

    sheetUrl: string;

    formUrl: string;

    days: string[];

    startTime: string;

    watchDurationMinutes: number;

    enabled: boolean;

    lastAttendanceDate?: string;
}