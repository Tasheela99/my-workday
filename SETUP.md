# Daily Tasks Tracker

A modern, responsive daily task tracking application built with Angular 20, Angular Material, and Firebase. Track your daily progress with start/end times, dates, and organize all your tasks in one place.

## Features

- **User Authentication**: Secure sign up and sign in with Firebase Auth
- **Task Management**: Add daily tasks with title, date, start time, and end time
- **Task Viewing**: View all your tasks in a beautiful Material Design interface
- **Duration Calculation**: Automatically calculates task duration
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Real-time Database**: All data is stored securely in Firebase Firestore

## Technologies Used

- **Angular 20** - Latest version with standalone components
- **Angular Material** - Material Design components
- **Firebase Auth** - User authentication
- **Firebase Firestore** - NoSQL document database
- **TypeScript** - Type-safe JavaScript
- **RxJS** - Reactive programming

## Prerequisites

Before running this application, make sure you have:

- Node.js (v18 or higher)
- npm or yarn
- A Firebase project set up

## Firebase Setup

1. **Create a Firebase Project**:
   - Go to the [Firebase Console](https://console.firebase.google.com/)
   - Click "Create a project" and follow the setup wizard
   - Enable Google Analytics (optional)

2. **Enable Authentication**:
   - In your Firebase project, go to Authentication > Sign-in method
   - Enable "Email/Password" provider

3. **Create Firestore Database**:
   - Go to Firestore Database > Create database
   - Start in production mode or test mode
   - Choose a location for your database

4. **Get Firebase Configuration**:
   - Go to Project Settings > General
   - Scroll down to "Your apps" section
   - Click on the web app icon (</>)
   - Register your app and copy the Firebase configuration object

5. **Update Environment Files**:
   - Replace the placeholder values in `src/environments/environment.ts` and `src/environments/environment.prod.ts` with your actual Firebase configuration:

```typescript
export const environment = {
  production: false, // Set to true for production
  firebase: {
    apiKey: "your-actual-api-key",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-actual-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "your-actual-sender-id",
    appId: "your-actual-app-id"
  }
};
```

## Installation & Setup

1. **Clone or download the project**
2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Update Firebase configuration** as described above

4. **Start the development server**:
   ```bash
   npm start
   ```

5. **Open your browser** and navigate to `http://localhost:4200`

## Application Structure

```
src/
├── app/
│   ├── components/
│   │   ├── signin/           # Sign in component
│   │   ├── signup/           # Sign up component
│   │   ├── add-task/         # Add new task component
│   │   └── task-list/        # View all tasks component
│   ├── services/
│   │   ├── auth.service.ts   # Authentication service
│   │   └── task.service.ts   # Task management service
│   ├── models/
│   │   └── task.model.ts     # Data models
│   ├── guards/
│   │   └── auth.guard.ts     # Route protection
│   ├── app.routes.ts         # Application routes
│   └── app.config.ts         # App configuration
└── environments/             # Environment configurations
```

## Routes

- `/signin` - User sign in page
- `/signup` - User registration page
- `/tasks` - View all tasks (protected route)
- `/add-task` - Add new task (protected route)

## Usage

1. **Sign Up**: Create a new account with email and password
2. **Sign In**: Log in with your credentials
3. **Add Tasks**: Click the floating action button to add new daily tasks
4. **View Tasks**: See all your tasks with dates, times, and calculated durations
5. **Sign Out**: Use the logout button in the toolbar

## Features in Detail

### Task Management
- Add tasks with descriptive titles
- Set specific dates for each task
- Define start and end times
- Automatic duration calculation
- Tasks are sorted by date (newest first)

### User Experience
- Clean, Material Design interface
- Responsive layout for all devices
- Loading states and error handling
- Smooth animations and transitions
- Intuitive navigation

### Security
- Protected routes require authentication
- User data is isolated per account
- Firebase security rules protect data access

## Build for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Deployment

You can deploy this application to:
- Firebase Hosting
- Netlify
- Vercel
- Any static hosting service

For Firebase Hosting:
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## Contributing

1. Fork the project
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions, please create an issue in the repository.
