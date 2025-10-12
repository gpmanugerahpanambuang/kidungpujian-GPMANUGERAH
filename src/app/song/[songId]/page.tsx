import { getSong, getBook } from '@/lib/actions';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

type SongPageProps = {
  params: {
    songId: string;
  };
};

export default async function SongPage({ params }: SongPageProps) {
  const song = await getSong(params.songId);
  if (!song) {
    notFound();
  }
  
  const book = await getBook(song.bookId);
  if (!book) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 md:px-6 md:py-16 animate-fade-in">
        <div className="mb-8">
            <Link href={`/book/${book.id}`} className="inline-flex items-center text-secondary hover:text-primary transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Kembali ke {book.name}
            </Link>
        </div>
      <Card className="shadow-lg">
        <CardHeader className="text-center border-b">
          <CardDescription className="text-secondary">{book.name}</CardDescription>
          <CardTitle className="text-3xl font-headline text-primary">
            {song.number}. {song.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="py-8 px-6 md:px-10">
          <p className="whitespace-pre-wrap text-lg md:text-xl leading-relaxed text-foreground/90 text-center font-body">
            {song.lyrics}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
