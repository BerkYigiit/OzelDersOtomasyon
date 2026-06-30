/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Eye, Edit2, Trash2, Plus, Calendar, BookOpen, AlertCircle, Phone, Sparkles, Clock } from 'lucide-react';
import { Student, StudentStatus, Technology } from '../types';
import { DAYS_OF_WEEK } from '../constants';

interface StudentTableProps {
  students: Student[];
  technologies: Technology[];
  onSelectStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onIncrementHour: (student: Student) => void;
  onAddNewStudent: () => void;
  selectedTechFilter: string | null;
  onClearTechFilter: () => void;
  onUpdateStatus: (student: Student, status: StudentStatus) => void;
}

export default function StudentTable({
  students,
  technologies,
  onSelectStudent,
  onEditStudent,
  onDeleteStudent,
  onIncrementHour,
  onAddNewStudent,
  selectedTechFilter,
  onClearTechFilter,
  onUpdateStatus
}: StudentTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StudentStatus | 'all'>('all');
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [techFilter, setTechFilter] = useState<string>(selectedTechFilter || 'all');
  const [groupTab, setGroupTab] = useState<'all' | 'active' | 'passive'>('all');
  const [sortBy, setSortBy] = useState<'name-asc' | 'day-asc' | 'total-hours-desc' | 'total-earnings-desc'>('name-asc');

  // Sync state if selectedTechFilter changes from parent
  React.useEffect(() => {
    if (selectedTechFilter) {
      setTechFilter(selectedTechFilter);
    }
  }, [selectedTechFilter]);

  // Handle tech filter change locally and update parent state if necessary
  const handleTechChange = (val: string) => {
    setTechFilter(val);
    if (val === 'all') {
      onClearTechFilter();
    }
  };

  // Filtered students
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.technologies.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())) ||
      student.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.parentName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || student.status === statusFilter;
    
    // Group Tab filter logic: Active vs Passive
    const matchesGroup =
      groupTab === 'all' ||
      (groupTab === 'active' && student.status === 'active') ||
      (groupTab === 'passive' && student.status !== 'active');

    const matchesDay = dayFilter === 'all' || student.day === dayFilter;
    const matchesTech =
      techFilter === 'all' ||
      student.technologies.map(t => t.toUpperCase()).includes(techFilter.toUpperCase());

    return matchesSearch && matchesStatus && matchesGroup && matchesDay && matchesTech;
  });

  // Sorted students based on selected sort criteria
  const sortedStudents = React.useMemo(() => {
    return [...filteredStudents].sort((a, b) => {
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name, 'tr');
      }
      if (sortBy === 'day-asc') {
        const dayOrder: Record<string, number> = {
          'Pazartesi': 1,
          'Salı': 2,
          'Çarşamba': 3,
          'Perşembe': 4,
          'Cuma': 5,
          'Cumartesi': 6,
          'Pazar': 7,
          '-': 8
        };
        const orderA = dayOrder[a.day] || 9;
        const orderB = dayOrder[b.day] || 9;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        // secondary sort by lesson time
        const timeA = a.lessonTime || '23:59';
        const timeB = b.lessonTime || '23:59';
        if (timeA !== timeB) {
          return timeA.localeCompare(timeB);
        }
        return a.name.localeCompare(b.name, 'tr');
      }
      if (sortBy === 'total-hours-desc') {
        return b.totalHours - a.totalHours;
      }
      if (sortBy === 'total-earnings-desc') {
        return b.totalEarnings - a.totalEarnings;
      }
      return 0;
    });
  }, [filteredStudents, sortBy]);

  const getStatusBadge = (status: StudentStatus) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
            Aktif Ders
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5" />
            Ara Verildi
          </span>
        );
      case 'prospective':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-1.5" />
            Aday Öğrenci
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1.5" />
            Eğitim Bitti
          </span>
        );
    }
  };

  return (
    <div id="student-directory-section" className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Öğrenci adı, teknoloji veya ders notlarında ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-sans"
          />
        </div>

        {/* Filter Selection Group */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StudentStatus | 'all')}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans cursor-pointer"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="active">Aktif Öğrenciler</option>
            <option value="paused">Ara Verenler</option>
            <option value="prospective">Yeni Başlayacaklar</option>
            <option value="completed">Eğitimi Bitenler (Bitti)</option>
          </select>

          {/* Day Filter */}
          <select
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans cursor-pointer"
          >
            <option value="all">Tüm Günler</option>
            {DAYS_OF_WEEK.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
            <option value="-">Gün Atanmamış (-)</option>
          </select>

          {/* Tech Filter */}
          <select
            value={techFilter}
            onChange={(e) => handleTechChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans cursor-pointer"
          >
            <option value="all">Tüm Müfredatlar</option>
            {technologies.map((tech) => (
              <option key={tech.name} value={tech.name}>
                {tech.name}
              </option>
            ))}
          </select>

          {/* Sort Selection */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-lg border border-indigo-200 bg-indigo-50/50 text-xs font-bold text-indigo-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans cursor-pointer"
            title="Öğrenci sıralama seçeneği"
          >
            <option value="name-asc">🔤 Sıralama: A - Z</option>
            <option value="day-asc">📅 Sıralama: Haftanın Günü (Pzt - Pzr)</option>
            <option value="total-hours-desc">⏳ Sıralama: Toplam Saat</option>
            <option value="total-earnings-desc">💰 Sıralama: Toplam Gelir</option>
          </select>

          {/* Add Student Button */}
          <button
            onClick={onAddNewStudent}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-all shadow-sm shadow-indigo-600/10 cursor-pointer ml-auto xl:ml-0"
          >
            <Plus className="w-4 h-4" />
            Yeni Öğrenci Ekle
          </button>
        </div>
      </div>

      {/* Active - Passive Segmented Group Controller */}
      <div className="flex flex-wrap sm:flex-nowrap bg-slate-100 p-1 rounded-xl max-w-xl border border-slate-200/60 gap-1 sm:gap-0">
        <button
          onClick={() => { setGroupTab('all'); setStatusFilter('all'); }}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${
            groupTab === 'all'
              ? 'bg-white text-slate-800 shadow-xs border border-slate-200/55'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Tüm Öğrenciler ({students.length})
        </button>
        <button
          onClick={() => { setGroupTab('active'); setStatusFilter('all'); }}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            groupTab === 'active'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${groupTab === 'active' ? 'bg-white animate-pulse' : 'bg-emerald-500'}`} />
          AKTİF ÖĞRENCİLER ({students.filter(s => s.status === 'active').length})
        </button>
        <button
          onClick={() => { setGroupTab('passive'); setStatusFilter('all'); }}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            groupTab === 'passive'
              ? 'bg-slate-700 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${groupTab === 'passive' ? 'bg-white' : 'bg-slate-400'}`} />
          PASİF ÖĞRENCİLER ({students.filter(s => s.status !== 'active').length})
        </button>
      </div>

      {/* Student List Count Notification */}
      <div className="flex justify-between items-center text-xs text-slate-500 px-1 font-sans">
        <span>Filtrelenen sonuç: <strong className="text-slate-700 font-semibold">{filteredStudents.length}</strong> öğrenciden <strong className="text-slate-700 font-semibold">{students.length}</strong> tanesi listeleniyor.</span>
        {(searchTerm || statusFilter !== 'all' || dayFilter !== 'all' || techFilter !== 'all') && (
          <button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('all');
              setDayFilter('all');
              setTechFilter('all');
              onClearTechFilter();
            }}
            className="text-indigo-600 hover:text-indigo-800 font-semibold underline cursor-pointer"
          >
            Filtreleri Temizle
          </button>
        )}
      </div>

      {/* Directory Table Grid / Card Layout (Fully Responsive) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 font-sans tracking-wider uppercase">
                <th className="py-4 px-6">Öğrenci No</th>
                <th className="py-4 px-6">Öğrenci Adı Soyadı</th>
                <th className="py-4 px-6">Ders Günü</th>
                <th className="py-4 px-6">Eğitim Müfredatı</th>
                <th className="py-4 px-6">Aylık / Toplam Gelir</th>
                <th className="py-4 px-6">Toplam Saat</th>
                <th className="py-4 px-6">Ödeme Bilgisi / Durum</th>
                <th className="py-4 px-6 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedStudents.length > 0 ? (
                sortedStudents.map((student) => {
                  const unpaidCount = (student.lessonHistory || []).filter(r => r.status === 'present' && !r.isPaid).length;
                  return (
                  <tr
                    key={student.id}
                    id={`student-row-${student.id}`}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    {/* No */}
                    <td className="py-4.5 px-6 font-mono text-xs text-slate-400">
                      {student.studentNo ? `#${student.studentNo}` : '-'}
                    </td>

                    {/* Name & Parent */}
                    <td className="py-4.5 px-6">
                      <div className="font-bold text-slate-900 font-display flex items-center gap-1.5">
                        {student.name}
                        {student.status === 'active' && student.id === '10' && (
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                        )}
                      </div>
                      {student.parentName && (
                        <div className="text-xs text-slate-400 font-sans mt-0.5 flex items-center gap-1">
                          <span className="font-medium text-slate-500">Veli: {student.parentName}</span>
                          {student.phone && (
                            <span className="text-slate-300">| <Phone className="w-2.5 h-2.5 inline mx-0.5" /> {student.phone}</span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Day */}
                    <td className="py-4.5 px-6">
                      <div className="flex items-center gap-1.5 text-slate-700 font-semibold font-sans text-xs">
                        {student.day !== '-' ? (
                          <>
                            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                            {student.day}
                          </>
                        ) : (
                          <span className="text-slate-400 italic">Atanmamış</span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 mt-1">
                        {student.lessonTime && (
                          <div className="text-[10px] text-indigo-600 font-medium font-sans flex items-center gap-1 bg-indigo-50/50 px-1.5 py-0.5 rounded max-w-max">
                            <Clock className="w-3 h-3 text-indigo-400" />
                            <span>{student.lessonTime}</span>
                          </div>
                        )}
                        {student.lessonDate && (
                          <div className="text-[9px] text-indigo-600 font-bold font-sans flex items-center gap-1 bg-indigo-50/50 px-1.5 py-0.5 rounded max-w-max" title="Ders Seans Tarihi">
                            <span>📅 {student.lessonDate}</span>
                          </div>
                        )}
                        {student.isRecurring === false && (
                          <div className="text-[8px] text-rose-600 font-bold uppercase tracking-wide bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded max-w-max">
                            Tek Seferlik
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Tech Stacks */}
                    <td className="py-4.5 px-6 max-w-[240px]">
                      <div className="flex flex-wrap gap-1">
                        {student.technologies.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200/50"
                          >
                            {tech}
                          </span>
                        ))}
                        {student.technologies.length > 3 && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                            +{student.technologies.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Earnings */}
                    <td className="py-4.5 px-6">
                      <div className="font-bold text-slate-800 font-mono">
                        {student.monthlyEarnings > 0 ? (
                          <span>{student.monthlyEarnings.toLocaleString('tr-TR')} TL<span className="text-[10px] text-slate-400 font-sans font-normal block">Aylık</span></span>
                        ) : (
                          <span className="text-slate-400 font-sans font-normal block">-</span>
                        )}
                      </div>
                      <div className="text-xs text-emerald-600 font-semibold font-mono mt-0.5">
                        {student.totalEarnings > 0 ? `+${student.totalEarnings.toLocaleString('tr-TR')} TL` : '0 TL'}
                        <span className="text-[9px] text-slate-400 font-sans font-normal inline"> Toplam</span>
                      </div>
                    </td>

                    {/* Total Hours */}
                    <td className="py-4.5 px-6">
                      <div className="font-semibold text-slate-700 font-mono">
                        {student.totalHours} Saat
                      </div>
                      <button
                        onClick={() => onIncrementHour(student)}
                        title="Ders Saati Ekle (+1 Saat)"
                        className="inline-flex items-center gap-0.5 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 mt-1 cursor-pointer bg-indigo-50 px-1.5 py-0.5 rounded"
                      >
                        <Plus className="w-2.5 h-2.5" /> 1 Sa
                      </button>
                    </td>

                    {/* Payment Info / Status */}
                    <td className="py-4.5 px-6">
                      <div className="space-y-1.5">
                        <select
                          value={student.status}
                          onChange={(e) => onUpdateStatus(student, e.target.value as StudentStatus)}
                          title="Öğrenci durumunu hızlıca değiştir"
                          className={`text-xs font-bold py-1 px-2.5 rounded-lg border focus:outline-hidden cursor-pointer transition-all ${
                            student.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : student.status === 'paused'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : student.status === 'completed'
                              ? 'bg-slate-100 text-slate-700 border-slate-300'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          }`}
                        >
                          <option value="active">🟢 Aktif Ders</option>
                          <option value="paused">🟡 Ara Verildi</option>
                          <option value="prospective">🔵 Aday Öğrenci</option>
                          <option value="completed">⚫ Eğitim Bitti</option>
                        </select>
                        {unpaidCount > 0 && (
                          <div className={`text-[10px] font-bold font-sans flex items-start gap-1 max-w-[180px] px-1.5 py-1 rounded-lg border ${
                            unpaidCount >= 8
                              ? 'bg-rose-50 text-rose-600 border-rose-200 animate-pulse'
                              : unpaidCount >= 4
                              ? 'bg-amber-50 text-amber-600 border-amber-200'
                              : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}>
                            <AlertCircle className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${
                              unpaidCount >= 8 ? 'text-rose-500' : unpaidCount >= 4 ? 'text-amber-500' : 'text-slate-400'
                            }`} />
                            <span className="leading-tight uppercase tracking-tight">
                              {unpaidCount >= 8 
                                ? `ACİL ÖDEME ALINACAK` 
                                : unpaidCount >= 4 
                                ? `ÖDEME BİLGİSİ VERİLECEK` 
                                : `${unpaidCount} Ödenmemiş Ders`
                              }
                            </span>
                          </div>
                        )}
                        {student.paymentInfo && (
                          <div className="text-[10px] text-amber-600 font-bold font-sans flex items-start gap-1 max-w-[180px] bg-amber-50/50 px-1.5 py-1 rounded-lg border border-amber-100">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                            <span className="leading-tight uppercase tracking-tight">{student.paymentInfo}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="py-4.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {student.lessonLink && (
                          <a
                            href={student.lessonLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Canlı Derse Katıl"
                            className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 hover:text-indigo-800 rounded-lg transition-all border border-indigo-100 cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                          </a>
                        )}
                        <button
                          onClick={() => onSelectStudent(student)}
                          title="Detayları Görüntüle"
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditStudent(student)}
                          title="Düzenle"
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`${student.name} isimli öğrenci kaydını silmek istediğinize emin misiniz?`)) {
                              onDeleteStudent(student.id);
                            }
                          }}
                          title="Sil"
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-sans">
                    Aradığınız kriterlere uygun öğrenci bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View */}
        <div className="block lg:hidden divide-y divide-slate-100">
          {sortedStudents.length > 0 ? (
            sortedStudents.map((student) => {
              const unpaidCount = (student.lessonHistory || []).filter(r => r.status === 'present' && !r.isPaid).length;
              return (
              <div key={student.id} className="p-5 hover:bg-slate-50/30 transition-colors">
                <div className="flex justify-between items-start mb-2 gap-2">
                  <div>
                    <div className="font-bold text-slate-900 font-display text-base">
                      {student.name}
                    </div>
                    {student.studentNo && (
                      <span className="text-xs text-slate-400 font-mono">Öğrenci No: #{student.studentNo}</span>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    <select
                      value={student.status}
                      onChange={(e) => onUpdateStatus(student, e.target.value as StudentStatus)}
                      className={`text-[10px] font-bold py-1 px-2 rounded-lg border focus:outline-hidden cursor-pointer transition-all ${
                        student.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : student.status === 'paused'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : student.status === 'completed'
                          ? 'bg-slate-100 text-slate-700 border-slate-300'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                    >
                      <option value="active">🟢 Aktif</option>
                      <option value="paused">🟡 Pasif/Ara</option>
                      <option value="prospective">🔵 Aday</option>
                      <option value="completed">⚫ Bitti</option>
                    </select>
                  </div>
                </div>

                {/* Parent Info */}
                {student.parentName && (
                  <div className="text-xs text-slate-500 font-sans bg-slate-50 rounded-xl p-2.5 mb-3 border border-slate-100">
                    <span className="font-semibold block text-slate-600">Veli: {student.parentName}</span>
                    {student.phone && (
                      <span className="text-[11px] block text-slate-500 mt-1">
                        <Phone className="w-3 h-3 inline mr-1 text-slate-400" /> {student.phone}
                      </span>
                    )}
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-xs font-sans">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Ders Günü / Saati:</span>
                    <div className="font-bold text-slate-700 flex flex-col gap-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                        {student.day !== '-' ? student.day : 'Atanmamış'}
                        {student.lessonTime && (
                          <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 px-1 rounded ml-1">
                            {student.lessonTime}
                          </span>
                        )}
                      </span>
                      {student.lessonDate && (
                        <span className="text-[9px] font-semibold text-slate-500 bg-slate-100 px-1 rounded max-w-max">
                          📅 {student.lessonDate}
                        </span>
                      )}
                      {student.isRecurring === false && (
                        <span className="text-[8px] font-bold uppercase tracking-wide text-rose-500 bg-rose-50 border border-rose-100 px-1 py-0.2 rounded max-w-max">
                          Tek Seferlik
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Toplam Seans:</span>
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      {student.totalHours} Saat
                      <button
                        onClick={() => onIncrementHour(student)}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer"
                      >
                        +1 Sa
                      </button>
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Sabit Aylık Gelir:</span>
                    <span className="font-bold text-slate-800 font-mono">
                      {student.monthlyEarnings > 0 ? `${student.monthlyEarnings.toLocaleString('tr-TR')} TL` : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Toplam Tahsilat:</span>
                    <span className="font-bold text-emerald-600 font-mono">
                      {student.totalEarnings.toLocaleString('tr-TR')} TL
                    </span>
                  </div>
                </div>

                {/* Tech Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {student.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200/50"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Dynamic Payment Warnings */}
                {unpaidCount > 0 && (
                  <div className={`border rounded-xl p-2.5 mb-4 text-xs font-sans flex items-start gap-1.5 ${
                    unpaidCount >= 8
                      ? 'bg-rose-50 border-rose-200 text-rose-700 animate-pulse'
                      : unpaidCount >= 4
                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}>
                    <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                      unpaidCount >= 8 ? 'text-rose-500' : unpaidCount >= 4 ? 'text-amber-500' : 'text-slate-400'
                    }`} />
                    <div className="flex-1">
                      <span className="font-extrabold block text-[10px] tracking-wide uppercase">
                        {unpaidCount >= 8 ? '🚨 ACİL ÖDEME ALINACAK (8+)' : unpaidCount >= 4 ? '⚠️ ÖDEME BİLGİSİ VERİLECEK (4+)' : '💵 ÖDENMEMİŞ DERSLER'}
                      </span>
                      <span className="block mt-0.5 text-[10.5px]">
                        {student.name} için {unpaidCount} ders ödemesi henüz alınmadı.
                      </span>
                    </div>
                  </div>
                )}

                {/* Attention Alert */}
                {student.paymentInfo && (
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-2.5 mb-4 text-xs text-amber-700 font-sans flex items-start gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span className="uppercase tracking-tight font-bold text-[10px]">{student.paymentInfo}</span>
                  </div>
                )}

                {/* Quick actions row */}
                <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-100">
                  {student.lessonLink && (
                    <a
                      href={student.lessonLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-white" /> Derse Katıl
                    </a>
                  )}
                  <button
                    onClick={() => onSelectStudent(student)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Detaylar
                  </button>
                  <button
                    onClick={() => onEditStudent(student)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-600 transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Düzenle
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`${student.name} isimli öğrenciyi silmek istediğinize emin misiniz?`)) {
                        onDeleteStudent(student.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Sil
                  </button>
                </div>
              </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-slate-400 font-sans">
              Aradığınız kriterlere uygun öğrenci bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
