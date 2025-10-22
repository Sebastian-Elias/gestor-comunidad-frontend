// features/event/types/event.types.ts
export interface EventOrganizer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Event {
  id: number;
  title: string;
  slug: string;
  description?: string;
  featured: boolean;
  location?: string;
  date?: string;
  imageUrl?: string;
  organizerId: number;
  organizer?: EventOrganizer;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventData {
  title: string;
  slug: string;
  description?: string;
  featured?: boolean;
  location?: string;
  date?: string;
  imageUrl?: string;
  organizerId: number;
}

export type UpdateEventData = Partial<Omit<CreateEventData, 'organizerId'>> & {
  organizerId?: number;
};

export interface EventFormProps {
  event?: Event;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateEventData | UpdateEventData) => Promise<void>;
  isLoading?: boolean;
  mode?: 'create' | 'edit';
}