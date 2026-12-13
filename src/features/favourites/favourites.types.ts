export interface BookSummary {
  id: string;
  title: string;
  author: string;
  coverUrl: string | null;
  firstPublishYear: number | null;
  subject: string | null;
}

export interface PersonalNoteAttachment {
  text: string;
  photoUri: string | null;
  updatedAt: string;
}

export interface FavouriteBook extends BookSummary {
  addedAt: string;
  note?: PersonalNoteAttachment;
}

export interface FavouritesPersistedData {
  items: Record<string, FavouriteBook>;
  order: string[];
}
