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
  noStore();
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
  noStore();
  const q = query(
    collection(db, 'songs'),
    where('bookId', '==', bookId),
    orderBy('number', 'asc')
  );
  const querySnapshot = await getDocs(q);
  const songs = querySnapshot.docs.map(doc => {
      const data = doc.data();
      // Firestore sorts numbers as strings, so "10" comes before "2".
      // We'll sort them numerically here.
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate().toISOString(),
      }
  });

  songs.sort((a, b) => {
    const numA = parseInt(a.number, 10);
    const numB = parseInt(b.number, 10);
    if (!isNaN(numA) && !isNaN(numB)) {
      return numA - numB;
    }
    // Fallback to string comparison if not a number
    return a.number.localeCompare(b.number);
  });

  return songs as Song[];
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
  const oldSongSnap = await getDoc(docRef);
  const oldSongData = oldSongSnap.data();

  await updateDoc(docRef, songData);
  
  revalidatePath('/admin');
  if (oldSongData?.bookId) {
      revalidatePath(`/book/${oldSongData.bookId}`);
  }
  if (songData.bookId && songData.bookId !== oldSongData?.bookId) {
    revalidatePath(`/book/${songData.bookId}`);
  }
  revalidatePath(`/song/${id}`);
}

export async function deleteSong(id: string) {
  const docRef = doc(db, 'songs', id);
  const docSnap = await getDoc(docRef);
  const song = docSnap.data();
  if (song) {
      await deleteDoc(docRef);
      revalidatePath('/admin');
      revalidatePath(`/book/${song.bookId}`);
  }
}

// Download Action
export async function downloadBookAsTxt(bookId: string): Promise<{ content: string; bookName: string } | null> {
  noStore();
  const book = await getBook(bookId);
  if (!book) return null;

  const songs = await getSongsForBook(bookId);
  
  let content = `Buku: ${book.name}\n\n`;
  content += '========================================\n\n';

  if (songs.length === 0) {
    content += 'Buku ini tidak memiliki lagu.';
  } else {
    songs.forEach(song => {
      content += `No. ${song.number}\n`;
      content += `${song.title}\n\n`;
      content += `${song.lyrics}\n\n`;
      content += '========================================\n\n';
    });
  }

  return { content, bookName: book.name.replace(/\s+/g, '_') };
}
