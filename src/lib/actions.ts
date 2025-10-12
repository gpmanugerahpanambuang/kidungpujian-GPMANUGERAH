'use server';

import { revalidatePath } from 'next/cache';
import { db } from './firebase';
import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import type { Book, Song } from './types';
import { unstable_noStore as noStore } from 'next/cache';

// Helper to convert Firestore doc to a serializable object
const fromDoc = <T>(docSnap: any): T => {
  const data = docSnap.data();
  return {
    ...data,
    id: docSnap.id,
    createdAt: data.createdAt?.toDate().toISOString(),
  } as T;
};

// Book Actions
export async function getBooks() {
  const q = query(collection(db, 'books'), orderBy('name', 'asc'));
  const querySnapshot = await getDocs(q);
  const books = querySnapshot.docs.map(doc => fromDoc<Book>(doc));
  return books;
}

export async function getBook(id: string) {
  noStore();
  const docRef = doc(db, 'books', id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    return null;
  }
  return fromDoc<Book>(docSnap);
}

export async function addBook(name: string) {
  await addDoc(collection(db, 'books'), {
    name,
    createdAt: Timestamp.now(),
  });
  revalidatePath('/admin');
  revalidatePath('/');
}

export async function updateBook(id: string, name: string) {
  const docRef = doc(db, 'books', id);
  await updateDoc(docRef, { name });
  revalidatePath('/admin');
  revalidatePath('/');
  revalidatePath(`/book/${id}`);
}

export async function deleteBook(id: string) {
  const batch = writeBatch(db);

  // Delete the book
  const bookRef = doc(db, 'books', id);
  batch.delete(bookRef);

  // Delete all songs in that book
  const songsQuery = query(collection(db, 'songs'), where('bookId', '==', id));
  const songsSnapshot = await getDocs(songsQuery);
  songsSnapshot.forEach(songDoc => {
    batch.delete(songDoc.ref);
  });

  await batch.commit();
  
  revalidatePath('/admin');
  revalidatePath('/');
  revalidatePath(`/book/${id}`);
}


// Song Actions
export async function getSongsForBook(bookId: string) {
  const q = query(
    collection(db, 'songs'),
    where('bookId', '==', bookId),
    orderBy('number', 'asc')
  );
  const querySnapshot = await getDocs(q);
  const songs = querySnapshot.docs.map(doc => fromDoc<Song>(doc));
  return songs;
}

export async function getSong(id: string) {
  noStore();
  const docRef = doc(db, 'songs', id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    return null;
  }
  return fromDoc<Song>(docSnap);
}

export async function addSong(songData: Omit<Song, 'id' | 'createdAt'>) {
  await addDoc(collection(db, 'songs'), {
    ...songData,
    createdAt: Timestamp.now(),
  });
  revalidatePath('/admin');
  revalidatePath(`/book/${songData.bookId}`);
}

export async function updateSong(id: string, songData: Partial<Omit<Song, 'id' | 'createdAt'>>) {
  const docRef = doc(db, 'songs', id);
  await updateDoc(docRef, songData);
  revalidatePath('/admin');
  if (songData.bookId) {
    revalidatePath(`/book/${songData.bookId}`);
  }
  revalidatePath(`/song/${id}`);
}

export async function deleteSong(id: string, bookId: string) {
  const docRef = doc(db, 'songs', id);
  await deleteDoc(docRef);
  revalidatePath('/admin');
  revalidatePath(`/book/${bookId}`);
}

// Download Action
export async function downloadBookAsTxt(bookId: string): Promise<{ content: string; bookName: string } | null> {
  const book = await getBook(bookId);
  if (!book) return null;

  const songs = await getSongsForBook(bookId);
  if (songs.length === 0) {
    return { content: 'Buku ini tidak memiliki lagu.', bookName: book.name };
  }

  let content = `Buku: ${book.name}\n\n`;
  content += '========================================\n\n';

  songs.forEach(song => {
    content += `Nomor: ${song.number}\n`;
    content += `Judul: ${song.title}\n\n`;
    content += `${song.lyrics}\n\n`;
    content += '========================================\n\n';
  });

  return { content, bookName: book.name.replace(/\s+/g, '_') };
}
