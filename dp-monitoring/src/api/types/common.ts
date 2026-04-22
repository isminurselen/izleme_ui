export interface Paged<T> {
  items: T[]
  count: number
  page: number
  page_size: number
  pages: number
  next: string | null
  previous: string | null
}
