import { createHash } from 'crypto';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey    = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: 'Cloudinary env vars missing' }, { status: 500 });
  }

  const { folder = 'portfolio/projects' } = await request.json();
  const timestamp = Math.round(Date.now() / 1000);

  // Signature = SHA-256( "folder=<folder>&timestamp=<ts>" + apiSecret )
  const toSign    = `folder=${folder}&timestamp=${timestamp}`;
  const signature = createHash('sha256').update(toSign + apiSecret).digest('hex');

  return NextResponse.json({ signature, timestamp, apiKey, cloudName });
}
