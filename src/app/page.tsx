import Image from 'next/image';
import Link from 'next/link';
import { getBooks } from '@/lib/actions';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookOpen } from 'lucide-react';
import { placeholderImages } from '@/lib/placeholder-images';

export default async function Home() {
  const books = await getBooks();
  const heroImage = placeholderImages.find(p => p.id === "hero-image");

  return (
    <div className="flex flex-col items-center">
      <section className="relative w-full h-[50vh] flex items-center justify-center text-center text-white">
        <div className="absolute inset-0 bg-primary/80 z-10" />
         {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover"
            priority
            data-ai-hint={heroImage.imageHint}
          />
        )}
        <div className="relative z-20 p-4 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-headline font-bold text-accent">ANUGERAH</h1>
          <p className="mt-2 text-xl md:text-2xl font-body text-background/90">Buku Kidung Pujian Jemaat GPM Panambuang</p>
        </div>
      </section>

      <section className="w-full max-w-4xl px-4 py-12 md:px-6 md:py-16">
        <h2 className="text-3xl font-bold text-center text-primary mb-8">Daftar Buku Lagu</h2>
        {books.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <Link href={`/book/${book.id}`} key={book.id} className="group">
                <Card className="h-full transition-all duration-300 ease-in-out hover:shadow-lg hover:border-secondary hover:-translate-y-1">
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <BookOpen className="h-8 w-8 text-secondary" />
                      <div>
                        <CardTitle className="text-xl font-headline group-hover:text-secondary transition-colors">{book.name}</CardTitle>
                        <CardDescription>Lihat daftar lagu</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">Belum ada buku lagu yang ditambahkan.</p>
        )}
      </section>
    </div>
  );
}
