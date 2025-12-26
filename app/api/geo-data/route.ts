import fs from 'node:fs/promises';
import path from 'node:path';

import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface GeoEvent {
  id: string;
  event: string;
  date: string;
  registered: number;
  topics: string;
}

interface GeoData {
  city: string;
  country: string;
  lat: number;
  lng: number;
  total_registered: number;
  events: GeoEvent[];
}

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'datos', 'events_geo_data.json');
    const fileContents = await fs.readFile(filePath, 'utf-8');
    const data: GeoData[] = JSON.parse(fileContents);

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Failed to load geo data', message },
      { status: 500 }
    );
  }
}
