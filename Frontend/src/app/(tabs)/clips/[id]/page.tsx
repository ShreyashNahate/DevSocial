'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CodeClips from '../page';

export default function SingleClipPage() {
  const params = useParams();
  const router = useRouter();
  const [initialIndex, setInitialIndex] = useState(0);

  useEffect(() => {
    const clipId = params.id;
    setInitialIndex(0);
  }, [params.id]);

  return <CodeClips />;
}