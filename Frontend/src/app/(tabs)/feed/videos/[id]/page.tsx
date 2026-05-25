'use client';

import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function VideoPage() {
  const params = useParams();
  const router = useRouter();
  const videoId = params.id as string;

  useEffect(() => {
    // Redirect to main feed with videoId as search param
    router.push(`/feed?videoId=${videoId}`);
  }, [videoId, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p>Loading video...</p>
    </div>
  );
}