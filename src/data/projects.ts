export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  techStack: string[];
  category: "android" | "iot" | "ml" | "research";
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

export const projects: Project[] = [
  {
    id: "1",
    slug: "vts-nstu",
    title: "VTS-NSTU – Vehicle Tracking System",
    description:
      "Android app for real-time campus vehicle tracking using Google Maps and live GPS data.",
    longDescription:
      "A comprehensive vehicle tracking system designed for Noakhali Science and Technology University campus. The app provides real-time location data for campus vehicles, helping students and staff plan their commute efficiently. Features include live GPS tracking, route history, estimated arrival times, and push notifications.",
    techStack: ["Android", "Java", "Kotlin", "Google Maps API", "MySQL"],
    category: "android",
    githubUrl: "https://github.com",
    featured: true,
  },
  {
    id: "2",
    slug: "smart-fish-farm",
    title: "Smart Fish Farm Monitoring System",
    description:
      "IoT + ML system for real-time water quality monitoring and automated feeding using Raspberry Pi 5. Funded by Banbeis.",
    longDescription:
      "A cutting-edge IoT and Machine Learning project funded by Banbeis that revolutionizes aquaculture. The system monitors water quality parameters in real-time using various sensors connected to a Raspberry Pi 5. Machine learning algorithms optimize feeding schedules and predict optimal conditions for fish growth, significantly improving yield.",
    techStack: ["IoT", "Raspberry Pi", "Sensors", "Python", "Machine Learning"],
    category: "iot",
    githubUrl: "https://github.com",
    featured: true,
  },
  {
    id: "3",
    slug: "student-management-system",
    title: "Student Management System",
    description:
      "Desktop application for attendance, grading, and fee management — an offline-first university system.",
    longDescription:
      "A robust desktop application designed for university administration. It manages student attendance records, grading systems, and fee management with an offline-first approach, ensuring reliability even without internet connectivity. Features include automated grade calculation, attendance reports, and fee tracking.",
    techStack: ["Java", "Python", "MySQL"],
    category: "research",
    githubUrl: "https://github.com",
    featured: true,
  },
  {
    id: "4",
    slug: "automated-attendance-face-recognition",
    title: "Automated Attendance by Face Recognition",
    description:
      "Real-time facial recognition-based attendance system that eliminates proxy attendance.",
    longDescription:
      "An innovative attendance management system that leverages face recognition technology to automate the attendance process. The system captures and identifies students in real-time, eliminating the possibility of proxy attendance. It includes a web-based dashboard for administrators to monitor attendance records and generate reports.",
    techStack: ["PHP", "JavaScript", "MySQL", "Face Recognition API"],
    category: "ml",
    githubUrl: "https://github.com",
    featured: false,
  },
];

export const categories = [
  { value: "all", label: "All" },
  { value: "android", label: "Android" },
  { value: "iot", label: "IoT" },
  { value: "ml", label: "ML" },
  { value: "research", label: "Research" },
] as const;
