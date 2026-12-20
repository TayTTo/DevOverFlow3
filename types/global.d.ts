// No imports in this file: that keeps it a *global* declaration file, so
// Question, Tag, ActionResponse, ... are available everywhere without importing.

interface Tag {
  _id: string,
  name: string,
}

interface Author {
  _id: string,
  name: string,
  image: string,
}

interface Question {
  _id: string,
  title: string,
  description: string,
  tags: Tag[],
  author: Author,
  upvotes: number,
  views: number,
  answer: number,
  createdAt: Date,
}

type ActionResponse<T = null> = {
  success: boolean;
  data?: T;
  error?: {
    message: string,
    details?: Record<string, string[]>;
  },
  status?: number;
}

type SuccessResponse<T = null> = ActionResponse<T> & { success: true };
type ErrorResponse = ActionResponse<undefined> & { success: false };

type APIErrorResponse = Response;
type APIResponse = Response;
