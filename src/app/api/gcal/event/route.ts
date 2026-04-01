import { NextRequest, NextResponse } from 'next/server';
import { createEvent } from '@/lib/gcal';

export async function POST(req: NextRequest) {
  try {
    const { token, title, date, description } = await req.json();

    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const result = await createEvent(token, { title, date, description });

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, eventId: result.id });
  } catch (error) {
    console.error('Calendar event error:', error);
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}
