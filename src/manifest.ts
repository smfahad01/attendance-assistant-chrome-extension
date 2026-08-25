import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
    manifest_version: 3,

    name: "Attendance Assistant",

    version: "1.0.0",

    description:
        "Automatically submits attendance when a new attendance column appears.",

    permissions: [
        "storage",
        "tabs",
        "scripting",
        "alarms",
    ],

    host_permissions: [
    "https://docs.google.com/*",
    "https://accounts.google.com/*",
    "https://*.googleusercontent.com/*",
    ],
    content_scripts: [
        {
            matches: [
                "https://docs.google.com/forms/*",
            ],
            js: [
                "src/content/formContent.ts",
            ],
            run_at: "document_idle",
        },
    ],

    background: {
        service_worker: "src/background/background.ts",
        type: "module",
    },

    action: {
        default_popup: "src/popup/popup.html",
    },
});