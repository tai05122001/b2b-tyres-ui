/**
 * Progress and scoring utility functions for LMS Smart UI
 */

/**
 * Calculate progress percentage
 * @param completed - Number of completed items
 * @param total - Total number of items
 * @returns Progress percentage (0-100)
 */
export const calculateProgress = (completed: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

/**
 * Calculate grade based on score
 * @param totalScore - Student's total score
 * @param maxScore - Maximum possible score
 * @param scale - Scale type ('10' for 0-10 scale, '100' for 0-100 scale, 'letter' for A-F)
 * @returns Grade as number or letter
 */
export const calculateGrade = (
  totalScore: number,
  maxScore: number,
  scale: '10' | '100' | 'letter' = '10'
): number | string => {
  if (maxScore === 0) return scale === 'letter' ? 'F' : 0;

  const percentage = (totalScore / maxScore) * 100;

  switch (scale) {
    case '10':
      return Math.round((percentage / 100) * 10 * 10) / 10; // Round to 1 decimal
    case '100':
      return Math.round(percentage);
    case 'letter':
      if (percentage >= 90) return 'A';
      if (percentage >= 80) return 'B';
      if (percentage >= 70) return 'C';
      if (percentage >= 60) return 'D';
      return 'F';
    default:
      return Math.round((percentage / 100) * 10 * 10) / 10;
  }
};

/**
 * Calculate quiz result
 * @param answers - Student's answers
 * @param correctAnswers - Correct answers
 * @returns Quiz result object
 */
export const getQuizResult = (
  answers: any[],
  correctAnswers: any[]
): {
  correct: number;
  incorrect: number;
  total: number;
  percentage: number;
  score: number;
} => {
  const total = answers.length;
  let correct = 0;
  let incorrect = 0;

  answers.forEach((answer, index) => {
    if (answer === correctAnswers[index]) {
      correct++;
    } else {
      incorrect++;
    }
  });

  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    correct,
    incorrect,
    total,
    percentage,
    score,
  };
};

/**
 * Get grade label in Vietnamese
 * @param grade - Grade value
 * @param scale - Scale type
 * @returns Vietnamese grade label
 */
export const getGradeLabelVN = (
  grade: number | string,
  scale: '10' | '100' | 'letter' = '10'
): string => {
  if (scale === 'letter') {
    switch (grade) {
      case 'A':
        return 'Xuất sắc';
      case 'B':
        return 'Giỏi';
      case 'C':
        return 'Khá';
      case 'D':
        return 'Trung bình';
      case 'F':
        return 'Yếu';
      default:
        return 'Không xác định';
    }
  }

  const numGrade = typeof grade === 'string' ? parseFloat(grade) : grade;

  if (scale === '100') {
    if (numGrade >= 90) return 'Xuất sắc';
    if (numGrade >= 80) return 'Giỏi';
    if (numGrade >= 70) return 'Khá';
    if (numGrade >= 60) return 'Trung bình';
    return 'Yếu';
  }

  // Scale 10
  if (numGrade >= 9) return 'Xuất sắc';
  if (numGrade >= 8) return 'Giỏi';
  if (numGrade >= 7) return 'Khá';
  if (numGrade >= 6) return 'Trung bình';
  if (numGrade >= 5) return 'Yếu';
  return 'Kém';
};

/**
 * Check if student passed based on passing score
 * @param score - Student's score
 * @param passingScore - Minimum passing score
 * @returns True if student passed
 */
export const isPassed = (score: number, passingScore: number = 60): boolean => {
  return score >= passingScore;
};

/**
 * Get progress status based on percentage
 * @param percentage - Progress percentage
 * @returns Progress status
 */
export const getProgressStatus = (
  percentage: number
): {
  status: 'not-started' | 'in-progress' | 'completed';
  label: string;
  color: string;
} => {
  if (percentage === 0) {
    return {
      status: 'not-started',
      label: 'Chưa bắt đầu',
      color: 'gray',
    };
  }

  if (percentage < 100) {
    return {
      status: 'in-progress',
      label: 'Đang học',
      color: 'blue',
    };
  }

  return {
    status: 'completed',
    label: 'Hoàn thành',
    color: 'green',
  };
};
