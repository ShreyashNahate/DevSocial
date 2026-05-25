'use client';

import { useParams } from 'next/navigation';
import CodeSnippetsPage from '../../../../components/CodeSnippets/CodeSnippetPage';

export default function SnippetPage() {
  const params = useParams();
  const snippetId = params.id as string;

  return <CodeSnippetsPage initialSnippetId={snippetId} />;
}