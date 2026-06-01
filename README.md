# HealthMind AI 🩺🧠

HealthMind AI is a comprehensive, AI-powered healthcare application built with React Native and Expo. It provides users with a complete suite of tools to manage their physical and mental well-being, book doctor appointments, track medications, and connect with their families.

## ✨ Features

- **👨‍⚕️ Doctor Consultations**: Book appointments, find nearby hospitals on an interactive map, and engage in live chat or video consultations with healthcare professionals.
- **💊 Medication Management**: Track your daily medications, set up personalized reminders, and view detailed information about your prescriptions.
- **😊 Mood & Mental Health Tracking**: Log your daily moods, view historical mood trends, and receive AI-driven insights to improve your mental well-being.
- **👨‍👩‍👧‍👦 Family Sharing**: Invite family members, share health reports, and keep your loved ones updated on your health status.
- **📊 Health Analytics**: Visualize your health scores, maintain wellness streaks, and get actionable insights from AI.

## 🚀 Tech Stack

- **Framework**: React Native & Expo (Expo Router)
- **Navigation**: File-based routing with Expo Router
- **Backend & Database**: Firebase (Authentication & Firestore)
- **Maps**: React Native Maps
- **UI/UX**: Custom components, React Native Reanimated, and Blur effects
- **Language**: TypeScript

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18 or newer recommended)
- npm or yarn
- Expo CLI
- Expo Go app on your physical device (or an iOS/Android simulator)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rudrodeb029/Myhealth.git
   cd Myhealth
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Firebase:**
   - Create a project on [Firebase Console](https://console.firebase.google.com/).
   - Add your Firebase configuration to `src/services/firebaseConfig.ts`.

4. **Start the application:**
   ```bash
   npx expo start
   ```

5. **Run on your device:**
   - Open the **Expo Go** app on your phone.
   - Scan the QR code displayed in your terminal.

## 📱 Project Structure

- `app/`: Expo Router screens and layouts.
- `src/components/`: Reusable UI components (Cards, Charts, Modals, Maps).
- `src/contexts/`: React Contexts for state management (Auth, Family, Health, Medication, Mood).
- `src/screens/`: Screen-specific sub-components and logic.
- `src/services/`: External service integrations (Firebase, Auth).
- `src/theme/`: Centralized design system (Colors, Spacing, Typography).
- `assets/`: Images, icons, and static resources.

## 📄 License

This project is licensed under the MIT License.
