'use client';

import { useParams } from 'next/navigation';
import DevStories from '../../../../components/DevStories/DevStories';

export default function SnippetPage() {
  const params = useParams();
  const snippetId = params.id as string;

  return <DevStories  initialSnippetId={snippetId} />;
}