import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/auth/firebase";

export type Group = {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  inviteCode: string;
  memberIds: string[];
  createdAt?: any;
};

export function listenToMyGroups(
  userId: string,
  onGroupsUpdate: (groups: Group[]) => void,
  onError: (error: Error) => void,
) {
  const groupsQuery = query(
    collection(db, "groups"),
    where("memberIds", "array-contains", userId),
  );

  return onSnapshot(
    groupsQuery,
    (snapshot) => {
      const groups: Group[] = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Group[];

      onGroupsUpdate(groups);
    },
    (error) => onError(error),
  );
}

export async function createGroup(
  name: string,
  userId: string,
  description: string = "",
) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
    const timePart = Date.now().toString(36).slice(-3).toUpperCase();
    const inviteCode = `${randomPart}${timePart}`.replace(/[^A-Z0-9]/g, "");
    const groupRef = doc(collection(db, "groups"));
    const inviteRef = doc(db, "groupInvites", inviteCode);

    try {
      await runTransaction(db, async (transaction) => {
        const existingInvite = await transaction.get(inviteRef);
        if (existingInvite.exists()) {
          throw new Error("INVITE_CODE_COLLISION");
        }

        transaction.set(groupRef, {
          name: name.trim(),
          description: description.trim(),
          createdBy: userId,
          inviteCode,
          memberIds: [userId],
          createdAt: serverTimestamp(),
        });

        transaction.set(inviteRef, {
          groupId: groupRef.id,
          createdBy: userId,
        });
      });

      return {
        groupId: groupRef.id,
        inviteCode,
      };
    } catch (error) {
      if (
        !(error instanceof Error) ||
        error.message !== "INVITE_CODE_COLLISION"
      ) {
        throw error;
      }
    }
  }

  throw new Error(
    "Unable to generate a unique invitation code. Please try again.",
  );
}

export async function joinGroup(inviteCode: string, userId: string) {
  const code = inviteCode.trim().toUpperCase();

  if (!code) {
    throw new Error("Please enter an invitation code.");
  }

  // Find the invitation document.
  const inviteRef = doc(db, "groupInvites", code);
  const inviteSnapshot = await getDoc(inviteRef);

  if (!inviteSnapshot.exists()) {
    throw new Error("Invalid invitation code.");
  }

  const { groupId } = inviteSnapshot.data();

  // Add the current user to the group.
  const groupRef = doc(db, "groups", groupId);

  await updateDoc(groupRef, {
    memberIds: arrayUnion(userId),
  });

  return groupId;
}
