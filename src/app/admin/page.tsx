import { getBooks, getSongsForBook } from '@/lib/actions';
import AdminClientPage from './admin-client-page';
import { unstable_noStore as noStore } from 'next/cache';

export default async function AdminPage() {
  noStore();
  const books = await getBooks();
  const songs = books.length > 0 ? await getSongsForBook(books[0].id) : [];

  return <AdminClientPage initialBooks={books} initialSongs={songs} />;
}
