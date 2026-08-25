export interface PendingSubmission {
    courseId: string;
    attendanceDate: string;
}

export interface PendingSubmissions {
    [courseId: string]: PendingSubmission;
}