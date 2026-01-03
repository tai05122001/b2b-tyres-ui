/**
 * User and role utility functions for LMS Smart UI
 */

import type { User } from '@/types';

/**
 * Get user role label in Vietnamese
 * @param role - User role
 * @returns Vietnamese role label
 */
export const getUserRoleLabel = (role: string): string => {
  const roleLabels: Record<string, string> = {
    student: 'Học viên',
    teacher: 'Giảng viên',
    admin: 'Quản trị viên',
    moderator: 'Điều hành viên',
    instructor: 'Giảng viên',
    learner: 'Người học',
    guest: 'Khách',
  };

  return roleLabels[role.toLowerCase()] || role;
};

/**
 * Check if user is a teacher
 * @param user - User object
 * @returns True if user is a teacher
 */
export const isTeacher = (user: User | null): boolean => {
  if (!user) return false;
  return ['teacher', 'instructor', 'admin'].includes(user.role.toLowerCase());
};

/**
 * Check if user is a student
 * @param user - User object
 * @returns True if user is a student
 */
export const isStudent = (user: User | null): boolean => {
  if (!user) return false;
  return ['student', 'learner'].includes(user.role.toLowerCase());
};

/**
 * Check if user is an admin
 * @param user - User object
 * @returns True if user is an admin
 */
export const isAdmin = (user: User | null): boolean => {
  if (!user) return false;
  return user.role.toLowerCase() === 'admin';
};

/**
 * Check if user has specific permission
 * @param user - User object
 * @param permission - Permission to check
 * @returns True if user has permission
 */
export const hasPermission = (
  user: User | null,
  permission: string
): boolean => {
  if (!user) return false;

  // Admin has all permissions
  if (isAdmin(user)) return true;

  // Define permission mappings
  const permissions: Record<string, string[]> = {
    'course.create': ['teacher', 'instructor', 'admin'],
    'course.edit': ['teacher', 'instructor', 'admin'],
    'course.delete': ['teacher', 'instructor', 'admin'],
    'course.view': ['student', 'teacher', 'instructor', 'admin'],
    'user.manage': ['admin'],
    'grade.view': ['teacher', 'instructor', 'admin'],
    'grade.edit': ['teacher', 'instructor', 'admin'],
    'assignment.create': ['teacher', 'instructor', 'admin'],
    'assignment.submit': ['student', 'learner'],
    'quiz.take': ['student', 'learner'],
    'quiz.create': ['teacher', 'instructor', 'admin'],
    'announcement.create': ['teacher', 'instructor', 'admin'],
    'announcement.view': ['student', 'teacher', 'instructor', 'admin'],
  };

  const allowedRoles = permissions[permission];
  if (!allowedRoles) return false;

  return allowedRoles.includes(user.role.toLowerCase());
};

/**
 * Get user display name
 * @param user - User object
 * @returns Display name
 */
export const getUserDisplayName = (user: User | null): string => {
  if (!user) return 'Unknown User';
  return user.name || user.email || 'Unknown User';
};

/**
 * Get user initials for avatar
 * @param user - User object
 * @returns User initials
 */
export const getUserInitials = (user: User | null): string => {
  if (!user) return 'U';

  const name = user.name || user.email || 'Unknown User';
  const words = name.split(' ');

  if (words.length >= 2) {
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }

  return name.substring(0, 2).toUpperCase();
};

/**
 * Check if user can access course
 * @param user - User object
 * @param courseOwner - Course owner ID
 * @returns True if user can access course
 */
export const canAccessCourse = (
  user: User | null,
  courseOwner: string
): boolean => {
  if (!user) return false;

  // Admin can access all courses
  if (isAdmin(user)) return true;

  // Teacher can access their own courses
  if (isTeacher(user) && user.id === courseOwner) return true;

  // Students can access enrolled courses (this would need enrollment check)
  return isStudent(user);
};

/**
 * Get user role color for UI
 * @param role - User role
 * @returns Color class for UI
 */
export const getUserRoleColor = (role: string): string => {
  const roleColors: Record<string, string> = {
    student: 'text-blue-600 bg-blue-100',
    teacher: 'text-green-600 bg-green-100',
    admin: 'text-red-600 bg-red-100',
    moderator: 'text-purple-600 bg-purple-100',
    instructor: 'text-green-600 bg-green-100',
    learner: 'text-blue-600 bg-blue-100',
    guest: 'text-gray-600 bg-gray-100',
  };

  return roleColors[role.toLowerCase()] || 'text-gray-600 bg-gray-100';
};

/**
 * Check if user is active (not suspended/banned)
 * @param user - User object
 * @returns True if user is active
 */
export const isUserActive = (user: User | null): boolean => {
  if (!user) return false;

  // This would typically check a status field
  // For now, assume all users are active
  return true;
};

/**
 * Get user's enrollment status for a course
 * @param user - User object
 * @param courseId - Course ID
 * @returns Enrollment status
 */
export const getUserEnrollmentStatus = (
  user: User | null
  // _courseId: string
): 'not-enrolled' | 'enrolled' | 'completed' | 'dropped' => {
  if (!user) return 'not-enrolled';

  // This would typically check enrollment data
  // For now, return mock status
  if (isStudent(user)) return 'enrolled';
  if (isTeacher(user)) return 'enrolled';

  return 'not-enrolled';
};
