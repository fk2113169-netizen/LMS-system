import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string) {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateString;
  }
}

export function formatTime(dateString: string) {
  try {
    const d = new Date(dateString);
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return dateString;
  }
}

export function generateStudentID() {
  const segment1 = Math.floor(10000 + Math.random() * 90000);
  const segment2 = Math.floor(100000 + Math.random() * 900000);
  return `STU-${segment1}-${segment2}`;
}

export function generateEmployeeID(role: 'teacher' | 'admin') {
  const prefix = role === 'teacher' ? 'TCH' : 'ADM';
  const num = Math.floor(100 + Math.random() * 900);
  return `EMP-${prefix}-${num}`;
}
