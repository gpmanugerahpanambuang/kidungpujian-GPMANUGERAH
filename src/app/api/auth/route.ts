import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    // In a real app, you might also check the username.
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
        console.error('ADMIN_PASSWORD environment variable is not set.');
        return new NextResponse('Server configuration error', { status: 500 });
    }

    if (password === adminPassword) {
      // Password is correct
      return new NextResponse('Authentication successful', { status: 200 });
    } else {
      // Password is incorrect
      return new NextResponse('Invalid credentials', { status: 401 });
    }
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
