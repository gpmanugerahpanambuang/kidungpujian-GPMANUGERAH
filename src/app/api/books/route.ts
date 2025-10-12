import { getBooks } from '@/lib/actions';
import { NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';

export async function GET() {
  noStore();
  try {
    const books = await getBooks();
    return NextResponse.json(books);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
