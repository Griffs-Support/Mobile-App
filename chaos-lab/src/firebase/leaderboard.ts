import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  where,
  getDocs,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';

export interface LeaderboardEntry {
  id: string;
  username: string;
  score: number;
  isSubscriber: boolean;
  timestamp: Date;
  rank?: number;
}

const COLLECTION = 'leaderboard';

export async function submitScore(
  username: string,
  score: number,
  isSubscriber: boolean
): Promise<void> {
  const docRef = doc(db, COLLECTION, username);
  const existing = await getDoc(docRef);

  if (existing.exists()) {
    const currentBest = existing.data().score || 0;
    if (score <= currentBest) return; // Only submit if personal best
  }

  await setDoc(docRef, {
    username,
    score,
    isSubscriber,
    timestamp: serverTimestamp(),
  });
}

export function subscribeToLeaderboard(
  callback: (entries: LeaderboardEntry[]) => void,
  topN: number = 50
): () => void {
  const q = query(
    collection(db, COLLECTION),
    orderBy('score', 'desc'),
    limit(topN)
  );

  return onSnapshot(q, (snapshot) => {
    const entries: LeaderboardEntry[] = snapshot.docs.map((doc, index) => ({
      id: doc.id,
      username: doc.data().username,
      score: doc.data().score,
      isSubscriber: doc.data().isSubscriber || false,
      timestamp: doc.data().timestamp?.toDate() || new Date(),
      rank: index + 1,
    }));
    callback(entries);
  });
}

export async function getPlayerRank(username: string): Promise<number | null> {
  const playerDoc = await getDoc(doc(db, COLLECTION, username));
  if (!playerDoc.exists()) return null;

  const playerScore = playerDoc.data().score;
  const q = query(
    collection(db, COLLECTION),
    where('score', '>', playerScore)
  );
  const snapshot = await getDocs(q);
  return snapshot.size + 1;
}
