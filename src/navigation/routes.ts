import { router, type Href } from 'expo-router';

export type BookDetailsParams = {
  id: string;
};

export function buildBookDetailsHref(bookId: string): Href {
  return {
    pathname: '/book/[id]',
    params: { id: bookId },
  };
}

export function navigateToBookDetails(bookId: string): void {
  router.push(buildBookDetailsHref(bookId));
}
