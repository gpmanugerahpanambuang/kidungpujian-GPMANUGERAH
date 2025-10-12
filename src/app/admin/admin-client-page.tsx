'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import {
  addBook,
  updateBook,
  deleteBook,
  addSong,
  updateSong,
  deleteSong,
} from '@/lib/actions';
import type { Book, Song } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Book as BookIcon, Music, Plus, Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

const bookSchema = z.object({
  name: z.string().min(1, 'Nama buku tidak boleh kosong.'),
});

const songSchema = z.object({
  bookId: z.string().min(1, 'Pilih buku terlebih dahulu.'),
  number: z.string().min(1, 'Nomor lagu tidak boleh kosong.'),
  title: z.string().min(1, 'Judul lagu tidak boleh kosong.'),
  lyrics: z.string().min(1, 'Lirik tidak boleh kosong.'),
});

type AdminClientPageProps = {
  initialBooks: Book[];
  initialSongs: Song[];
};

export default function AdminClientPage({ initialBooks, initialSongs }: AdminClientPageProps) {
  const { logout } = useAuth();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [songs, setSongs] = useState<Song[]>(initialSongs);

  const [selectedBookId, setSelectedBookId] = useState<string | null>(initialBooks[0]?.id || null);

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isSongModalOpen, setIsSongModalOpen] = useState(false);
  const [isDeleteBookModalOpen, setIsDeleteBookModalOpen] = useState(false);
  const [isDeleteSongModalOpen, setIsDeleteSongModalOpen] = useState(false);

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [deletingBookId, setDeletingBookId] = useState<string | null>(null);
  const [deletingSong, setDeletingSong] = useState<{ id: string; bookId: string } | null>(null);
  
  const bookForm = useForm<z.infer<typeof bookSchema>>({
    resolver: zodResolver(bookSchema),
  });

  const songForm = useForm<z.infer<typeof songSchema>>({
    resolver: zodResolver(songSchema),
  });

  const handleSelectBook = (bookId: string) => {
    setSelectedBookId(bookId);
    startTransition(async () => {
      // In a real app with more data, you might want to fetch this from the server.
      // For now, we'll just filter the initial songs if it's faster.
      // Let's stick with the fetch to keep it consistent.
      const res = await fetch(`/api/songs?bookId=${bookId}`);
      if (res.ok) {
          const newSongs = await res.json();
          setSongs(newSongs);
      } else {
          toast({ title: 'Error', description: 'Gagal memuat lagu.', variant: 'destructive' });
      }
    });
  };

  const openNewBookModal = () => {
    setEditingBook(null);
    bookForm.reset({ name: '' });
    setIsBookModalOpen(true);
  };

  const openEditBookModal = (book: Book) => {
    setEditingBook(book);
    bookForm.reset({ name: book.name });
    setIsBookModalOpen(true);
  };

  const openNewSongModal = () => {
    setEditingSong(null);
    songForm.reset({ bookId: selectedBookId || '', number: '', title: '', lyrics: '' });
    setIsSongModalOpen(true);
  };

  const openEditSongModal = (song: Song) => {
    setEditingSong(song);
    songForm.reset(song);
    setIsSongModalOpen(true);
  };

  const refreshBooks = async () => {
    const res = await fetch('/api/books');
    if(res.ok) {
        const updatedBooks = await res.json();
        setBooks(updatedBooks);
        return updatedBooks;
    }
    return books;
  }

  const refreshSongs = async (bookId: string) => {
     const res = await fetch(`/api/songs?bookId=${bookId}`);
      if (res.ok) {
          const newSongs = await res.json();
          setSongs(newSongs);
      }
  }


  const onBookSubmit = (values: z.infer<typeof bookSchema>) => {
    startTransition(async () => {
      try {
        if (editingBook) {
          await updateBook(editingBook.id, values.name);
          toast({ title: 'Sukses', description: 'Buku berhasil diperbarui.' });
        } else {
          await addBook(values.name);
          toast({ title: 'Sukses', description: 'Buku baru berhasil ditambahkan.' });
        }
        await refreshBooks();
        setIsBookModalOpen(false);
      } catch (error) {
        toast({ title: 'Error', description: 'Gagal menyimpan buku.', variant: 'destructive' });
      }
    });
  };

  const onSongSubmit = (values: z.infer<typeof songSchema>) => {
    startTransition(async () => {
      try {
        if (editingSong) {
          await updateSong(editingSong.id, values);
          toast({ title: 'Sukses', description: 'Lagu berhasil diperbarui.' });
        } else {
          await addSong(values);
          toast({ title: 'Sukses', description: 'Lagu baru berhasil ditambahkan.' });
        }
        await refreshSongs(values.bookId);
        setSelectedBookId(values.bookId);
        setIsSongModalOpen(false);
      } catch (error) {
        toast({ title: 'Error', description: 'Gagal menyimpan lagu.', variant: 'destructive' });
      }
    });
  };

  const handleDeleteBook = () => {
    if (!deletingBookId) return;
    startTransition(async () => {
      try {
        await deleteBook(deletingBookId);
        toast({ title: 'Sukses', description: 'Buku berhasil dihapus.' });
        const updatedBooks = await refreshBooks();
        if (selectedBookId === deletingBookId) {
            const newSelectedId = updatedBooks[0]?.id || null;
            setSelectedBookId(newSelectedId);
            if(newSelectedId) {
                await refreshSongs(newSelectedId);
            } else {
                setSongs([]);
            }
        }
        setIsDeleteBookModalOpen(false);
        setDeletingBookId(null);
      } catch (error) {
        toast({ title: 'Error', description: 'Gagal menghapus buku.', variant: 'destructive' });
      }
    });
  };

  const handleDeleteSong = () => {
    if (!deletingSong) return;
    startTransition(async () => {
      try {
        await deleteSong(deletingSong.id);
        toast({ title: 'Sukses', description: 'Lagu berhasil dihapus.' });
        await refreshSongs(deletingSong.bookId);
        setIsDeleteSongModalOpen(false);
        setDeletingSong(null);
      } catch (error) {
        toast({ title: 'Error', description: 'Gagal menghapus lagu.', variant: 'destructive' });
      }
    });
  };
  
  const handleLogout = () => {
    logout();
    router.push('/');
  }

  return (
    <div className="container mx-auto px-4 py-8 md:px-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-primary">Dashboard Admin</h1>
        <Button onClick={handleLogout} variant="outline">Keluar</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Books Column */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Buku Lagu</CardTitle>
                <Button size="sm" onClick={openNewBookModal}><Plus className="mr-2 h-4 w-4" /> Tambah</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                {books.map(book => (
                  <div key={book.id} data-active={selectedBookId === book.id} className="group flex items-center gap-2 p-2 rounded-md transition-colors data-[active=true]:bg-accent/20">
                     <Button variant="ghost" className="flex-1 justify-start text-left h-auto" onClick={() => handleSelectBook(book.id)}>
                        <BookIcon className="mr-2 h-4 w-4 flex-shrink-0" /> <span className="flex-1">{book.name}</span>
                     </Button>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditBookModal(book)}>
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10" onClick={() => { setDeletingBookId(book.id); setIsDeleteBookModalOpen(true);}}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Songs Column */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Daftar Lagu</CardTitle>
                    <CardDescription>{books.find(b => b.id === selectedBookId)?.name || 'Pilih buku untuk melihat lagu'}</CardDescription>
                </div>
                {selectedBookId && <Button size="sm" onClick={openNewSongModal}><Plus className="mr-2 h-4 w-4" /> Tambah Lagu</Button>}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                {selectedBookId ? (
                  isPending ? <p>Memuat lagu...</p> :
                  songs.length > 0 ? (
                    songs.map(song => (
                      <div key={song.id} className="group flex items-center p-2 rounded-md hover:bg-muted/50">
                        <div className="flex-1">
                          <p className="font-semibold">{song.number}. {song.title}</p>
                          <p className="text-sm text-muted-foreground truncate">{song.lyrics}</p>
                        </div>
                         <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditSongModal(song)}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10" onClick={() => { setDeletingSong({id: song.id, bookId: song.bookId}); setIsDeleteSongModalOpen(true);}}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground p-4">Belum ada lagu di buku ini.</p>
                  )
                ) : (
                  <p className="text-center text-muted-foreground p-4">Silakan pilih buku di sebelah kiri.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Book Modal */}
      <Dialog open={isBookModalOpen} onOpenChange={setIsBookModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBook ? 'Edit Buku' : 'Tambah Buku Baru'}</DialogTitle>
          </DialogHeader>
          <Form {...bookForm}>
            <form onSubmit={bookForm.handleSubmit(onBookSubmit)} className="space-y-4">
              <FormField
                control={bookForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Buku</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: Kidung Jemaat" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="secondary">Batal</Button>
                </DialogClose>
                <Button type="submit" disabled={isPending}>{isPending ? "Menyimpan..." : "Simpan"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Song Modal */}
      <Dialog open={isSongModalOpen} onOpenChange={setIsSongModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingSong ? 'Edit Lagu' : 'Tambah Lagu Baru'}</DialogTitle>
          </DialogHeader>
          <Form {...songForm}>
            <form onSubmit={songForm.handleSubmit(onSongSubmit)} className="space-y-4">
              <FormField
                control={songForm.control}
                name="bookId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Buku</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih buku" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {books.map(book => (
                          <SelectItem key={book.id} value={book.id}>{book.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    control={songForm.control}
                    name="number"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-1">
                        <FormLabel>Nomor</FormLabel>
                        <FormControl>
                          <Input placeholder="cth: 178" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={songForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Judul</FormLabel>
                        <FormControl>
                          <Input placeholder="cth: Kar'na KasihNya" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </div>
              <FormField
                control={songForm.control}
                name="lyrics"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lirik</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Tulis lirik di sini..." {...field} rows={10} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="secondary">Batal</Button>
                </DialogClose>
                <Button type="submit" disabled={isPending}>{isPending ? "Menyimpan..." : "Simpan"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Book Confirmation */}
      <AlertDialog open={isDeleteBookModalOpen} onOpenChange={setIsDeleteBookModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan menghapus buku beserta semua lagu di dalamnya secara permanen. Data yang telah dihapus tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBook} disabled={isPending} className="bg-destructive hover:bg-destructive/90">
              {isPending ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Song Confirmation */}
      <AlertDialog open={isDeleteSongModalOpen} onOpenChange={setIsDeleteSongModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan menghapus lagu secara permanen. Data yang telah dihapus tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSong} disabled={isPending} className="bg-destructive hover:bg-destructive/90">
             {isPending ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
