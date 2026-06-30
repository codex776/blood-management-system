import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json();
    // In a real app, you would forward this to a support ticket system or send an email.
    console.log('Support request received:', { name, email, message });
    return NextResponse.json({ success: true, message: 'Support request received.' }, { status: 200 });
  } catch (error) {
    console.error('Error handling support request:', error);
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }
}
