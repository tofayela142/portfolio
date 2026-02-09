export interface SkillGroup {
  title: string;
  icon: string;
  skills: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: "Programming Languages",
    icon: "Code2",
    skills: ["Java", "Kotlin", "Python", "C/C++", "MATLAB"],
  },
  {
    title: "Mobile & Software Development",
    icon: "Smartphone",
    skills: [
      "Android Development",
      "Jetpack Compose",
      "MySQL",
      "Desktop Applications",
    ],
  },
  {
    title: "IoT & Embedded Systems",
    icon: "Cpu",
    skills: ["Raspberry Pi", "Sensor Integration", "IoT System Design"],
  },
  {
    title: "AI / ML & Computer Vision",
    icon: "Brain",
    skills: ["Machine Learning", "OpenCV", "Face Recognition"],
  },
  {
    title: "Tools & Platforms",
    icon: "Wrench",
    skills: ["Git & GitHub", "Google Maps API", "Photoshop"],
  },
];
