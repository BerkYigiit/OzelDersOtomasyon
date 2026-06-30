/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  Check,
  Clock,
  AlertCircle,
  Coins,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  CheckCircle2,
  Undo,
  Calendar,
  AlertTriangle,
  FileSpreadsheet,
  TrendingUp,
  Sparkles,
  HelpCircle,
  Phone,
  User,
  BookOpen,
  MessageSquare,
  Plus,
  Trash2
} from 'lucide-react';
import { Student, LessonRecord } from '../types';

interface PaymentManagementProps {
  students: Student[];
  onUpdateStudent: (student: Student) => void;
}

type PaymentFilter = 'all' | 'overdue' | 'request' | 'pending' | 'up_to_date';

export default function PaymentManagement({ students, onUpdateStudent }: PaymentManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<PaymentFilter>('all');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);

  // States for manual extra lesson creation form
  const [showAddSessionId, setShowAddSessionId] = useState<string | null>(null);
  const [manualDate, setManualDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [manualStatus, setManualStatus] = useState<LessonRecord['status']>('present');
  const [manualFee, setManualFee] = useState<number>(800);
  const [manualNote, setManualNote] = useState<string>('');

  // Active students only
  const activeStudents = useMemo(() => {
    return students.filter(s => s.status === 'active');
  }, [students]);

  // Helper to compute unpaid present lessons for a student
  const getUnpaidPresentLessons = (student: Student) => {
    const history = student.lessonHistory || [];
    return history.filter(lesson => lesson.status === 'present' && !lesson.isPaid);
  };

  // Helper to get payment status badge and text for a student
  const getStudentPaymentStatus = (student: Student) => {
    const unpaidPresent = getUnpaidPresentLessons(student);
    const count = unpaidPresent.length;
    const totalUnpaidAmount = unpaidPresent.reduce((sum, lesson) => sum + lesson.fee, 0);

    if (count === 0) {
      return {
        type: 'up_to_date' as const,
        label: 'Ödemeler Güncel',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        textClass: 'text-emerald-700',
        icon: CheckCircle2,
        count,
        amount: totalUnpaidAmount
      };
    } else if (count >= 7) {
      return {
        type: 'overdue' as const,
        label: 'ÖDEME GECİKTİ',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse',
        textClass: 'text-rose-700 font-extrabold',
        icon: AlertTriangle,
        count,
        amount: totalUnpaidAmount
      };
    } else if (count >= 4) {
      return {
        type: 'request' as const,
        label: 'ÖDEME TALEP EDİLMELİ',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        textClass: 'text-amber-700 font-bold',
        icon: AlertCircle,
        count,
        amount: totalUnpaidAmount
      };
    } else {
      return {
        type: 'pending' as const,
        label: 'Bekleyen Ödeme',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        textClass: 'text-blue-700',
        icon: Clock,
        count,
        amount: totalUnpaidAmount
      };
    }
  };

  // Compute stats
  const stats = useMemo(() => {
    let totalUnpaidBalance = 0;
    let totalCollectedRevenue = 0;
    let overdueCount = 0;
    let requestCount = 0;
    let pendingCount = 0;
    let upToDateCount = 0;

    activeStudents.forEach(student => {
      const { type, amount } = getStudentPaymentStatus(student);
      totalUnpaidBalance += amount;

      // Calculate total collected revenue
      const history = student.lessonHistory || [];
      history.forEach(lesson => {
        if (lesson.status === 'present' && lesson.isPaid) {
          totalCollectedRevenue += lesson.fee;
        }
      });

      if (type === 'overdue') overdueCount++;
      else if (type === 'request') requestCount++;
      else if (type === 'pending') pendingCount++;
      else if (type === 'up_to_date') upToDateCount++;
    });

    return {
      totalUnpaidBalance,
      totalCollectedRevenue,
      overdueCount,
      requestCount,
      pendingCount,
      upToDateCount,
      totalStudents: activeStudents.length
    };
  }, [activeStudents]);

  // Filter students based on search and selected payment category
  const filteredStudents = useMemo(() => {
    return activeStudents.filter(student => {
      // Search filter
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (student.parentName && student.parentName.toLowerCase().includes(searchTerm.toLowerCase()));

      if (!matchesSearch) return false;

      // Category filter
      if (filter === 'all') return true;
      const { type } = getStudentPaymentStatus(student);
      return type === filter;
    });
  }, [activeStudents, searchTerm, filter]);

  // Actions: Toggle individual lesson paid status
  const handleToggleLessonPaid = (student: Student, lessonId: string) => {
    const history = student.lessonHistory || [];
    const updatedHistory = history.map(lesson => {
      if (lesson.id === lessonId) {
        return { ...lesson, isPaid: !lesson.isPaid };
      }
      return lesson;
    });

    // Recalculate student totalEarnings or preserve it?
    // Let's keep totalEarnings synced.
    // Wait, totalEarnings in Student is typically the sum of lessonHistory fees where status === 'present'.
    // Paid vs Unpaid doesn't change totalEarnings (which represents overall academic work earnings accrued).
    // So we just update the lesson record.
    const updatedStudent = {
      ...student,
      lessonHistory: updatedHistory
    };
    onUpdateStudent(updatedStudent);
  };

  // Actions: Mark all unpaid present lessons as paid for a student
  const handleMarkAllAsPaid = (student: Student) => {
    const history = student.lessonHistory || [];
    const updatedHistory = history.map(lesson => {
      if (lesson.status === 'present' && !lesson.isPaid) {
        return { ...lesson, isPaid: true };
      }
      return lesson;
    });

    const updatedStudent = {
      ...student,
      lessonHistory: updatedHistory
    };
    onUpdateStudent(updatedStudent);
  };

  // Actions: Update a lesson's fee individually
  const handleUpdateLessonFee = (student: Student, lessonId: string, newFee: number) => {
    const history = student.lessonHistory || [];
    const oldLesson = history.find(l => l.id === lessonId);
    if (!oldLesson) return;

    const diff = newFee - oldLesson.fee;

    const updatedHistory = history.map(lesson => {
      if (lesson.id === lessonId) {
        return { ...lesson, fee: newFee };
      }
      return lesson;
    });

    // Also update student totalEarnings!
    // Since totalEarnings tracks accrued earnings, adding to a lesson fee adds to overall student.totalEarnings
    // If the old lesson status is 'present' (which accrues earnings), update totalEarnings
    let updatedTotalEarnings = student.totalEarnings;
    if (oldLesson.status === 'present') {
      updatedTotalEarnings = Math.max(0, student.totalEarnings + diff);
    }

    const updatedStudent = {
      ...student,
      lessonHistory: updatedHistory,
      totalEarnings: updatedTotalEarnings
    };
    onUpdateStudent(updatedStudent);
  };

  // Actions: Update lesson status (present, absent, excused, postponed, cancelled)
  const handleUpdateLessonStatus = (student: Student, lessonId: string, newStatus: LessonRecord['status']) => {
    const history = student.lessonHistory || [];
    const oldLesson = history.find(l => l.id === lessonId);
    if (!oldLesson) return;

    const updatedHistory = history.map(lesson => {
      if (lesson.id === lessonId) {
        // If status changes to absent/excused/postponed/cancelled, we might set fee to 0 or keep it.
        // Let's default to 0 for non-present lessons, but preserve fee for 'present'
        let finalFee = lesson.fee;
        if (newStatus !== 'present' && lesson.status === 'present') {
          finalFee = 0; // standard behavior: if not held, fee is 0
        } else if (newStatus === 'present' && lesson.status !== 'present') {
          // If returning to present, restore original student standard fee or default 800
          finalFee = student.monthlyEarnings / 4 || 800;
        }
        return { ...lesson, status: newStatus, fee: finalFee };
      }
      return lesson;
    });

    // Recalculate total hours and total earnings!
    // present lessons = hours
    const oldStatusWasPresent = oldLesson.status === 'present';
    const newStatusIsPresent = newStatus === 'present';

    let diffHours = 0;
    let diffEarnings = 0;

    if (oldStatusWasPresent && !newStatusIsPresent) {
      diffHours = -1;
      diffEarnings = -oldLesson.fee;
    } else if (!oldStatusWasPresent && newStatusIsPresent) {
      diffHours = 1;
      const finalFee = student.monthlyEarnings / 4 || 800;
      diffEarnings = finalFee;
    }

    const updatedStudent = {
      ...student,
      lessonHistory: updatedHistory,
      totalHours: Math.max(0, student.totalHours + diffHours),
      totalEarnings: Math.max(0, student.totalEarnings + diffEarnings),
      attendanceStatus: updatedHistory[0]?.status || student.attendanceStatus
    };
    onUpdateStudent(updatedStudent);
  };

  // Actions: Update lesson note/explanation
  const handleUpdateLessonNote = (student: Student, lessonId: string, note: string) => {
    const history = student.lessonHistory || [];
    const updatedHistory = history.map(lesson => {
      if (lesson.id === lessonId) {
        return { ...lesson, note: note || undefined };
      }
      return lesson;
    });

    const updatedStudent = {
      ...student,
      lessonHistory: updatedHistory
    };
    onUpdateStudent(updatedStudent);
  };

  // Actions: Add custom/manual lesson record retrospectively
  const handleAddManualSession = (student: Student) => {
    const fee = manualStatus === 'present' ? manualFee : 0;
    const newSession: LessonRecord = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      date: manualDate || new Date().toISOString().split('T')[0],
      status: manualStatus,
      fee,
      note: manualNote.trim() || undefined,
      isPaid: false
    };

    const updatedHistory = [newSession, ...(student.lessonHistory || [])];

    // Adjust hours & accrued earnings
    let addHours = 0;
    let addEarnings = 0;
    if (manualStatus === 'present') {
      addHours = 1;
      addEarnings = fee;
    }

    const updatedStudent: Student = {
      ...student,
      lessonHistory: updatedHistory,
      totalHours: Math.max(0, student.totalHours + addHours),
      totalEarnings: Math.max(0, student.totalEarnings + addEarnings)
    };

    onUpdateStudent(updatedStudent);

    // Reset fields
    setShowAddSessionId(null);
    setManualDate(new Date().toISOString().split('T')[0]);
    setManualStatus('present');
    setManualFee(student.monthlyEarnings / 4 || 800);
    setManualNote('');
  };

  // Actions: Format polite WhatsApp reminder & trigger native app link
  const generateWhatsAppReminder = (student: Student) => {
    const unpaidLessons = getUnpaidPresentLessons(student);
    const count = unpaidLessons.length;
    const amount = unpaidLessons.reduce((sum, lesson) => sum + lesson.fee, 0);

    const greeting = student.parentName ? `Sayın ${student.parentName}` : `Merhaba ${student.name}`;
    const message = `${greeting}, umarım her şey yolundadır. ${student.name} ile yaptığımız son ${count} seanslık dersimizin toplam seans ücreti olan ${amount.toLocaleString('tr-TR')} TL'yi müsait olduğunuzda iletebilirseniz çok sevinirim. Destekleriniz için şimdiden çok teşekkürler, iyi günler dilerim! ✨`;

    const encodedText = encodeURIComponent(message);
    
    // Process phone number
    let cleanPhone = student.phone ? student.phone.replace(/\D/g, '') : '';
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '90' + cleanPhone.substring(1);
    } else if (cleanPhone.length === 10) {
      cleanPhone = '90' + cleanPhone;
    }

    if (cleanPhone) {
      window.open(`https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`, '_blank');
    } else {
      navigator.clipboard.writeText(message);
      alert("Veli telefon numarası sistemde kayıtlı değil. Fakat sizin için harika ve çok kibar bir hatırlatma mesajı hazırlayıp kopyaladım! Dilediğiniz mesaja yapıştırabilirsiniz:\n\n\"" + message + "\"");
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview/Guidelines Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between bg-white rounded-xl p-5 border border-slate-200 shadow-sm gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 font-display flex items-center gap-2">
            <Coins className="w-5 h-5 text-indigo-600" />
            Ödeme Bilgi ve Yönetim Paneli
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Öğrenci ödemelerini, seans yoklamalarını takip edin ve ücretleri ders ders doğrudan düzenleyin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] bg-slate-50 border border-slate-150 p-3 rounded-lg text-slate-600 font-sans max-w-xl">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block"></span>
            <span><strong>4+ Ders:</strong> Ödeme Talep Edilmeli</span>
          </div>
          <span className="text-slate-300 mx-1">|</span>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block animate-pulse"></span>
            <span><strong>7+ Ders:</strong> Ödeme Gecikti (Uyarı!)</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Cash Flow Balance and Progress Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Coins className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block font-sans">Alınacak Tutar (Bekleyen)</span>
              <span className="text-lg font-bold font-mono text-slate-800">{stats.totalUnpaidBalance.toLocaleString('tr-TR')} TL</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between text-[10px] text-slate-500 font-sans">
            <span>Tahsil Edilen: <strong className="text-emerald-600 font-mono">{stats.totalCollectedRevenue.toLocaleString('tr-TR')} TL</strong></span>
            <span>Oran: <strong className="text-indigo-600 font-mono">{Math.round((stats.totalCollectedRevenue / (stats.totalCollectedRevenue + stats.totalUnpaidBalance || 1)) * 100)}%</strong></span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${(stats.totalCollectedRevenue / (stats.totalCollectedRevenue + stats.totalUnpaidBalance || 1)) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl animate-pulse">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider font-sans block">Ödemesi Geciken</span>
            <span className="text-lg font-bold font-mono text-rose-600">{stats.overdueCount} Öğrenci</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider font-sans block">Ödeme Talep Edilecek</span>
            <span className="text-lg font-bold font-mono text-amber-600">{stats.requestCount} Öğrenci</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider font-sans block">Sorunsuz / Güncel</span>
            <span className="text-lg font-bold font-mono text-emerald-600">{stats.upToDateCount} Öğrenci</span>
          </div>
        </div>
      </div>

      {/* Filters & Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Öğrenci veya veli ismi ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
              filter === 'all'
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-150'
            }`}
          >
            Tümü ({stats.totalStudents})
          </button>
          <button
            onClick={() => setFilter('overdue')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border flex items-center gap-1 cursor-pointer ${
              filter === 'overdue'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100'
            }`}
          >
            Gecikenler ({stats.overdueCount})
          </button>
          <button
            onClick={() => setFilter('request')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border flex items-center gap-1 cursor-pointer ${
              filter === 'request'
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'
            }`}
          >
            Talep Edilecekler ({stats.requestCount})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
              filter === 'pending'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100'
            }`}
          >
            Bekleyenler ({stats.pendingCount})
          </button>
          <button
            onClick={() => setFilter('up_to_date')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
              filter === 'up_to_date'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
            }`}
          >
            Günceller ({stats.upToDateCount})
          </button>
        </div>
      </div>

      {/* Main Student Cards List */}
      <div className="space-y-4">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student) => {
            const { label, badgeClass, textClass, icon: StatusIcon, count, amount } = getStudentPaymentStatus(student);
            const isExpanded = expandedStudentId === student.id;
            const history = student.lessonHistory || [];

            return (
              <div
                key={student.id}
                className={`bg-white rounded-xl border transition-all duration-200 ${
                  isExpanded ? 'border-indigo-400 shadow-sm ring-1 ring-indigo-100' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Card Header Info */}
                <div
                  onClick={() => setExpandedStudentId(isExpanded ? null : student.id)}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                >
                  {/* Left: Student Identity */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-sm font-display">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-800 text-sm font-display">{student.name}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border flex items-center gap-1 ${badgeClass}`}>
                          <StatusIcon className="w-2.5 h-2.5" />
                          {label}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-sans mt-1">
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                          {student.technologies.join(', ')}
                        </span>
                        <span>•</span>
                        <span className="font-medium text-indigo-600">{student.day} {student.lessonTime ? `(${student.lessonTime})` : ''}</span>
                        {student.parentName && (
                          <>
                            <span>•</span>
                            <span>Veli: {student.parentName}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Payment Overview Accrued & Buttons */}
                  <div className="flex flex-wrap items-center gap-4 md:self-center">
                    {/* Unpaid Info */}
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider font-sans block">Alınacak Tutar</span>
                      <span className={`text-base font-bold font-mono block ${count > 0 ? 'text-indigo-600' : 'text-slate-500'}`}>
                        {amount.toLocaleString('tr-TR')} TL
                      </span>
                      <span className="text-[10px] text-slate-400 font-sans font-medium block">
                        {count > 0 ? `${count} Ödenmemiş Seans` : 'Tüm seanslar ödendi'}
                      </span>
                    </div>

                    {/* Quick Buttons */}
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      {count > 0 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => generateWhatsAppReminder(student)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                            title="WhatsApp üzerinden çok kibar bir ödeme hatırlatma mesajı hazırlayıp gönderir veya kopyalar."
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            Hatırlat
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`${student.name} isimli öğrencinin tüm (${count}) ödenmemiş ders seansını 'ÖDENDİ' olarak işaretlemek istiyor musunuz?`)) {
                                handleMarkAllAsPaid(student);
                              }
                            }}
                            className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Ödendi Yap
                          </button>
                        </div>
                      )}
                      <button
                        onClick={() => setExpandedStudentId(isExpanded ? null : student.id)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                        title="Ders Detaylarını Göster/Düzenle"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Expanded Lesson History List */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/40 p-4 sm:p-5 rounded-b-xl space-y-4">
                    <div className="flex justify-between items-center bg-slate-100/50 p-2 rounded-lg border border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-700 font-display">Ders Seans Listesi</span>
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold px-1.5 py-0.5 rounded-full font-mono">{history.length} Ders</span>
                      </div>

                      <button
                        onClick={() => {
                          if (showAddSessionId === student.id) {
                            setShowAddSessionId(null);
                          } else {
                            setShowAddSessionId(student.id);
                            setManualDate(new Date().toISOString().split('T')[0]);
                            setManualStatus('present');
                            setManualFee(student.monthlyEarnings / 4 || 800);
                            setManualNote('');
                          }
                        }}
                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Seans Ekle (Ekstra/Telafi vb.)
                      </button>
                    </div>

                    {showAddSessionId === student.id && (
                      <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-center border-b border-indigo-100/60 pb-1.5">
                          <span className="text-xs font-bold text-indigo-800 font-display flex items-center gap-1">
                            <Plus className="w-3.5 h-3.5" />
                            Yeni Seans Detayları (Telafi Dersi, Ek Seans vb.)
                          </span>
                          <span className="text-[9px] text-slate-400">Gecikmiş veya ekstra yapılan bir seansı geçmişe/bugüne ekleyin.</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          {/* Tarih */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-indigo-700 block font-sans">SEANS TARİHİ</label>
                            <input
                              type="date"
                              value={manualDate}
                              onChange={(e) => setManualDate(e.target.value)}
                              className="w-full text-xs border border-indigo-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                            />
                          </div>

                          {/* Durum */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-indigo-700 block font-sans">KATILIM DURUMU</label>
                            <select
                              value={manualStatus}
                              onChange={(e) => {
                                const newStat = e.target.value as any;
                                setManualStatus(newStat);
                                if (newStat !== 'present') {
                                  setManualFee(0);
                                } else {
                                  setManualFee(student.monthlyEarnings / 4 || 800);
                                }
                              }}
                              className="w-full text-xs border border-indigo-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold cursor-pointer font-sans"
                            >
                              <option value="present">Geldi (Yapıldı)</option>
                              <option value="absent">Gelmedi (Eksik)</option>
                              <option value="excused">İzinli (Mazeretli)</option>
                              <option value="postponed">Ertelendi</option>
                              <option value="cancelled">İptal Edildi</option>
                            </select>
                          </div>

                          {/* Ücret */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-indigo-700 block font-sans">SEANS ÜCRETİ (TL)</label>
                            <input
                              type="number"
                              value={manualFee}
                              onChange={(e) => setManualFee(Math.max(0, parseInt(e.target.value) || 0))}
                              disabled={manualStatus !== 'present'}
                              className={`w-full text-xs border border-indigo-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono ${
                                manualStatus !== 'present' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-700'
                              }`}
                            />
                          </div>

                          {/* Not */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-indigo-700 block font-sans">KONU / AÇIKLAMA</label>
                            <input
                              type="text"
                              value={manualNote}
                              onChange={(e) => setManualNote(e.target.value)}
                              placeholder="Örn: SQL Join Konusu, Telafi dersi vb."
                              className="w-full text-xs border border-indigo-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1 border-t border-indigo-100/30 font-sans">
                          <button
                            onClick={() => setShowAddSessionId(null)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition-all cursor-pointer font-sans"
                          >
                            Vazgeç
                          </button>
                          <button
                            onClick={() => handleAddManualSession(student)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer font-sans"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Seansı Kaydet
                          </button>
                        </div>
                      </div>
                    )}

                    {history.length > 0 ? (
                      <div className="bg-white border border-slate-200/60 rounded-xl overflow-hidden shadow-xs">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200/60 text-slate-500 font-bold font-sans">
                                <th className="p-3 w-32">Ders Tarihi</th>
                                <th className="p-3 w-40">Yoklama Durumu</th>
                                <th className="p-3 w-36 text-right">Ders Seans Ücreti</th>
                                <th className="p-3 w-36 text-center">Ödeme Durumu</th>
                                <th className="p-3">Ders Konusu / Açıklama (Ertelenme/İptal Nedeni vb.)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-sans">
                              {history.map((lesson) => (
                                <tr key={lesson.id} className="hover:bg-slate-50/50 transition-all">
                                  {/* Date */}
                                  <td className="p-3 font-mono text-slate-600 font-medium whitespace-nowrap">
                                    {new Date(lesson.date).toLocaleDateString('tr-TR', {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric'
                                    })}
                                  </td>

                                  {/* Attendance Status Selection */}
                                  <td className="p-3">
                                    <select
                                      value={lesson.status}
                                      onChange={(e) => handleUpdateLessonStatus(student, lesson.id, e.target.value as any)}
                                      className={`text-xs border rounded-lg px-2 py-1 bg-white font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer ${
                                        lesson.status === 'present'
                                          ? 'border-emerald-200 text-emerald-800 bg-emerald-50/30'
                                          : lesson.status === 'absent'
                                          ? 'border-rose-200 text-rose-800 bg-rose-50/30'
                                          : lesson.status === 'excused'
                                          ? 'border-amber-200 text-amber-800 bg-amber-50/30'
                                          : lesson.status === 'postponed'
                                          ? 'border-blue-200 text-blue-800 bg-blue-50/30'
                                          : 'border-slate-300 text-slate-600 bg-slate-50'
                                      }`}
                                    >
                                      <option value="present">Geldi (Yapıldı)</option>
                                      <option value="absent">Gelmedi (Eksik)</option>
                                      <option value="excused">İzinli</option>
                                      <option value="postponed">Ertelendi</option>
                                      <option value="cancelled">İptal Edildi</option>
                                    </select>
                                  </td>

                                  {/* Editable Individual Lesson Fee */}
                                  <td className="p-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <input
                                        type="number"
                                        value={lesson.fee}
                                        onChange={(e) => {
                                          const val = parseFloat(e.target.value);
                                          handleUpdateLessonFee(student, lesson.id, isNaN(val) ? 0 : val);
                                        }}
                                        min="0"
                                        step="50"
                                        disabled={lesson.status !== 'present'}
                                        title={lesson.status !== 'present' ? "Yapılmayan dersler 0 TL olarak kaydedilir." : "Ders ücretini doğrudan değiştirin."}
                                        className={`w-20 px-2 py-1 text-right font-mono text-xs border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 ${
                                          lesson.status !== 'present' ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200' : 'bg-white text-slate-700 border-slate-200'
                                        }`}
                                      />
                                      <span className={`text-[10px] font-bold ${lesson.status !== 'present' ? 'text-slate-400' : 'text-slate-500'}`}>TL</span>
                                    </div>
                                  </td>

                                  {/* Paid / Unpaid Interactive Status */}
                                  <td className="p-3 text-center">
                                    <button
                                      onClick={() => handleToggleLessonPaid(student, lesson.id)}
                                      disabled={lesson.status !== 'present'}
                                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                                        lesson.status !== 'present'
                                          ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                                          : lesson.isPaid
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                      }`}
                                    >
                                      {lesson.isPaid && lesson.status === 'present' ? (
                                        <>
                                          <Check className="w-3 h-3 text-emerald-600" />
                                          Ödendi
                                        </>
                                      ) : (
                                        <>
                                          <Clock className="w-3 h-3 text-slate-400" />
                                          Ödenmedi
                                        </>
                                      )}
                                    </button>
                                  </td>

                                  {/* Note / Cancel explanation input */}
                                  <td className="p-3">
                                    <input
                                      type="text"
                                      value={lesson.note || ''}
                                      onChange={(e) => handleUpdateLessonNote(student, lesson.id, e.target.value)}
                                      placeholder={
                                        lesson.status === 'postponed'
                                          ? 'Örn: Sınav haftası ertelendi, Çarşamba yapılacak...'
                                          : lesson.status === 'cancelled'
                                          ? 'Örn: Elektrik kesintisi nedeni ile iptal edildi...'
                                          : 'Ders konusu veya not girin...'
                                      }
                                      className="w-full px-2.5 py-1 border border-slate-200 rounded-lg text-xs text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white border border-slate-200/60 p-6 rounded-xl text-center text-slate-400">
                        Bu öğrencinin henüz kayıtlı bir ders geçmişi bulunmamaktadır.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400">
            Arama kriterlerine uygun ödeme kaydı bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
}
