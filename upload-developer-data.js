const admin = require("firebase-admin");
const path = require("path");

// Initialize Firebase Admin (uses your environment)
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT || "./firebase-key.json";
if (!admin.apps.length) {
  try {
    const serviceAccount = require(path.resolve(serviceAccountPath));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } catch (err) {
    console.error("❌ Firebase service account key not found. Make sure FIREBASE_SERVICE_ACCOUNT is set or firebase-key.json exists.");
    process.exit(1);
  }
}

const db = admin.firestore();
const DEMO_USERNAME = "Developer";

async function uploadDeveloperData() {
  try {
    console.log("🔍 Finding Developer profile...");
    
    // Find Developer profile
    const profilesRef = db.collection("profiles");
    const q = profilesRef.where("username_lower", "==", DEMO_USERNAME.toLowerCase());
    const profileSnap = await q.get();
    
    if (profileSnap.empty) {
      console.error("❌ Developer profile not found. Create it first in Firestore.");
      process.exit(1);
    }
    
    const userId = profileSnap.docs[0].id;
    console.log(`✅ Found profile: ${userId}`);
    
    // Experience data
    const experiences = [
      {
        position: "Research Assistant",
        company: "NSTU VTS",
        start_date: "2023-03-01",
        end_date: "2023-05-31",
        description: "VTS-NSTU: An Android based Vehicle Tracking App for the NSTU Students. The NSTU Vehicle Tracking System (NSTU VTS) is an Android app designed to help NSTU students track campus vehicles in real time. Using Google Maps, the app shows live locations by fetching latitude and longitude data from a database, making campus transit more accessible and reliable.",
        sort_order: 1,
      },
      {
        position: "Lead Developer",
        company: "Banbeis Funded Project",
        start_date: "2024-06-01",
        end_date: null,
        description: "Smart Fish Farm Monitoring and Management System using IoT and Machine Learning (Funded by Banbeis). Led the development of an IoT and ML-powered system to optimize fish farming by monitoring water quality (pH, temperature, turbidity, dissolved oxygen) in real-time using sensor networks and Raspberry Pi 5. Designed an automated feeding system with predictive schedules and initiated ML-based optimization for improved fish yield.",
        sort_order: 2,
      },
      {
        position: "Software Developer",
        company: "NSTU",
        start_date: "2024-08-01",
        end_date: "2025-01-31",
        description: "Student Management System (SMS). The Student Management Software (SMS) is a desktop-based solution aimed at providing a comprehensive platform for managing student attendance, grades, and fees at Noakhali Science & Technology University (NSTU). This software automates routine tasks for teachers, simplifies the fee payment process for students, and allows administrators to manage academic records efficiently.",
        sort_order: 3,
      },
      {
        position: "Developer",
        company: "Educational Institution",
        start_date: "2025-01-01",
        end_date: null,
        description: "Automated Attendance Management by Face Recognition. This project aims to develop a real-time, automated attendance system using facial recognition technology to replace manual processes in educational institutions. By integrating face detection with a web-based interface, the system ensures accurate, error-free attendance tracking while eliminating proxy attendance.",
        sort_order: 4,
      },
    ];
    
    // Education data
    const educations = [
      {
        degree: "Bachelor of Science",
        institution: "Noakhali Science and Technology University",
        fieldOfStudy: "BSc",
        field: "Computer Science and Telecommunication Engineering (CSTE)",
        startYear: 2022,
        endYear: 2026,
        cgpa: null,
        others: null,
        start_date: "2022-01-01",
        end_date: "2026-12-31",
        sort_order: 1,
      },
    ];
    
    // Skills data
    const skillGroups = [
      {
        group_name: "Programming Languages",
        skills: ["Java", "Kotlin", "Python", "C/C++", "Matlab"],
        sort_order: 1,
      },
      {
        group_name: "IoT & Hardware",
        skills: ["IoT (Raspberry Pi)", "Sensor Integration", "Machine Learning"],
        sort_order: 2,
      },
      {
        group_name: "Databases & Backend",
        skills: ["MySQL"],
        sort_order: 3,
      },
      {
        group_name: "Mobile Development",
        skills: ["Jetpack Compose"],
        sort_order: 4,
      },
      {
        group_name: "Design & Tools",
        skills: ["OpenCV", "Graphics Design with Photoshop"],
        sort_order: 5,
      },
    ];
    
    // Languages data
    const languages = [
      {
        language: "English",
        proficiency: "Fluent",
        sort_order: 1,
      },
      {
        language: "Bangla",
        proficiency: "Fluent",
        sort_order: 2,
      },
      {
        language: "Hindi",
        proficiency: "Moderate",
        sort_order: 3,
      },
    ];
    
    // Upload Experience
    console.log("\n📝 Uploading experience...");
    const expRef = db.collection("profiles").doc(userId).collection("experience");
    for (const exp of experiences) {
      await expRef.add(exp);
      console.log(`  ✅ Added: ${exp.position} at ${exp.company}`);
    }
    
    // Upload Education
    console.log("\n🎓 Uploading education...");
    const eduRef = db.collection("profiles").doc(userId).collection("education");
    for (const edu of educations) {
      await eduRef.add(edu);
      console.log(`  ✅ Added: ${edu.degree} from ${edu.institution}`);
    }
    
    // Upload Skills
    console.log("\n💻 Uploading skills...");
    const skillRef = db.collection("profiles").doc(userId).collection("skill_groups");
    for (const skill of skillGroups) {
      await skillRef.add(skill);
      console.log(`  ✅ Added: ${skill.group_name}`);
    }
    
    // Upload Languages
    console.log("\n🌐 Uploading languages...");
    const langRef = db.collection("profiles").doc(userId).collection("languages");
    for (const lang of languages) {
      await langRef.add(lang);
      console.log(`  ✅ Added: ${lang.language}`);
    }
    
    console.log("\n✨ All data uploaded successfully!");
    console.log("🔄 Your homepage will automatically load this data from Firebase.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error uploading data:", error.message);
    process.exit(1);
  }
}

uploadDeveloperData();
