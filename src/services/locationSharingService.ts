import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";

import * as Location from "expo-location";
import { db } from "../auth/firebase";

export type SharedLocation = {
  userId: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  updatedAt: Timestamp | null;
};

// Get all groups that the user belongs to
export async function getMyGroupIds(userId: string) {
  const groupsQuery = query(
    collection(db, "groups"),
    where("memberIds", "array-contains", userId),
  );

  const snapshot = await getDocs(groupsQuery);

  return snapshot.docs.map((item) => item.id);
}

// Save the user's latest location in all their groups
export async function publishLocationToGroups(
  userId: string,
  groupIds: string[],
  location: Location.LocationObject,
) {
  if (groupIds.length === 0) return;

  const batch = writeBatch(db);

  groupIds.forEach((groupId) => {
    const locationRef = doc(db, "groups", groupId, "locations", userId);

    batch.set(
      locationRef,
      {
        userId,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy ?? 0,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  });

  await batch.commit();
}

// Remove the user's locations when tracking stops
export async function removeMyLocationsFromGroups(
  userId: string,
  groupIds: string[],
) {
  if (groupIds.length === 0) return;

  const batch = writeBatch(db);

  groupIds.forEach((groupId) => {
    const locationRef = doc(db, "groups", groupId, "locations", userId);

    batch.delete(locationRef);
  });

  await batch.commit();
}

// Listen for all shared locations in one group
export function listenToGroupLocations(
  groupId: string,
  onLocationsUpdate: (locations: SharedLocation[]) => void,
  onError: (error: Error) => void,
) {
  const locationsRef = collection(db, "groups", groupId, "locations");

  return onSnapshot(
    locationsRef,
    (snapshot) => {
      const locations: SharedLocation[] = snapshot.docs.map((item) => {
        const data = item.data();

        return {
          userId: data.userId,
          latitude: data.latitude,
          longitude: data.longitude,
          accuracy: data.accuracy,
          updatedAt: data.updatedAt ?? null,
        };
      });

      onLocationsUpdate(locations);
    },
    (error) => onError(error),
  );
}
