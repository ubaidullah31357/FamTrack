import { FirebaseError } from 'firebase/app';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

import { auth, db } from './firebase';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  operationPending: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [restoringSession, setRestoringSession] = useState(true);
  const [operationPending, setOperationPending] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(
        auth,
        (nextUser) => {
          setUser(nextUser);
          setRestoringSession(false);
        },
        (error) => {
          console.error('Unable to restore the Firebase authentication session.', error);
          setUser(null);
          setRestoringSession(false);
        },
      ),
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading: restoringSession,
      operationPending,
      register: async (name, email, password) => {
        setOperationPending(true);
        try {
          const credential = await createUserWithEmailAndPassword(auth, email, password);
          try {
            await updateProfile(credential.user, { displayName: name });
            await setDoc(doc(db, 'users', credential.user.uid), {
              uid: credential.user.uid,
              name,
              email,
              createdAt: serverTimestamp(),
            });
          } catch (profileError) {
            try {
              await deleteUser(credential.user);
            } catch (rollbackError) {
              console.error(
                'Could not remove the account after profile creation failed.',
                rollbackError,
              );
              await firebaseSignOut(auth);
              throw new Error(
                'Your account was created but its profile could not be saved. Please log in and try again.',
              );
            }
            throw profileError;
          }
        } finally {
          setOperationPending(false);
        }
      },
      signIn: async (email, password) => {
        setOperationPending(true);
        try {
          await signInWithEmailAndPassword(auth, email, password);
        } finally {
          setOperationPending(false);
        }
      },
      signOut: async () => {
        setOperationPending(true);
        try {
          await firebaseSignOut(auth);
        } finally {
          setOperationPending(false);
        }
      },
    }),
    [operationPending, restoringSession, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return value;
}

export function getAuthErrorMessage(error: unknown) {
  if (!(error instanceof FirebaseError)) {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return 'Something went wrong. Please try again.';
  }

  switch (error.code) {
    case 'auth/email-already-in-use':
      return 'An account already exists for this email. Log in instead.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/weak-password':
      return 'Choose a stronger password with at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'The email or password is incorrect.';
    case 'auth/network-request-failed':
      return 'Check your internet connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email and password sign-in is not enabled for this Firebase project.';
    case 'permission-denied':
    case 'firestore/permission-denied':
      return 'We could not save your profile. Check your Firestore rules and try again.';
    default:
      return 'We could not complete that request. Check your connection and Firebase configuration, then try again.';
  }
}
