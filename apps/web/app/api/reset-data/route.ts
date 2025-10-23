import { NextResponse } from 'next/server';

export async function POST() {
  // This is a client-side reset endpoint
  // The actual reset happens in the browser via localStorage.clear()
  return NextResponse.json({
    success: true,
    message: 'Reset instruction sent. Clear localStorage on client.',
  });
}
