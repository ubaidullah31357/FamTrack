# FamTrack

## Firebase setup

1. Create a Firebase project and register a web app to get its Firebase configuration.
2. Enable **Email/Password** in **Authentication → Sign-in method** and create a Cloud Firestore database.
3. Copy `.env.example` to `.env` and fill in the values from the Firebase app configuration. These `EXPO_PUBLIC_` values are client-side Firebase configuration, not private server credentials.
4. Deploy the included per-user Firestore rules with the Firebase CLI: `firebase deploy --only firestore:rules`.
5. Install dependencies and start Expo:

   ```bash
   npm install
   npx expo start
   ```

Accounts use Firebase email/password authentication. Firebase prevents a second account from being registered with an email already in use; profile documents are stored at `users/{uid}`.

On launch, FamTrack restores the saved Firebase session before routing to the sign-in screen or the signed-in account profile. New users can create an account from the registration screen.
