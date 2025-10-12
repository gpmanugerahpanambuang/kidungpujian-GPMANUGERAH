import { getSongsForBook } from '@/lib/actions';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';

export async function GET(request: NextRequest) {
  noStore();
  try {
    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get('bookId');

    if (!bookId) {
      return new NextResponse('Book ID is required', { status: 400 });
    }

    const songs = await getSongsForBook(bookId);
    return NextResponse.json(songs);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
