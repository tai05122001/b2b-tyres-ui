/**
 * React Query configuration for LMS Smart UI
 */

import { QueryClient } from '@tanstack/react-query';

// Create query client with default options
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time: how long data is considered fresh
      staleTime: 5 * 60 * 1000, // 5 minutes

      // Cache time: how long data stays in cache when unused
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)

      // Retry failed requests
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },

      // Retry delay
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Refetch on window focus
      refetchOnWindowFocus: false,

      // Refetch on reconnect
      refetchOnReconnect: true,
    },
    mutations: {
      // Retry failed mutations
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        // Retry up to 2 times for other errors
        return failureCount < 2;
      },
    },
  },
});

// Query keys factory for consistent key management
export const queryKeys = {
  // Auth queries
  auth: {
    user: ['auth', 'user'] as const,
    permissions: ['auth', 'permissions'] as const,
  },

  // User queries
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: string) =>
      [...queryKeys.users.lists(), { filters }] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
  },

  // Course queries
  courses: {
    all: ['courses'] as const,
    lists: () => [...queryKeys.courses.all, 'list'] as const,
    list: (filters: string) =>
      [...queryKeys.courses.lists(), { filters }] as const,
    details: () => [...queryKeys.courses.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.courses.details(), id] as const,
    lessons: (courseId: string) =>
      [...queryKeys.courses.detail(courseId), 'lessons'] as const,
  },

  // Lesson queries
  lessons: {
    all: ['lessons'] as const,
    lists: () => [...queryKeys.lessons.all, 'list'] as const,
    list: (filters: string) =>
      [...queryKeys.lessons.lists(), { filters }] as const,
    details: () => [...queryKeys.lessons.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.lessons.details(), id] as const,
  },

  // Assignment queries
  assignments: {
    all: ['assignments'] as const,
    lists: () => [...queryKeys.assignments.all, 'list'] as const,
    list: (filters: string) =>
      [...queryKeys.assignments.lists(), { filters }] as const,
    details: () => [...queryKeys.assignments.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.assignments.details(), id] as const,
    submissions: (assignmentId: string) =>
      [...queryKeys.assignments.detail(assignmentId), 'submissions'] as const,
  },

  // Quiz queries
  quizzes: {
    all: ['quizzes'] as const,
    lists: () => [...queryKeys.quizzes.all, 'list'] as const,
    list: (filters: string) =>
      [...queryKeys.quizzes.lists(), { filters }] as const,
    details: () => [...queryKeys.quizzes.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.quizzes.details(), id] as const,
    results: (quizId: string) =>
      [...queryKeys.quizzes.detail(quizId), 'results'] as const,
  },

  // Dashboard queries
  dashboard: {
    stats: ['dashboard', 'stats'] as const,
    recentActivity: ['dashboard', 'recent-activity'] as const,
    announcements: ['dashboard', 'announcements'] as const,
  },
} as const;

// Utility function to invalidate related queries
export const invalidateQueries = {
  // Invalidate all user-related queries
  users: () => queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),

  // Invalidate specific user
  user: (id: string) =>
    queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) }),

  // Invalidate all course-related queries
  courses: () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.courses.all }),

  // Invalidate specific course
  course: (id: string) =>
    queryClient.invalidateQueries({ queryKey: queryKeys.courses.detail(id) }),

  // Invalidate all lesson-related queries
  lessons: () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.lessons.all }),

  // Invalidate specific lesson
  lesson: (id: string) =>
    queryClient.invalidateQueries({ queryKey: queryKeys.lessons.detail(id) }),

  // Invalidate all assignment-related queries
  assignments: () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.assignments.all }),

  // Invalidate specific assignment
  assignment: (id: string) =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.assignments.detail(id),
    }),

  // Invalidate all quiz-related queries
  quizzes: () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),

  // Invalidate specific quiz
  quiz: (id: string) =>
    queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.detail(id) }),

  // Invalidate dashboard queries
  dashboard: () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats }),
};
