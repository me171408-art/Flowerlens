import { db } from './firebase';
import {
  collection, doc, setDoc, deleteDoc,
  query, orderBy, where, onSnapshot, addDoc, serverTimestamp, Timestamp,
} from 'firebase/firestore';
import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { FlowerResult, SavedPlant } from '../types';
import { User } from 'firebase/auth';

async function compressToBase64(imageUri: string): Promise<string> {
  const compressed = await ImageManipulator.manipulateAsync(
    imageUri,
    [{ resize: { width: 400 } }],
    { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG, base64: true }
  );
  return `data:image/jpeg;base64,${compressed.base64}`;
}

export async function savePlantToFirestore(
  flower: FlowerResult,
  imageUri: string,
  user: User
): Promise<SavedPlant> {
  const plantId = `${user.uid}_${Date.now()}`;
  const imageData = await compressToBase64(imageUri);

  const plantData: SavedPlant = {
    ...flower,
    id: plantId,
    imageUri: imageData,
    savedAt: new Date().toISOString(),
    userId: user.uid,
    userName: user.displayName || 'Kullanıcı',
    userPhotoURL: user.photoURL || '',
  };

  await setDoc(doc(db, 'plants', plantId), plantData);
  return plantData;
}

export function subscribeToAllPlants(callback: (plants: SavedPlant[]) => void): () => void {
  const q = query(collection(db, 'plants'), orderBy('savedAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ ...d.data(), id: d.id } as SavedPlant)));
  });
}

export function subscribeToMyPlants(userId: string, callback: (plants: SavedPlant[]) => void): () => void {
  const q = query(
    collection(db, 'plants'),
    where('userId', '==', userId),
    orderBy('savedAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ ...d.data(), id: d.id } as SavedPlant)));
  });
}

export function deletePlantFromFirestore(plantId: string): Promise<void> {
  return deleteDoc(doc(db, 'plants', plantId));
}

export interface PlantComment {
  id: string;
  text: string;
  userId: string;
  userName: string;
  userPhotoURL: string;
  createdAt: string;
}

export async function addComment(plantId: string, user: User, text: string): Promise<void> {
  await addDoc(collection(db, 'plants', plantId, 'comments'), {
    text,
    userId: user.uid,
    userName: user.displayName || 'Kullanıcı',
    userPhotoURL: user.photoURL || '',
    createdAt: new Date().toISOString(),
  });
}

export function subscribeToComments(
  plantId: string,
  callback: (comments: PlantComment[]) => void
): () => void {
  const q = query(
    collection(db, 'plants', plantId, 'comments'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ ...d.data(), id: d.id } as PlantComment)));
  });
}
