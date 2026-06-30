/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Check, Save, UserPlus, Info, DollarSign, Clock, AlertTriangle } from 'lucide-react';
import { Student, StudentStatus, Technology } from '../types';
import { DAYS_OF_WEEK } from '../constants';

interface StudentFormModalProps {
  student: Student | null; // null if creating a new student
  isOpen: boolean;
  technologies: Technology[];
  onClose: () => void;
  onSave: (student: Student) => void;
}

export default function StudentFormModal({
  student,
  isOpen,
  technologies,
  onClose,
  onSave
}: StudentFormModalProps) {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [studentNo, setStudentNo] = useState('');
  const [status, setStatus] = useState<StudentStatus>('active');
  const [day, setDay] = useState('PAZARTESİ');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [monthlyEarnings, setMonthlyEarnings] = useState(2800);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [totalHours, setTotalHours] = useState(0);
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentInfo, setPaymentInfo] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'unpaid' | 'delayed'>('unpaid');
  const [attendanceStatus, setAttendanceStatus] = useState<'present' | 'absent' | 'excused' | 'postponed' | 'cancelled' | ''>('');
  const [lessonTime, setLessonTime] = useState('');
  const [lessonDate, setLessonDate] = useState('');  const [isRecurring, setIsRecurring] = useState(true);
  const [lessonLink, setLessonLink] = useState('');
  const [currentEducation, setCurrentEducation] = useState('');
  const [currentTopicPosition, setCurrentTopicPosition] = useState('');
 
  // Hydrate fields if editing
  useEffect(() => {
    if (student) {
      setName(student.name);
      setStudentNo(student.studentNo);
      setStatus(student.status);
      setDay(student.day);
      setSelectedTechs(student.technologies);
      setMonthlyEarnings(student.monthlyEarnings);
      setTotalEarnings(student.totalEarnings);
      setTotalHours(student.totalHours);
      setParentName(student.parentName);
      setPhone(student.phone);
      setPaymentInfo(student.paymentInfo);
      setNotes(student.notes);
      setPaymentStatus(student.paymentStatus || 'unpaid');
      setAttendanceStatus(student.attendanceStatus || '');
      setLessonTime(student.lessonTime || '');
      setLessonDate(student.lessonDate || '');
      setIsRecurring(student.isRecurring !== undefined ? student.isRecurring : true);
      setLessonLink(student.lessonLink || '');
      setCurrentEducation(student.currentEducation || '');
      setCurrentTopicPosition(student.currentTopicPosition || '');
    } else {
      // Clear for new student
      setName('');
      setStudentNo('');
      setStatus('active');
      setDay('PAZARTESİ');
      setSelectedTechs([]);
      setMonthlyEarnings(2800);
      setTotalEarnings(0);
      setTotalHours(0);
      setParentName('');
      setPhone('');
      setPaymentInfo('');
      setNotes('');
      setPaymentStatus('unpaid');
      setAttendanceStatus('');
      setLessonTime('');
      setLessonDate('');
      setIsRecurring(true);
      setLessonLink('');
      setCurrentEducation('');
      setCurrentTopicPosition('');
    }
  }, [student, isOpen]);

  const handleTechToggle = (tech: string) => {
    if (selectedTechs.includes(tech)) {
      setSelectedTechs(selectedTechs.filter((t) => t !== tech));
    } else {
      setSelectedTechs([...selectedTechs, tech]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Create record
    const updatedStudent: Student = {
      id: student ? student.id : Date.now().toString(),
      studentNo: (status === 'active' || status === 'completed') ? (studentNo || 'New') : '',
      name: name.trim(),
      day: (status === 'active' || status === 'completed') ? day : '-',
      technologies: selectedTechs,
      monthlyEarnings: status === 'active' ? Number(monthlyEarnings) : 0,
      totalEarnings: Number(totalEarnings),
      totalHours: Number(totalHours),
      paymentInfo: paymentInfo.trim(),
      status,
      parentName: parentName.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
      paymentStatus,
      attendanceStatus,
      lessonTime: lessonTime.trim(),
      lessonDate: lessonDate.trim(),
      isRecurring,
      lessonLink: lessonLink.trim(),
      lessonHistory: student ? student.lessonHistory : undefined,
      currentEducation: currentEducation.trim(),
      currentTopicPosition: currentTopicPosition.trim()
    };

    onSave(updatedStudent);
    onClose();
  };

  return (
    <div id="student-form-modal-overlay" className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[92vh] animate-scale-up">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-display">
                {student ? 'Öğrenci Kaydını Güncelle' : 'Yeni Özel Ders Öğrencisi Kaydı'}
              </h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                {student ? 'Öğrencinin ders planını, finansını ve notlarını düzenleyin' : 'Tüm müfredat ve ödeme detaylarıyla yeni bir üye kaydedin'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin text-xs text-slate-600">
          
          {/* Section: Basic info */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-sans">
              1. Temel Öğrenci Bilgileri
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Öğrenci Adı Soyadı *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn: Hakan Koçak"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-sans"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Sınıf / Portföy Durumu *
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStatus('active')}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                      status === 'active'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Aktif
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('paused')}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                      status === 'paused'
                        ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Pasif (Ara)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('prospective')}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                      status === 'prospective'
                        ? 'border-indigo-400 bg-indigo-50/50 text-indigo-700/90 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Aday
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('completed')}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                      status === 'completed'
                        ? 'border-slate-600 bg-slate-100 text-slate-800 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Bitti (Pasif)
                  </button>
                </div>
              </div>
            </div>

            {(status === 'active' || status === 'completed') && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                      Ders Tarihi (Seçilebilir)
                    </label>
                    <input
                      type="date"
                      value={lessonDate}
                      onChange={(e) => {
                        const dateVal = e.target.value;
                        setLessonDate(dateVal);
                        if (dateVal) {
                          const jsDate = new Date(dateVal);
                          const dayIndex = jsDate.getDay(); // 0: Sunday, 1: Monday, etc.
                          const turkishDays = ['PAZAR', 'PAZARTESİ', 'SALI', 'ÇARŞAMBA', 'PERŞEMBE', 'CUMA', 'CUMARTESİ'];
                          setDay(turkishDays[dayIndex]);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                      Ders Günü *
                    </label>
                    <select
                      value={day}
                      onChange={(e) => setDay(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-sans cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    >
                      <option value="-">BELİRSİZ / GÜN YOK</option>
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                      Ders Saati (SS:DD) *
                    </label>
                    <input
                      type="text"
                      value={lessonTime}
                      onChange={(e) => setLessonTime(e.target.value)}
                      placeholder="Örn: 15:30"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                      Öğrenci No
                    </label>
                    <input
                      type="text"
                      value={studentNo}
                      onChange={(e) => setStudentNo(e.target.value)}
                      placeholder="Örn: 19"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isRecurring"
                      checked={isRecurring}
                      onChange={(e) => setIsRecurring(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded-sm focus:ring-indigo-500/20 focus:ring-2"
                    />
                    <label htmlFor="isRecurring" className="text-[11px] font-bold text-slate-700 cursor-pointer select-none font-sans">
                      Her hafta bu gün tekrarlansın (Tekrarlı Ders)
                    </label>
                  </div>
                  <span className="text-[10px] text-slate-400 font-sans">
                    {isRecurring 
                      ? `${day ? `${day} günleri` : 'Seçilen günde'} her hafta otomatik seans` 
                      : 'Sadece tek seferlik ders seansı'
                    }
                  </span>
                </div>
              </div>
            )}

            {(status === 'active' || status === 'completed') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Canlı Ders Bağlantı Linki (Zoom / Google Meet / Teams)
                </label>
                <input
                  type="url"
                  value={lessonLink}
                  onChange={(e) => setLessonLink(e.target.value)}
                  placeholder="Örn: https://meet.google.com/abc-defg-hij"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans text-sm"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Eğitmenin derse hızlıca katılması için bugün sekmesinde buton olarak görüntülenecektir.
                </span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 my-4" />

          {/* Section: Technologies */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-sans">
              2. Aldığı Eğitim Müfredatları (Seçiniz)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {technologies.map((tech) => {
                const techName = tech.name;
                const isSelected = selectedTechs.includes(techName);
                return (
                  <button
                    key={techName}
                    type="button"
                    onClick={() => handleTechToggle(techName)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-left font-sans transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                      isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="truncate text-[10px]">{techName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 my-4" />

          {/* Section: Custom Curriculum Tracking (Hangi Eğitim & Nerede Kaldı) */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-sans">
              Müfredat Takibi (Eğitim ve Kalınan Konu Bilgisi)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Devam Edilen Eğitim / Seans Programı
                </label>
                <input
                  type="text"
                  value={currentEducation}
                  onChange={(e) => setCurrentEducation(e.target.value)}
                  placeholder="Örn: Python Giriş ve Veri Analitiği, Scratch Oyun Geliştirme vb."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans text-sm"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Öğrencinin güncel olarak hangi eğitime devam ettiğini yazar.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  En Son Kalınan Konu / Kaldığı Yer
                </label>
                <input
                  type="text"
                  value={currentTopicPosition}
                  onChange={(e) => setCurrentTopicPosition(e.target.value)}
                  placeholder="Örn: Döngüler konusu bitti, Listelere geçilecek."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans text-sm"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Öğrencinin en son derste hangi konuda veya nerede kaldığını belirtir.
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 my-4" />

          {/* Section: Finance */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-sans">
              3. Finansal Detaylar & Seans Takibi
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {status === 'active' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                    Aylık Sabit Gelir (TL)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="number"
                      value={monthlyEarnings}
                      onChange={(e) => setMonthlyEarnings(Number(e.target.value))}
                      placeholder="2800"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans font-mono"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Kümülatif Toplam Gelir (TL)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    value={totalEarnings}
                    onChange={(e) => setTotalEarnings(Number(e.target.value))}
                    placeholder="41600"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Toplam Yapılan Ders Saati
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    step="0.5"
                    value={totalHours}
                    onChange={(e) => setTotalHours(Number(e.target.value))}
                    placeholder="60"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                Ödeme Planı Notu / Takvimi (Opsiyonel)
              </label>
              <input
                type="text"
                value={paymentInfo}
                onChange={(e) => setPaymentInfo(e.target.value)}
                placeholder="Örn: ÖDEME BİLGİSİ VERİLECEK. veya HER AYIN 15'İ GÖNDERECEK."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Ödemesi yaklaşan veya ödeme günleri sabit olan öğrencileri ana sayfada öne çıkarmak için kullanılır.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Ödeme Durumu (Tahsilat Durumu)
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-sans cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                >
                  <option value="paid">Ödendi (Yeşil)</option>
                  <option value="unpaid">Ödeme Bekliyor / Beklemede (Sarı)</option>
                  <option value="delayed">Ödeme Gecikti (Kırmızı)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Son Ders Yoklama Durumu
                </label>
                <select
                  value={attendanceStatus}
                  onChange={(e) => setAttendanceStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-sans cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                >
                  <option value="">Yoklama Alınmadı</option>
                  <option value="present">Ders Yapıldı (Geldi)</option>
                  <option value="absent">Gelmedi (Eksik)</option>
                  <option value="excused">İzinli (Mazeretli)</option>
                  <option value="postponed">Ertelendi</option>
                  <option value="cancelled">Ders İptal</option>
                </select>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 my-4" />

          {/* Section: Parent Contacts & Logs */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-sans">
              4. İletişim & Gözlem Notları
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Veli Adı Soyadı
                </label>
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Örn: Fadime Hanım veya Tuba Hanım"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  Veli Telefon Numarası
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Örn: 0506 157 57 85"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                Gelişim ve Eğitmen Notu
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Öğrencinin ilerleme durumu, ders içi tutumu veya dondurma sebepleri hakkında serbest notlar yazın..."
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans"
              />
            </div>
          </div>

        </form>

        {/* Footer */}
        <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold rounded-xl text-slate-600 transition-colors cursor-pointer"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-indigo-600/10 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Kaydet
          </button>
        </div>

      </div>
    </div>
  );
}
