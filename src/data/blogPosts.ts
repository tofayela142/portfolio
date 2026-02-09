export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readingTime: string;
  tags: string[];
}

export const blogPosts: BlogPost[] = [
  {
    id: "1",
    slug: "getting-started-with-iot-raspberry-pi",
    title: "Getting Started with IoT Using Raspberry Pi",
    excerpt:
      "A beginner-friendly guide to setting up your first IoT project with Raspberry Pi and Python.",
    content: `
The Internet of Things (IoT) is transforming how we interact with the physical world. In this guide, I'll walk you through setting up your first IoT project using a Raspberry Pi.

## What You'll Need

- Raspberry Pi 5 (or 4)
- DHT22 temperature and humidity sensor
- Breadboard and jumper wires
- Python 3 installed

## Setting Up the Hardware

Connect the DHT22 sensor to your Raspberry Pi using the GPIO pins. The data pin connects to GPIO4, VCC to 3.3V, and GND to ground.

## Writing the Code

We'll use Python with the Adafruit DHT library to read sensor data. The code continuously monitors temperature and humidity, logging readings every 30 seconds.

## Conclusion

This is just the beginning of what's possible with IoT. From here, you can add more sensors, create dashboards, and even integrate machine learning for predictive analytics.
    `,
    date: "2025-12-15",
    readingTime: "5 min read",
    tags: ["IoT", "Raspberry Pi", "Python"],
  },
  {
    id: "2",
    slug: "android-development-jetpack-compose",
    title: "Modern Android Development with Jetpack Compose",
    excerpt:
      "Why Jetpack Compose is the future of Android UI development and how to get started.",
    content: `
Jetpack Compose has revolutionized Android UI development by introducing a declarative approach to building user interfaces.

## Why Jetpack Compose?

Traditional Android development with XML layouts was cumbersome and error-prone. Jetpack Compose simplifies this by letting you describe your UI as functions.

## Key Concepts

- **Composable Functions**: The building blocks of your UI
- **State Management**: React-like state handling with remember and mutableStateOf
- **Material Design 3**: Built-in support for the latest Material Design guidelines

## Getting Started

Start by creating a new Android project with Compose support, then build your first composable function.

## Conclusion

Jetpack Compose is the present and future of Android development. Start learning it today to stay ahead in the mobile development world.
    `,
    date: "2025-11-20",
    readingTime: "7 min read",
    tags: ["Android", "Kotlin", "Jetpack Compose"],
  },
  {
    id: "3",
    slug: "face-recognition-attendance-system",
    title: "Building a Face Recognition Attendance System",
    excerpt:
      "How I built an automated attendance system using face recognition technology to eliminate proxy attendance.",
    content: `
Proxy attendance is a significant issue in educational institutions. I decided to solve this problem using face recognition technology.

## The Problem

Traditional attendance methods are time-consuming and easily manipulated. Students can sign for absent classmates, making attendance records unreliable.

## The Solution

Using computer vision and face recognition APIs, I built a system that automatically identifies students and records their attendance in real-time.

## Technical Architecture

The system uses a webcam to capture faces, a face recognition model for identification, and a MySQL database for record storage. The frontend is built with PHP and JavaScript.

## Results

The system reduced proxy attendance by 95% and saved an average of 10 minutes per class session on attendance taking.
    `,
    date: "2025-10-05",
    readingTime: "6 min read",
    tags: ["Machine Learning", "Computer Vision", "Research"],
  },
];
