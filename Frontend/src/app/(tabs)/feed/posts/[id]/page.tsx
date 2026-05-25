'use client';

import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;

  useEffect(() => {
    // Redirect to main feed with postId as search param
    router.push(`/feed?postId=${postId}`);
  }, [postId, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p>Loading post...</p>
    </div>
  );
}