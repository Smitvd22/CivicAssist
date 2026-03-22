import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
    
    // Calls the similarity-focused notification endpoint
    const response = await fetch(`${backendUrl}/notify-recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || 'Failed to dispatch recommendations' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Notify recommendations error:', error);
    return NextResponse.json(
      { message: 'Internal server error. Ensure the backend is running.', error: error.message },
      { status: 500 }
    );
  }
}
