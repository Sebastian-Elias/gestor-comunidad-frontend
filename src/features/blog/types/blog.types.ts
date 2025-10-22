// features/blog/types/blog.types.ts
export interface BlogAuthor {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Blog {
  id: number;
  title: string;
  slug: string;
  content?: string;
  excerpt?: string;
  featured: boolean;
  imageUrl?: string;
  publishedAt?: string;
  authorId: number;
  author?: BlogAuthor;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBlogData {
  title: string;
  slug: string;
  content?: string;
  excerpt?: string;
  featured?: boolean;
  imageUrl?: string;
  authorId: number;
}

export type UpdateBlogData = Partial<Omit<CreateBlogData, 'authorId'>> & {
  authorId?: number;
};

// Corregir la interfaz BlogFormProps
export interface BlogFormProps {
  blog?: Blog;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateBlogData | UpdateBlogData) => Promise<void>;
  isLoading?: boolean;
  mode?: 'create' | 'edit';
}