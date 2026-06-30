/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Clock, BookOpen, AlertCircle, Sparkles, Check, X, ShieldAlert, ArrowRightLeft } from 'lucide-react';
import { Student, LessonRecord } from '../types';
import { DAYS_OF_WEEK } from '../constants';

interface WeeklyScheduleProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onUpdateStudent?: (student: Student) => void;
}

export default function WeeklySchedule({ students, onSelectStudent, onUpdateStudent }: WeeklyScheduleProps) {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [quickLogId, setQuickLogId] = useState<string | null>(null);
  const [quickStatus, setQuickStatus] = useState<'present' | 'absent' | 'excused' | 'postponed' | 'cancelled'>('present');
  const [quickNote, setQuickNote] = useState('');

  // Filter only active students who have assigned days
  const activeStudents = students.filter(
    (student) => student.status === 'active' && student.day !== '-' && student.day !== ''
  );

  // Calculate total students and earnings on each day
  const dayStats = DAYS_OF_WEEK.map((day) => {
    const studentsOnDay = activeStudents.filter((s) => s.day === day);
    const totalDailyRevenue = studentsOnDay.reduce((acc, s) => acc + (s.monthlyEarnings / 4), 0); // approximate weekly revenue
    return {
      day,
      students: studentsOnDay,
      count: studentsOnDay.length,
      revenue: totalDailyRevenue
    };
  });

  // Handle Drag & Drop Rescheduling
  const handleDragStart = (e: React.DragEvent, studentId: string) => {
    e.dataTransfer.setData('text/plain', studentId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Required to allow drop
  };

  const handleDrop = (e: React.DragEvent, targetDay: string) => {
    e.preventDefault();
    const studentId = e.dataTransfer.setData ? '' : ''; // dummy
    const actualId = e.dataTransfer.getData('text/plain');
    if (!actualId || !onUpdateStudent) return;

    const student = students.find((s) => s.id === actualId);
    if (student && student.day !== targetDay) {
      const updated = { ...student, day: targetDay };
      onUpdateStudent(updated);
    }
  };

  // Quick Lesson Log Save Handler
  const handleSaveQuickLog = (student: Student) => {
    if (!onUpdateStudent) return;

    // Determine default fee
    let fee = 0;
    if (quickStatus === 'present') {
      fee = student.monthlyEarnings / 4 || 800; // default rate
    }

    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];

    // Create record
    const newRecord: LessonRecord = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      date: formattedDate,
      status: quickStatus,
      fee: fee,
      note: quickNote.trim() || undefined,
      isPaid: false
    };

    const history = student.lessonHistory || [];
    const updatedHistory = [newRecord, ...history];

    // Calculate additions to totals
    let addHours = 0;
    let addEarnings = 0;

    if (quickStatus === 'present') {
      addHours = 1;
      addEarnings = fee;
    }

    const updatedStudent: Student = {
      ...student,
      lessonHistory: updatedHistory,
      totalHours: student.totalHours + addHours,
      totalEarnings: student.totalEarnings + addEarnings,
      attendanceStatus: quickStatus
    };

    onUpdateStudent(updatedStudent);
    
    // Reset form states
    setQuickLogId(null);
    setQuickStatus('present');
    setQuickNote('');
    alert(`${student.name} için yeni ders durumu başarıyla kaydedildi!`);
  };

  return (
    <div id="weekly-agenda-section" className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white rounded-xl p-5 border border-slate-200 shadow-sm gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 font-display flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            Haftalık Ders Ajandası ve Programı
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Ders günlerinizi <strong>sürükle-bırak</strong> ile kolayca değiştirin. Ders durumunu hızlıca güncelleyin.
          </p>
        </div>
        <div className="flex gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-semibold font-sans border border-indigo-100">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          Haftalık Toplam Seans: {activeStudents.length} Saat
        </div>
      </div>

      {/* Grid of Days */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
        {dayStats.map((dayData) => {
          const isSelected = selectedDay === dayData.day;
          const isWeekend = dayData.day === 'CUMARTESİ' || dayData.day === 'PAZAR';
          
          return (
            <div
              key={dayData.day}
              id={`schedule-column-${dayData.day}`}
              onClick={() => setSelectedDay(isSelected ? null : dayData.day)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, dayData.day)}
              className={`bg-white rounded-xl border transition-all duration-300 p-4 cursor-pointer flex flex-col min-h-[260px] ${
                isSelected
                  ? 'ring-2 ring-indigo-500 border-indigo-200 shadow-md transform -translate-y-1'
                  : 'border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
            >
              {/* Day Header */}
              <div className="flex justify-between items-center mb-3">
                <span className={`text-sm font-bold font-display ${isWeekend ? 'text-amber-600' : 'text-slate-800'}`}>
                  {dayData.day}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  dayData.count > 0 
                    ? (isWeekend ? 'bg-amber-50 text-amber-700' : 'bg-indigo-50 text-indigo-700')
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  {dayData.count} Ders
                </span>
              </div>

              {/* Day Stats */}
              {dayData.count > 0 && (
                <div className="text-[10px] text-slate-400 font-mono mb-4 border-b border-slate-50 pb-2 flex justify-between">
                  <span>Seans Geliri:</span>
                  <span className="font-bold text-slate-600">
                    {Math.round(dayData.revenue).toLocaleString('tr-TR')} TL
                  </span>
                </div>
              )}

              {/* Students List under the day */}
              <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[350px] scrollbar-thin">
                {dayData.count > 0 ? (
                  dayData.students.map((student) => (
                    <div
                      key={student.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, student.id)}
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent toggling column
                        onSelectStudent(student);
                      }}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200/60 hover:border-indigo-200 rounded-lg p-2.5 transition-all text-left relative cursor-grab active:cursor-grabbing group"
                      title="Ders gününü değiştirmek için başka bir güne sürükleyebilirsiniz."
                    >
                      {/* Drag handle hint for Desktop */}
                      <div className="absolute right-1 top-1 text-slate-300 group-hover:text-slate-400 transition-colors hidden sm:block">
                        <ArrowRightLeft className="w-2.5 h-2.5" />
                      </div>

                      <div className="flex justify-between items-start mb-1 gap-1">
                        <h4 className="text-xs font-bold text-slate-700 truncate pr-3">
                          {student.name.split(' - ')[0]}
                        </h4>
                        {student.lessonTime && (
                          <span className="flex flex-col items-end">
                            <span className="flex items-center gap-0.5 text-[9px] text-indigo-700 font-bold bg-indigo-50 px-1 rounded">
                              <Clock className="w-2.5 h-2.5 text-indigo-500" />
                              {student.lessonTime}
                            </span>
                            {student.isRecurring === false && (
                              <span className="text-[7px] text-rose-500 font-bold uppercase mt-0.5">
                                Tek Sefer
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      
                      {/* Sub-info */}
                      <div className="flex items-center justify-between text-[9px] text-slate-400 font-sans mb-1.5">
                        <span className="flex items-center gap-1 truncate">
                          <BookOpen className="w-2.5 h-2.5 text-slate-400" />
                          <span className="truncate">{student.technologies.slice(0, 2).join(', ')}</span>
                        </span>
                        {student.lessonDate && (
                          <span className="text-[8px] text-indigo-600 font-bold bg-indigo-50 px-1 rounded ml-1 font-mono" title="Ders Tarihi">
                            {student.lessonDate.substring(5)}
                          </span>
                        )}
                      </div>

                      {/* Earnings & Hour info */}
                      <div className="flex justify-between items-center text-[10px] mb-2">
                        <span className="text-slate-500 font-mono">{student.totalHours} Saat</span>
                        <span className="font-bold font-mono text-indigo-600">{student.monthlyEarnings} TL</span>
                      </div>
                      
                      {student.lessonLink && (
                        <a
                          href={student.lessonLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="w-full inline-flex items-center justify-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] py-1 px-1.5 rounded-md transition-colors cursor-pointer mb-2"
                        >
                          Derse Katıl
                        </a>
                      )}

                      {/* Quick Attendance / Cancel Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickLogId(quickLogId === student.id ? null : student.id);
                        }}
                        className="w-full text-center text-[9px] font-bold py-1 px-1.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Clock className="w-3 h-3 text-indigo-500" />
                        Ders Durumu Yoklama
                      </button>

                      {/* Quick Attendance Form Box */}
                      {quickLogId === student.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-2.5 p-2 bg-white border border-indigo-100 rounded-lg space-y-2 text-slate-700 shadow-xs"
                        >
                          <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                            <span className="text-[9px] font-bold text-slate-600">Hızlı Durum Raporu</span>
                            <button
                              onClick={() => setQuickLogId(null)}
                              className="p-0.5 hover:bg-slate-100 rounded text-slate-400"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Status select */}
                          <div className="space-y-1">
                            <label className="text-[8px] font-bold text-slate-400 block">DERS DURUMU</label>
                            <select
                              value={quickStatus}
                              onChange={(e) => setQuickStatus(e.target.value as any)}
                              className="w-full text-[10px] border border-slate-200 rounded px-1.5 py-1 bg-white focus:ring-1 focus:ring-indigo-500 font-sans"
                            >
                              <option value="present">🟢 Ders Yapıldı (+Saat & Ücret)</option>
                              <option value="absent">🔴 Gelmedi (Ücret Eklenmez)</option>
                              <option value="excused">🟡 İzinli (Ücret Eklenmez)</option>
                              <option value="postponed">🔵 Ertelendi (Ücret Eklenmez)</option>
                              <option value="cancelled">⚫ Ders İptal (Ücret Eklenmez)</option>
                            </select>
                          </div>

                          {/* Explanation Note */}
                          <div className="space-y-1">
                            <label className="text-[8px] font-bold text-slate-400 block">AÇIKLAMA / NOT</label>
                            <input
                              type="text"
                              value={quickNote}
                              onChange={(e) => setQuickNote(e.target.value)}
                              placeholder="Örn: Tatil ertelenmesi..."
                              className="w-full text-[10px] border border-slate-200 rounded px-1.5 py-1 focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>

                          {/* Save Button */}
                          <button
                            onClick={() => handleSaveQuickLog(student)}
                            className="w-full py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold rounded flex items-center justify-center gap-1 cursor-pointer transition-colors"
                          >
                            <Check className="w-3 h-3" />
                            Kaydet
                          </button>
                        </div>
                      )}
                      
                      {student.paymentInfo && !quickLogId && (
                        <div className="mt-1.5 pt-1.5 border-t border-slate-200/50 flex items-center gap-1 text-[8px] font-bold text-amber-600 uppercase tracking-tight">
                          <AlertCircle className="w-2.5 h-2.5 flex-shrink-0" />
                          <span className="truncate">{student.paymentInfo}</span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center text-slate-300 py-8">
                    <Clock className="w-6 h-6 text-slate-200 mb-1" />
                    <span className="text-[10px] font-sans">Boş Gün</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Guide Note */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-500 font-sans flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
        <div>
          <strong className="text-slate-700 font-semibold block mb-0.5">Kolay Planlama ve Rescheduling İpuçları</strong>
          Ders günlerini değiştirmek için bir öğrenci kartını tutup dilediğiniz başka bir güne <strong>sürükleyip bırakmanız</strong> yeterlidir. Kart altındaki <strong>"Ders Durumu Yoklama"</strong> butonuyla seans yapılamadı, ertelendi veya iptal oldu şeklinde açıklamalı hızlı seans kayıtları düşebilirsiniz.
        </div>
      </div>
    </div>
  );
}
