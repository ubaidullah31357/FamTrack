import {
    arrayUnion,
    collection,
    doc,
    getDoc,
    runTransaction,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";

import { db } from "@/auth/firebase";

export async function createGroup(
  name: string,
  userId: string,
  description: string = "",
) {
  const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();

  const groupRef = doc(collection(db, "groups"));

  const inviteRef = doc(db, "groupInvites", inviteCode);

  await runTransaction(db, async (transaction) => {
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
