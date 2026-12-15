/** The API returns these fields for both the list and the detail view. */
export type StudentSummary = {
  id: string;
  username: string | null;
  display_name: string | null;
  created_at: string;
};

export type StudentQuery = {
  page: number;
  pageSize: number;
  keyword: string;
};

export type StudentPage = {
  items: StudentSummary[];
  /** Number of accounts matching the search before pagination. */
  total: number;
  page: number;
  page_size: number;
};

export type StudentDetail = StudentSummary & {
  lesson_credits: {
    available: number;
    frozen: number;
    consumed: number;
  };
};
