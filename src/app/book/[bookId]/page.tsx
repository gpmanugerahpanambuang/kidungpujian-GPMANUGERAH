import { getBook, getSongsForBook } from '@/lib/actions';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Music, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DownloadButton } from './download-button';

type BookPageProps = {
  params: {
    bookId: string;
  };
};

export default async function BookPage({ params }: BookPageProps) {
  const book = await getBook(params.bookId);
  if (!book) {
    notFound();
  }
  const songs = await getSongsForBook(params.bookId);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 md:px-6 md:py-16">
        <div className="mb-8">
            <Link href="/" className="inline-flex items-center text-secondary hover:text-primary transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Kembali ke Daftar Buku
            </Link>
        </div>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="text-3xl font-headline text-primary">{book.name}</CardTitle>
              <CardDescription>Daftar lagu yang tersedia</CardDescription>
            </div>
            <DownloadButton bookId={params.bookId} />
          </div>
        </CardHeader>
        <CardContent>
          {songs.length > 0 ? (
            <div className="border-t">
              {songs.map((song, index) => (
                <Link
                  href={`/song/${song.id}`}
                  key={song.id}
                  className="group flex items-center gap-4 p-4 border-b transition-colors hover:bg-muted/50"
                >
                  <Music className="h-5 w-5 text-muted-foreground group-hover:text-secondary transition-colors" />
                  <div className="flex-grow">
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {song.number}. {song.title}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                    Lihat Lirik
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">Belum ada lagu di buku ini.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
