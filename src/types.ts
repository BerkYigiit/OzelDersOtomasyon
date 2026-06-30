/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type StudentStatus = 'active' | 'paused' | 'prospective' | 'completed';

export interface LessonRecord {
  id: string;
  date: string; // e.g. "2026-06-29"
  status: 'present' | 'absent' | 'excused' | 'postponed' | 'cancelled'; // present (Geldi), absent (Gelmedi), excused (İzinli), postponed (Ertelendi), cancelled (İptal)
  fee: number; // in TL, e.g. 500
  note?: string;
  isPaid?: boolean; // isPaid: true (Ödendi), false/undefined (Ödenmedi)
}

export interface Homework {
  id: string;
  title: string;
  description?: string;
  dueDate?: string; // "2026-07-05"
  status: 'pending' | 'completed' | 'delayed';
}

export interface Student {
  id: string;
  studentNo: string; // Active students have a number (e.g. "1"), paused/prospects might have ""
  name: string;
  day: string; // e.g. "PAZARTESİ", "SALI", "-", etc.
  technologies: string[]; // e.g. ["PYTHON", "SMALL BASIC"]
  monthlyEarnings: number; // in TL, e.g. 2800
  totalEarnings: number; // in TL, e.g. 41600
  totalHours: number; // in hours, e.g. 60
  paymentInfo: string; // e.g. "ÖDEME BİLGİSİ VERİLECEK.", "HER AYIN 15'İ GÖNDERECEK."
  status: StudentStatus;
  parentName: string; // e.g. "Tuba Hanım"
  phone: string; // e.g. "0553 389 33 34"
  notes: string; // e.g. "8. sınıfa geçtiği için ara verildi."
  paymentStatus?: 'paid' | 'unpaid' | 'delayed'; // payment status: paid, unpaid (bekliyor), delayed (gecikti)
  attendanceStatus?: 'present' | 'absent' | 'excused' | 'postponed' | 'cancelled' | ''; // attendance: present (geldi), absent (gelmedi), excused (izinli), postponed (ertelendi), cancelled (iptal)
  lessonTime?: string; // e.g. "15:30"
  lessonDate?: string; // e.g. "2026-06-29"
  isRecurring?: boolean; // whether this is a recurring weekly lesson (default: true)
  lessonLink?: string; // Zoom or Google Meet URL
  lessonHistory?: LessonRecord[]; // Historical weekly lesson list with attendance and cost details
  homeworks?: Homework[]; // List of student assignments/homeworks
  curriculumProgress?: string[]; // Completed curriculum topics
  currentEducation?: string; // Hangi eğitime devam ediyor (Örn: Python Programlama, Web Tasarım)
  currentTopicPosition?: string; // Nerede Kaldı (Örn: Koşullu Durumlar konusu tamamlandı, Döngülere geçilecek)
}

export interface GeneralStats {
  monthlyEarnings: number;
  totalEarnings: number;
  totalHours: number;
  averageHourlyRate: number;
  totalStudents: number;
  activeStudents: number;
  pausedStudents: number;
  prospectiveStudents: number;
  completedStudents?: number;
}

export type TechnologyCategory = 'visual-coding' | 'text-coding' | '3d-design' | 'robotics' | 'web-game' | 'custom';

export interface Technology {
  name: string;
  category: TechnologyCategory;
}

export type ActiveTab = 'dashboard' | 'students' | 'schedule' | 'technologies' | 'payments';
