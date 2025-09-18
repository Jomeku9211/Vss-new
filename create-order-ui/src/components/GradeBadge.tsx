import React from 'react';
interface GradeBadgeProps {
  grade: string;
}
export function GradeBadge({
  grade
}: GradeBadgeProps) {
  const getGradeStyles = () => {
    const gradeValue = grade.toLowerCase();
    if (gradeValue.includes('prime')) {
      return 'bg-yellow-500 text-white shadow-yellow-500/20';
    } else if (gradeValue === 'a' || gradeValue === '304') {
      return 'bg-indigo-500 text-white shadow-indigo-500/20';
    } else if (gradeValue === '430') {
      return 'bg-pink-500 text-white shadow-pink-500/20';
    } else if (gradeValue.includes('180')) {
      return 'bg-cyan-500 text-white shadow-cyan-500/20';
    } else if (gradeValue.includes('220')) {
      return 'bg-violet-500 text-white shadow-violet-500/20';
    } else {
      return 'bg-orange-500 text-white shadow-orange-500/20';
    }
  };
  return <div className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${getGradeStyles()}`}>
      {grade}
    </div>;
}