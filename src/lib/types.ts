export interface Book {
  id: string;
  name: string;
  createdAt: string;
}

export interface Song {
  id: string;
  bookId: string;
  number: string;
  title: string;
  lyrics: string;
  createdAt: string;
}
