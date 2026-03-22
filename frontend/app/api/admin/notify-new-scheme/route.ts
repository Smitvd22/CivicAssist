import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { schemeId } = await req.json();
    
    if (!schemeId) {
      return NextResponse.json(
        { message: 'A valid schemeId is required to dispatch scheme announcements.' },
        { status: 400 }
      );
    }

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
    
    // Calls the specific scheme announcement endpoint
    const response = await fetch(`${backendUrl}/notify-new-scheme`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ schemeId })
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || 'Failed to dispatch new scheme announcements' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Notify new scheme error:', error);
    return NextResponse.json(
      { message: 'Internal server error. Ensure the backend is running.', error: error.message },
      { status: 500 }
    );
  }
}
