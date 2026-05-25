export interface Story {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'code' | 'poll' | 'image';
  author: {
    id: string;
    name: string;
    handle: string;
    avatar: string;
  };
  timeAgo: string;
  thumbnail: string;
  views: number; // Use number for consistency
  likes: number;
  isLiked: boolean;
  comments: number;
  viewed: boolean;
  code?: {
    language: string;
    content: string;
  };
  poll?: {
    question: string;
    options: Array<{ text: string; votes: number }>;
    totalVotes: number;
    hasVoted?: boolean;
  };
  imageUrl?: string;
}

export interface GroupedStoryUser {
  author: {
    id: string;
    name: string;
    handle: string;
    avatar: string;
  };
  stories: Story[];
}