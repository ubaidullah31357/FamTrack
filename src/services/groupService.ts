import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import { db } from "@/auth/firebase";

export async function createGroup(
  name: string,
  userId: string,
  description: string = "",
) {
  // Generate an invitation code
  const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();

  // Prepare group data
  const groupData = {
    name: name.trim(),
    description: description.trim(),
    createdBy: userId,
    inviteCode,
    memberIds: [userId],
    createdAt: serverTimestamp(),
  };

  // Create a new Firestore document
  const groupRef = await addDoc(collection(db, "groups"), groupData);

  return {
    groupId: groupRef.id,
    inviteCode,
  };
}
