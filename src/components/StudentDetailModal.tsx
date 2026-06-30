/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calendar, BookOpen, AlertCircle, Phone, MessageSquare, Plus, Clock, Award, CheckSquare, Sparkles, ExternalLink, Trash2, Edit2, Upload, Check, FileSpreadsheet, ChevronDown, ChevronUp, Download, Clipboard, CalendarPlus } from 'lucide-react';
import { Student, LessonRecord, Homework } from '../types';
import * as XLSX from 'xlsx';
import { TECH_TOPIC_MAP } from '../utils/seedGenerator';

interface StudentDetailModalProps {
  student: Student | null;
  onClose: () => void;
  onIncrementHour: (student: Student) => void;
  onEdit: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
}

export default function StudentDetailModal({
  student,
  onClose,
  onIncrementHour,
  onEdit,
  onUpdateStudent
}: StudentDetailModalProps) {
  if (!student) return null;

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Build WhatsApp Link helper
  const getWhatsAppLink = (phone: string) => {
    // Strip non-digits
    const clean = phone.replace(/\D/g, '');
    if (!clean) return '#';
    // If it starts with '0', remove it and add '90'
    let formatted = clean;
    if (clean.startsWith('0')) {
      formatted = '90' + clean.substring(1);
    } else if (!clean.startsWith('90') && clean.startsWith('5')) {
      formatted = '90' + clean;
    }
    return `https://api.whatsapp.com/send?phone=${formatted}&text=Merhaba%20${student.parentName || student.name},%20derslerimiz%20ile%20ilgili%20görüntülüyorum...`;
  };

  // Estimated hourly wage calculated for active lessons
  const estimatedHourlyWage = student.totalHours > 0 
    ? Math.round(student.totalEarnings / student.totalHours) 
    : (student.monthlyEarnings > 0 ? Math.round(student.monthlyEarnings / 8) : 800); // default fallback estimate

  // Excel & Grouping states
  const [isHistoryExcelOpen, setIsHistoryExcelOpen] = useState(false);
  const [historyFile, setHistoryFile] = useState<File | null>(null);
  const [historyPreview, setHistoryPreview] = useState<LessonRecord[]>([]);
  const [historyDragActive, setHistoryDragActive] = useState(false);
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});
  const historyFileInputRef = React.useRef<HTMLInputElement>(null);

  // New States for expanded tutoring features
  const [modalTab, setModalTab] = useState<'lessons' | 'curriculum' | 'homework' | 'communication'>('lessons');

  // Homework local states
  const [newHomeworkTitle, setNewHomeworkTitle] = useState('');
  const [newHomeworkDesc, setNewHomeworkDesc] = useState('');
  const [newHomeworkDueDate, setNewHomeworkDueDate] = useState('');

  // Whatsapp and report preview states
  const [reportNote, setReportNote] = useState('');
  const [reportCopied, setReportCopied] = useState(false);

  // Custom education progress tracking states
  const [isEditingCustomProgress, setIsEditingCustomProgress] = useState(false);
  const [customEducation, setCustomEducation] = useState(student.currentEducation || '');
  const [customTopicPosition, setCustomTopicPosition] = useState(student.currentTopicPosition || '');

  useEffect(() => {
    setCustomEducation(student.currentEducation || '');
    setCustomTopicPosition(student.currentTopicPosition || '');
  }, [student.id, student.currentEducation, student.currentTopicPosition]);

  const handleSaveCustomProgress = () => {
    onUpdateStudent({
      ...student,
      currentEducation: customEducation,
      currentTopicPosition: customTopicPosition
    });
    setIsEditingCustomProgress(false);
  };

  // Group history records month-by-month and year-by-year
  const groupedHistory = React.useMemo(() => {
    const history = student.lessonHistory || [];
    const groups: { monthYear: string; records: LessonRecord[]; totalEarnings: number; totalHoursCount: number }[] = [];
    
    // Group records
    const tempGroups: Record<string, LessonRecord[]> = {};
    history.forEach(rec => {
      const d = new Date(rec.date);
      let groupKey = 'Tarihsiz / Diğer';
      if (!isNaN(d.getTime())) {
        const monthName = d.toLocaleDateString('tr-TR', { month: 'long' });
        const year = d.getFullYear();
        groupKey = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;
      }
      if (!tempGroups[groupKey]) {
        tempGroups[groupKey] = [];
      }
      tempGroups[groupKey].push(rec);
    });

    // Convert to ordered array
    Object.keys(tempGroups).forEach(key => {
      const records = tempGroups[key];
      records.sort((a, b) => b.date.localeCompare(a.date));
      
      const totalEarnedInMonth = records
        .filter(r => r.status === 'present')
        .reduce((sum, r) => sum + r.fee, 0);

      const totalHoursInMonth = records
        .filter(r => r.status === 'present')
        .length;

      groups.push({
        monthYear: key,
        records,
        totalEarnings: totalEarnedInMonth,
        totalHoursCount: totalHoursInMonth
      });
    });

    // Sort groups chronological descending
    groups.sort((a, b) => {
      const dateA = a.records[0]?.date || '';
      const dateB = b.records[0]?.date || '';
      return dateB.localeCompare(dateA);
    });

    return groups;
  }, [student.lessonHistory]);

  const unpaidLessons = React.useMemo(() => {
    return (student.lessonHistory || []).filter(r => r.status === 'present' && !r.isPaid);
  }, [student.lessonHistory]);

  const unpaidCount = unpaidLessons.length;

  const toggleMonth = (monthYear: string) => {
    setExpandedMonths(prev => ({
      ...prev,
      [monthYear]: prev[monthYear] === false ? true : false
    }));
  };

  const handleQuickNote = (topic: string) => {
    setNewNote(prev => prev ? `${prev}, ${topic}` : topic);
  };

  // Parse Excel / CSV for student lesson history
  const handleHistoryFileParse = (uploadedFile: File) => {
    setHistoryFile(uploadedFile);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        const rows = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });
        if (rows.length === 0) {
          alert('Excel dosyası boş görünüyor.');
          return;
        }

        const firstRow = rows[0] || [];
        const headers = firstRow.map((cell: any, index: number) => 
          cell ? String(cell).trim().toLowerCase() : `sütun ${index + 1}`
        );

        let dateColIdx = -1;
        let topicColIdx = -1;
        let statusColIdx = -1;
        let feeColIdx = -1;

        headers.forEach((h, idx) => {
          if (h.includes('tarih') || h.includes('gün') || h.includes('date') || h.includes('tarihi') || h.includes('zaman')) {
            if (dateColIdx === -1) dateColIdx = idx;
          }
          if (h.includes('konu') || h.includes('ders') || h.includes('not') || h.includes('içerik') || h.includes('açıklama') || h.includes('topic') || h.includes('description')) {
            if (topicColIdx === -1) topicColIdx = idx;
          }
          if (h.includes('durum') || h.includes('yoklama') || h.includes('katılım') || h.includes('status')) {
            if (statusColIdx === -1) statusColIdx = idx;
          }
          if (h.includes('ücret') || h.includes('fiyat') || h.includes('tutar') || h.includes('fee') || h.includes('price')) {
            if (feeColIdx === -1) feeColIdx = idx;
          }
        });

        if (dateColIdx === -1) dateColIdx = 0;
        if (topicColIdx === -1 && firstRow.length > 1) topicColIdx = 1;
        if (statusColIdx === -1 && firstRow.length > 2) statusColIdx = 2;
        if (feeColIdx === -1 && firstRow.length > 3) feeColIdx = 3;

        const dataRows = rows.slice(1);
        const parsedRecords: LessonRecord[] = [];

        dataRows.forEach((row, rowIndex) => {
          const rawDate = row[dateColIdx];
          if (!rawDate) return;

          let dateStr = '';
          if (typeof rawDate === 'number') {
            const excelEpoch = new Date(Date.UTC(1899, 11, 30));
            const parsedDate = new Date(excelEpoch.getTime() + rawDate * 24 * 60 * 60 * 1000);
            const yyyy = parsedDate.getFullYear();
            const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
            const dd = String(parsedDate.getDate()).padStart(2, '0');
            dateStr = `${yyyy}-${mm}-${dd}`;
          } else {
            const rawDateStr = String(rawDate).trim();
            if (rawDateStr.includes('.')) {
              const parts = rawDateStr.split('.');
              if (parts.length === 3) {
                const day = parts[0].padStart(2, '0');
                const month = parts[1].padStart(2, '0');
                const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
                dateStr = `${year}-${month}-${day}`;
              }
            } else if (rawDateStr.includes('/')) {
              const parts = rawDateStr.split('/');
              if (parts.length === 3) {
                const day = parts[0].padStart(2, '0');
                const month = parts[1].padStart(2, '0');
                const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
                dateStr = `${year}-${month}-${day}`;
              }
            } else {
              const dateObj = new Date(rawDateStr);
              if (!isNaN(dateObj.getTime())) {
                const yyyy = dateObj.getFullYear();
                const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
                const dd = String(dateObj.getDate()).padStart(2, '0');
                dateStr = `${yyyy}-${mm}-${dd}`;
              } else {
                dateStr = rawDateStr;
              }
            }
          }

          const rawTopic = topicColIdx !== -1 ? row[topicColIdx] : '';
          const topicStr = rawTopic ? String(rawTopic).trim() : '';

          const rawStatus = statusColIdx !== -1 ? row[statusColIdx] : '';
          let statusVal: 'present' | 'absent' | 'excused' = 'present';
          if (rawStatus) {
            const lowStatus = String(rawStatus).toLowerCase();
            if (lowStatus.includes('gelmedi') || lowStatus.includes('absent') || lowStatus.includes('yok') || lowStatus.includes('eksik') || lowStatus.includes('red')) {
              statusVal = 'absent';
            } else if (lowStatus.includes('izin') || lowStatus.includes('excused') || lowStatus.includes('mazeret')) {
              statusVal = 'excused';
            }
          }

          const rawFee = feeColIdx !== -1 ? row[feeColIdx] : null;
          let feeVal = estimatedHourlyWage;
          if (rawFee !== null && rawFee !== undefined) {
            const parsedNum = parseFloat(String(rawFee).replace(/[^0-9.-]+/g, ''));
            if (!isNaN(parsedNum) && parsedNum >= 0) {
              feeVal = parsedNum;
            }
          }

          parsedRecords.push({
            id: `excel-${rowIndex}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            date: dateStr,
            status: statusVal,
            fee: feeVal,
            note: topicStr || undefined
          });
        });

        parsedRecords.sort((a, b) => b.date.localeCompare(a.date));
        setHistoryPreview(parsedRecords);
      } catch (err) {
        console.error(err);
        alert('Excel dosyası çözümlenirken hata oluştu.');
      }
    };
    reader.readAsArrayBuffer(uploadedFile);
  };

  // Merge and apply lesson records loaded from Excel file
  const handleApplyHistoryExcel = () => {
    if (historyPreview.length === 0) return;

    const currentHistory = student.lessonHistory || [];
    const mergedHistory = [...currentHistory];
    
    let hoursDiff = 0;
    let earningsDiff = 0;
    let newRecordsCount = 0;

    historyPreview.forEach((newRec) => {
      const existingIdx = mergedHistory.findIndex((rec) => rec.date === newRec.date);
      if (existingIdx !== -1) {
        const oldRec = mergedHistory[existingIdx];
        
        const oldIsPresent = oldRec.status === 'present';
        const newIsPresent = newRec.status === 'present';
        
        if (oldIsPresent && !newIsPresent) {
          hoursDiff -= 1;
          earningsDiff -= oldRec.fee;
        } else if (!oldIsPresent && newIsPresent) {
          hoursDiff += 1;
          earningsDiff += newRec.fee;
        } else if (oldIsPresent && newIsPresent) {
          earningsDiff += (newRec.fee - oldRec.fee);
        }

        mergedHistory[existingIdx] = {
          ...oldRec,
          status: newRec.status,
          fee: newRec.fee,
          note: newRec.note || oldRec.note
        };
      } else {
        mergedHistory.push({
          ...newRec,
          id: Date.now().toString() + Math.random().toString(36).substring(2, 7)
        });
        
        newRecordsCount++;
        if (newRec.status === 'present') {
          hoursDiff += 1;
          earningsDiff += newRec.fee;
        }
      }
    });

    mergedHistory.sort((a, b) => b.date.localeCompare(a.date));

    const updatedTotalHours = Math.max(0, student.totalHours + hoursDiff);
    const updatedTotalEarnings = Math.max(0, student.totalEarnings + earningsDiff);
    const latestRecord = mergedHistory[0];
    const updatedAttendance = latestRecord ? latestRecord.status : student.attendanceStatus;

    const updatedStudent: Student = {
      ...student,
      lessonHistory: mergedHistory,
      totalHours: updatedTotalHours,
      totalEarnings: updatedTotalEarnings,
      attendanceStatus: updatedAttendance
    };

    onUpdateStudent(updatedStudent);
    alert(`${historyPreview.length} ders seansı başarıyla aktarıldı! (${newRecordsCount} yeni ders, ${historyPreview.length - newRecordsCount} ders güncellendi)`);
    
    // Clear and close
    setHistoryFile(null);
    setHistoryPreview([]);
    setIsHistoryExcelOpen(false);
  };

  // Export student's lesson history calendar list to Excel
  const handleExportHistoryToExcel = () => {
    try {
      const history = student.lessonHistory || [];
      if (history.length === 0) {
        alert('Aktarılacak ders geçmişi bulunmamaktadır.');
        return;
      }

      const dataToExport = history.map((rec) => {
        const d = new Date(rec.date);
        const formattedDate = isNaN(d.getTime()) 
          ? rec.date 
          : d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        
        const statusStr = 
          rec.status === 'present' ? 'Geldi (Yapıldı)' : 
          rec.status === 'absent' ? 'Gelmedi (Eksik)' : 
          rec.status === 'excused' ? 'İzinli (Mazeretli)' : 
          rec.status === 'postponed' ? 'Ertelendi' : 'Ders İptal';
        
        return {
          'Öğrenci Adı': student.name,
          'Ders Tarihi': formattedDate,
          'Yoklama Durumu': statusStr,
          'Ders Seans Ücreti (TL)': rec.fee,
          'Ders Konusu / Not': rec.note || ''
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Ders Gecmisi');
      XLSX.writeFile(workbook, `${student.name.replace(/\s+/g, '_')}_ders_gecmisi.xlsx`);
    } catch (err) {
      console.error(err);
      alert('Excel dosyası oluşturulurken hata oluştu.');
    }
  };

  const downloadLessonHistoryTemplate = () => {
    try {
      const sampleData = [
        { 'Tarih': '29.06.2026', 'Ders Konusu': 'Python Programlama Giriş', 'Yoklama': 'Geldi', 'Ders Ücreti': 800 },
        { 'Tarih': '22.06.2026', 'Ders Konusu': 'Döngüler ve Diziler', 'Yoklama': 'Geldi', 'Ders Ücreti': 800 },
        { 'Tarih': '15.06.2026', 'Ders Konusu': 'Fonksiyonlar', 'Yoklama': 'Gelmedi', 'Ders Ücreti': 0 },
        { 'Tarih': '08.06.2026', 'Ders Konusu': 'Genel Tekrar', 'Yoklama': 'İzinli', 'Ders Ücreti': 0 }
      ];
      const worksheet = XLSX.utils.json_to_sheet(sampleData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Ders Geçmişi Şablonu');
      XLSX.writeFile(workbook, 'ders_gecmisi_sablonu.xlsx');
    } catch (err) {
      console.error(err);
      alert('Şablon dosyası indirilirken bir hata oluştu.');
    }
  };

  // Form states for adding a new lesson record
  const [newDate, setNewDate] = useState<string>(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [newStatus, setNewStatus] = useState<LessonRecord['status']>('present');
  const [newFee, setNewFee] = useState<string>(estimatedHourlyWage.toString());
  const [newNote, setNewNote] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedFee = parseFloat(newFee);
    if (isNaN(parsedFee) || parsedFee < 0) {
      setFormError('Lütfen geçerli bir ders ücreti giriniz.');
      return;
    }
    if (!newDate) {
      setFormError('Lütfen ders tarihini seçiniz.');
      return;
    }

    const isPresent = newStatus === 'present';
    // If status is not present (cancelled, absent, postponed, excused etc.), fee is 0
    const finalFee = isPresent ? parsedFee : 0;

    const newRecord: LessonRecord = {
      id: Date.now().toString(),
      date: newDate,
      status: newStatus,
      fee: finalFee,
      note: newNote.trim() || undefined,
      isPaid: false
    };

    const currentHistory = student.lessonHistory || [];
    const updatedHistory = [...currentHistory, newRecord].sort((a, b) => b.date.localeCompare(a.date));

    // Increase totalHours by 1 and totalEarnings by finalFee ONLY if the status is 'present'
    const updatedTotalHours = isPresent ? (student.totalHours + 1) : student.totalHours;
    const updatedTotalEarnings = student.totalEarnings + finalFee;

    const updatedStudent: Student = {
      ...student,
      lessonHistory: updatedHistory,
      totalHours: updatedTotalHours,
      totalEarnings: updatedTotalEarnings,
      attendanceStatus: newStatus
    };

    onUpdateStudent(updatedStudent);
    
    // Reset note and fee
    setNewNote('');
  };

  const handleDeleteLesson = (recordId: string) => {
    const currentHistory = student.lessonHistory || [];
    const recordToDelete = currentHistory.find(r => r.id === recordId);
    if (!recordToDelete) return;

    if (!confirm('Bu ders seansını silmek istediğinizden emin misiniz?')) return;

    const updatedHistory = currentHistory.filter(r => r.id !== recordId);

    // Subtract totalHours and totalEarnings only if the deleted lesson's status was 'present'
    const wasPresent = recordToDelete.status === 'present';
    const updatedTotalHours = wasPresent ? Math.max(0, student.totalHours - 1) : student.totalHours;
    const updatedTotalEarnings = Math.max(0, student.totalEarnings - recordToDelete.fee);

    const latestRecord = updatedHistory[0];
    const updatedAttendance = latestRecord ? latestRecord.status : '';

    const updatedStudent: Student = {
      ...student,
      lessonHistory: updatedHistory,
      totalHours: updatedTotalHours,
      totalEarnings: updatedTotalEarnings,
      attendanceStatus: updatedAttendance
    };

    onUpdateStudent(updatedStudent);
  };

  // State for editing a lesson record
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState<string>('');
  const [editStatus, setEditStatus] = useState<LessonRecord['status']>('present');
  const [editFee, setEditFee] = useState<string>('');
  const [editNote, setEditNote] = useState<string>('');

  const handleStartEditRecord = (record: LessonRecord) => {
    setEditingRecordId(record.id);
    setEditDate(record.date);
    setEditStatus(record.status);
    setEditFee(record.fee.toString());
    setEditNote(record.note || '');
  };

  const handleSaveEditRecord = (recordId: string) => {
    const parsedFee = parseFloat(editFee);
    if (isNaN(parsedFee) || parsedFee < 0) {
      alert('Lütfen geçerli bir ders ücreti giriniz.');
      return;
    }
    if (!editDate) {
      alert('Lütfen ders tarihini seçiniz.');
      return;
    }

    const currentHistory = student.lessonHistory || [];
    const oldRecord = currentHistory.find(r => r.id === recordId);
    if (!oldRecord) return;

    const isNewPresent = editStatus === 'present';
    const finalNewFee = isNewPresent ? parsedFee : 0;

    const updatedHistory = currentHistory.map(r => {
      if (r.id === recordId) {
        return {
          ...r,
          date: editDate,
          status: editStatus,
          fee: finalNewFee,
          note: editNote.trim() || undefined
        };
      }
      return r;
    }).sort((a, b) => b.date.localeCompare(a.date));

    // Calculate hours count difference
    const wasOldPresent = oldRecord.status === 'present';
    let hourDiff = 0;
    if (!wasOldPresent && isNewPresent) {
      hourDiff = 1;
    } else if (wasOldPresent && !isNewPresent) {
      hourDiff = -1;
    }

    const updatedTotalHours = Math.max(0, student.totalHours + hourDiff);

    // Calculate fee difference and update totalEarnings
    const feeDifference = finalNewFee - oldRecord.fee;
    const updatedTotalEarnings = Math.max(0, student.totalEarnings + feeDifference);

    const latestRecord = updatedHistory[0];
    const updatedAttendance = latestRecord ? latestRecord.status : '';

    const updatedStudent: Student = {
      ...student,
      lessonHistory: updatedHistory,
      totalHours: updatedTotalHours,
      totalEarnings: updatedTotalEarnings,
      attendanceStatus: updatedAttendance
    };

    onUpdateStudent(updatedStudent);
    setEditingRecordId(null);
  };

  const handleToggleLessonPaidStatus = (recordId: string) => {
    const currentHistory = student.lessonHistory || [];
    const updatedHistory = currentHistory.map(record => {
      if (record.id === recordId) {
        return { ...record, isPaid: !record.isPaid };
      }
      return record;
    });

    const updatedStudent: Student = {
      ...student,
      lessonHistory: updatedHistory
    };

    onUpdateStudent(updatedStudent);
  };

  const handleMarkAllLessonsAsPaid = () => {
    const currentHistory = student.lessonHistory || [];
    const updatedHistory = currentHistory.map(record => {
      if (record.status === 'present') {
        return { ...record, isPaid: true };
      }
      return record;
    });

    const updatedStudent: Student = {
      ...student,
      lessonHistory: updatedHistory
    };

    onUpdateStudent(updatedStudent);
  };

  const handleCancelEditRecord = () => {
    setEditingRecordId(null);
  };

  // Curriculum and topic checkoff
  const handleToggleTopic = (topic: string) => {
    const currentProgress = student.curriculumProgress || [];
    const updatedProgress = currentProgress.includes(topic)
      ? currentProgress.filter(t => t !== topic)
      : [...currentProgress, topic];

    onUpdateStudent({
      ...student,
      curriculumProgress: updatedProgress
    });
  };

  // Homework actions
  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHomeworkTitle.trim()) return;

    const newHw: Homework = {
      id: Date.now().toString(),
      title: newHomeworkTitle.trim(),
      description: newHomeworkDesc.trim() || undefined,
      dueDate: newHomeworkDueDate || undefined,
      status: 'pending'
    };

    const updatedHws = [...(student.homeworks || []), newHw];
    onUpdateStudent({
      ...student,
      homeworks: updatedHws
    });

    setNewHomeworkTitle('');
    setNewHomeworkDesc('');
    setNewHomeworkDueDate('');
  };

  const handleToggleHomeworkStatus = (hwId: string, newStatus: 'pending' | 'completed' | 'delayed') => {
    const updatedHws = (student.homeworks || []).map(hw => 
      hw.id === hwId ? { ...hw, status: newStatus } : hw
    );
    onUpdateStudent({
      ...student,
      homeworks: updatedHws
    });
  };

  const handleDeleteHomework = (hwId: string) => {
    if (!confirm('Bu ödevi silmek istediğinizden emin misiniz?')) return;
    const updatedHws = (student.homeworks || []).filter(hw => hw.id !== hwId);
    onUpdateStudent({
      ...student,
      homeworks: updatedHws
    });
  };

  // Export recurring calendar event to ICS file
  const handleExportICS = () => {
    try {
      const title = `[Özel Ders] ${student.name}`;
      const description = `Ders Konusu: ${student.technologies.join(', ')}\\nBağlantı: ${student.lessonLink || 'Girilmemiş'}`;
      const location = student.lessonLink || "Online (Zoom/Meet)";

      // Calculate upcoming date for student's day
      const dayIndexMap: Record<string, number> = {
        'PAZARTESİ': 1, 'SALI': 2, 'ÇARŞAMBA': 3, 'PERŞEMBE': 4, 'CUMA': 5, 'CUMARTESİ': 6, 'PAZAR': 0
      };
      
      const targetDay = dayIndexMap[student.day] !== undefined ? dayIndexMap[student.day] : 1;
      const today = new Date();
      const daysUntilTarget = (targetDay + 7 - today.getDay()) % 7;
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + (daysUntilTarget === 0 ? 7 : daysUntilTarget));

      // Parse lessonTime (HH:MM)
      let hours = 17;
      let minutes = 0;
      if (student.lessonTime) {
        const parts = student.lessonTime.split(':');
        if (parts.length === 2) {
          hours = parseInt(parts[0]) || 17;
          minutes = parseInt(parts[1]) || 0;
        }
      }
      nextDate.setHours(hours, minutes, 0, 0);

      const startDateStr = nextDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const endDate = new Date(nextDate.getTime() + 60 * 60 * 1000); // 1 hour duration
      const endDateStr = endDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

      let rrule = '';
      if (student.isRecurring !== false) {
        // Recurring weekly
        const daysAbbrMap: Record<string, string> = {
          'PAZARTESİ': 'MO', 'SALI': 'TU', 'ÇARŞAMBA': 'WE', 'PERŞEMBE': 'TH', 'CUMA': 'FR', 'CUMARTESİ': 'SA', 'PAZAR': 'SU'
        };
        const byDay = daysAbbrMap[student.day] || 'MO';
        rrule = `\\nRRULE:FREQ=WEEKLY;BYDAY=${byDay}`;
      }

      const icsContent = 
        `BEGIN:VCALENDAR\n` +
        `VERSION:2.0\n` +
        `PRODID:-//Egitmen Panel//Ozel Ders Takip//TR\n` +
        `BEGIN:VEVENT\n` +
        `UID:${student.id}-${Date.now()}@egitmenpanel.com\n` +
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'}\n` +
        `DTSTART:${startDateStr}\n` +
        `DTEND:${endDateStr}${rrule}\n` +
        `SUMMARY:${title}\n` +
        `DESCRIPTION:${description}\n` +
        `LOCATION:${location}\n` +
        `END:VEVENT\n` +
        `END:VCALENDAR`;

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${student.name.replace(/\s+/g, '_')}_ders_takvimi.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('ICS takvimi dışa aktarılırken bir hata oluştu.');
    }
  };

  // WhatsApp template generator
  const generateWhatsAppReportText = () => {
    const todayStr = new Date().toLocaleDateString('tr-TR');
    
    // Get last present lesson topic
    const presentLessons = (student.lessonHistory || []).filter(r => r.status === 'present');
    const lastTopic = presentLessons[0]?.note || student.notes || "Bireysel çalışma ve pekiştirme uygulaması";
    
    // Get active homework status
    const pendingHws = (student.homeworks || []).filter(h => h.status === 'pending');
    const homeworkText = pendingHws.length > 0 
      ? pendingHws.map((h, i) => `${i + 1}. ${h.title} (Son Tarih: ${h.dueDate || 'Belirtilmedi'})`).join('\n') 
      : "Verilen tüm ödevler başarıyla tamamlanmıştır. Tebrik ederim! 🌟";

    return `*ÖZEL DERS VELİ BİLGİLENDİRME RAPORU* 📝\n` +
           `-----------------------------------------\n` +
           `👤 *Öğrenci:* ${student.name}\n` +
           `📅 *Tarih:* ${todayStr}\n` +
           `📚 *İşlenen Müfredat:* ${student.technologies.join(', ')}\n` +
           `🎯 *Bugün Ne Öğrendik?:* ${lastTopic}\n\n` +
           `✍️ *Ödev & Görev Takibi:* \n${homeworkText}\n\n` +
           `${reportNote ? `💬 *Eğitmen Gözlem Notu:* ${reportNote}\n\n` : ''}` +
           `-----------------------------------------\n` +
           `Keyifli ve verimli bir ders tamamladık. Bir sonraki dersimizde görüşmek üzere! 🚀`;
  };

  const handleCopyReport = () => {
    const text = generateWhatsAppReportText();
    navigator.clipboard.writeText(text);
    setReportCopied(true);
    setTimeout(() => setReportCopied(false), 2000);
  };

  const handleSendWhatsAppReport = () => {
    const text = encodeURIComponent(generateWhatsAppReportText());
    const clean = student.phone.replace(/\D/g, '');
    let formatted = clean;
    if (clean.startsWith('0')) {
      formatted = '90' + clean.substring(1);
    } else if (!clean.startsWith('90') && clean.startsWith('5')) {
      formatted = '90' + clean;
    }
    const link = `https://api.whatsapp.com/send?phone=${formatted}&text=${text}`;
    window.open(link, '_blank');
  };

  return (
    <div id="student-detail-modal-overlay" className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh] animate-scale-up">

        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold font-display ${
              student.status === 'active' 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : student.status === 'paused'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : student.status === 'completed'
                ? 'bg-slate-100 text-slate-700 border border-slate-200'
                : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
            }`}>
              {student.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                {student.name}
              </h3>
              <span className="text-xs text-slate-400 font-sans">
                {student.studentNo ? `Öğrenci No: #${student.studentNo}` : (student.status === 'completed' ? 'Eğitimi Tamamlamış Mezun' : 'Kaydı Dondurulmuş / Aday Öğrenci')}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
          
          {/* Status and Action banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Status Details */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Güncel Durum</span>
                <span className="text-xs font-semibold text-slate-700 block mt-1.5 font-sans">
                  {student.status === 'active' && 'Dersleri Aktif Devam Ediyor'}
                  {student.status === 'paused' && 'Eğitime Geçici Ara Verildi'}
                  {student.status === 'prospective' && 'Görüşme Yapıldı, Başlayacak'}
                  {student.status === 'completed' && 'Eğitimi Tamamlandı / Mezun'}
                </span>
              </div>
              <div className="mt-3">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                  student.status === 'active' 
                    ? 'bg-emerald-100 text-emerald-800'
                    : student.status === 'paused'
                    ? 'bg-amber-100 text-amber-800'
                    : student.status === 'completed'
                    ? 'bg-slate-200 text-slate-800'
                    : 'bg-indigo-100 text-indigo-800'
                }`}>
                  {student.status === 'completed' ? 'EĞİTİM BİTTİ' : student.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Time Stats */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Tamamlanan Ders</span>
                <span className="text-2xl font-bold text-slate-800 block mt-1 font-mono">
                  {student.totalHours} Saat
                </span>
              </div>
              <button
                onClick={() => onIncrementHour(student)}
                className="mt-3 w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/50 font-bold text-xs py-1.5 px-3 rounded-lg transition-all inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> 1 Saat Ekle
              </button>
            </div>

            {/* Billing estimation */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Tahmini Saat Ücreti</span>
                <span className="text-xl font-bold text-emerald-600 block mt-1 font-mono">
                  {formatCurrency(estimatedHourlyWage)}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-sans mt-3">
                Ödemelerin saate bölünmüş ortalamasıdır.
              </div>
            </div>

          </div>

          {/* Tab Navigation Menu */}
          <div className="flex border-b border-slate-200 mb-6 gap-2 overflow-x-auto scrollbar-none pb-1">
            <button
              onClick={() => setModalTab('lessons')}
              className={`flex items-center gap-1.5 pb-2 px-3 font-bold text-[11px] tracking-tight uppercase border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                modalTab === 'lessons'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              Ders Kayıtları & Yoklama
            </button>
            <button
              onClick={() => setModalTab('curriculum')}
              className={`flex items-center gap-1.5 pb-2 px-3 font-bold text-[11px] tracking-tight uppercase border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                modalTab === 'curriculum'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Müfredat Kazanım Takibi
            </button>
            <button
              onClick={() => setModalTab('homework')}
              className={`flex items-center gap-1.5 pb-2 px-3 font-bold text-[11px] tracking-tight uppercase border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                modalTab === 'homework'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ödev & Görev Takibi
            </button>
            <button
              onClick={() => setModalTab('communication')}
              className={`flex items-center gap-1.5 pb-2 px-3 font-bold text-[11px] tracking-tight uppercase border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                modalTab === 'communication'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Veli İletişimi & Rapor
            </button>
          </div>

          {/* Lesson Details & Fast Join Link */}
          {modalTab === 'lessons' && (student.status === 'active' || student.status === 'completed' || student.lessonTime || student.lessonLink) && (
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Calendar className="w-4 h-4 text-indigo-600" /> Haftalık Ders Programı & Bağlantı
                </h4>
                {student.attendanceStatus && (
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase ${
                    student.attendanceStatus === 'present' 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : student.attendanceStatus === 'absent'
                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                      : student.attendanceStatus === 'excused'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : student.attendanceStatus === 'postponed'
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : 'bg-slate-100 text-slate-800 border border-slate-200'
                  }`}>
                    Son Yoklama: {
                      student.attendanceStatus === 'present' ? 'Geldi' : 
                      student.attendanceStatus === 'absent' ? 'Gelmedi' : 
                      student.attendanceStatus === 'excused' ? 'İzinli' : 
                      student.attendanceStatus === 'postponed' ? 'Ertelendi' : 'Ders İptal'
                    }
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded-lg border border-indigo-100/50 flex flex-col justify-center">
                  <span className="text-[10px] text-slate-400 block font-medium">Haftalık Ders Saati & Seansı</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                    {student.day !== '-' ? `${student.day} günleri` : 'Belirlenmedi'}
                    {student.lessonTime ? ` saat ${student.lessonTime}'de` : ''}
                  </span>
                  {(student.lessonDate || student.isRecurring !== undefined) && (
                    <span className="text-[10px] text-indigo-600 font-medium block mt-1">
                      {student.lessonDate ? `Başlangıç/Seans Tarihi: ${student.lessonDate}` : ''}
                      {student.isRecurring === false ? ' (Tek Seferlik Ders)' : ' (Her Hafta Tekrarlı)'}
                    </span>
                  )}
                </div>

                <div className="bg-white p-3 rounded-lg border border-indigo-100/50 flex flex-col justify-center">
                  <span className="text-[10px] text-slate-400 block font-medium">Ödeme / Tahsilat Durumu</span>
                  <span className="text-xs font-bold flex items-center gap-1.5 mt-0.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      unpaidCount >= 8
                        ? 'bg-rose-500 animate-pulse'
                        : unpaidCount >= 4
                        ? 'bg-amber-500'
                        : student.paymentStatus === 'paid' 
                        ? 'bg-emerald-500 animate-pulse' 
                        : student.paymentStatus === 'delayed'
                        ? 'bg-rose-500 animate-ping'
                        : 'bg-amber-500'
                    }`} />
                    {
                      unpaidCount >= 8 ? '🚨 ACİL ÖDEME ALINACAK' :
                      unpaidCount >= 4 ? '⚠️ ÖDEME BİLGİSİ VERİLECEK' :
                      student.paymentStatus === 'paid' ? 'Ödendi' :
                      student.paymentStatus === 'delayed' ? 'Ödeme Gecikti!' : 'Ödeme Bekliyor'
                    }
                  </span>
                  {unpaidCount > 0 && (
                    <span className={`text-[9px] font-bold mt-1 px-1.5 py-0.5 rounded-md inline-block w-fit font-sans ${
                      unpaidCount >= 8 
                        ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                        : unpaidCount >= 4 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      {unpaidCount} Ders Ödenmedi
                    </span>
                  )}
                </div>
              </div>

              {student.lessonLink ? (
                <a
                  href={student.lessonLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-4 rounded-lg transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  Canlı Derse Bağlan (Giriş Linki)
                </a>
              ) : (
                <p className="text-[11px] text-slate-400 italic font-sans text-center bg-white/40 p-2 rounded-lg border border-indigo-100/20">
                  * Bu öğrenci için canlı ders bağlantı linki (Zoom / Meet) henüz tanımlanmamıştır. Öğrenciyi düzenle panelinden ekleyebilirsiniz.
                </p>
              )}
            </div>
          )}

          {/* Weekly Attendance & Lesson History Manager */}
          {modalTab === 'lessons' && (
            <div className="bg-slate-100/85 border border-slate-200/80 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/50 pb-3">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <CheckSquare className="w-4 h-4 text-indigo-600" /> Haftalık Ders Kaydı & Yoklama Girişi
              </h4>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsHistoryExcelOpen(!isHistoryExcelOpen)}
                  className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-lg border border-indigo-200 flex items-center gap-1 transition-all cursor-pointer"
                  title="Ders geçmişini Excel dosyasından toplu yükleyin."
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Excel'den Yükle
                </button>
                <button
                  type="button"
                  onClick={handleExportHistoryToExcel}
                  disabled={!student.lessonHistory || student.lessonHistory.length === 0}
                  className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg border border-slate-200 flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Ders geçmişini Excel olarak bilgisayarınıza indirin."
                >
                  <Download className="w-3.5 h-3.5" /> Excel'e Aktar
                </button>
                <span className="text-[10px] text-slate-500 font-sans font-bold bg-slate-200 px-2 py-0.5 rounded-full">
                  Toplam: {student.lessonHistory?.length || 0} Ders
                </span>
                {unpaidCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllLessonsAsPaid}
                    className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-lg border border-emerald-200 flex items-center gap-1 transition-all cursor-pointer"
                    title="Tüm ödenmemiş ders seanslarını ödendi olarak işaretle."
                  >
                    💰 Tümünü Ödendi Yap ({unpaidCount})
                  </button>
                )}
              </div>
            </div>

            {unpaidCount >= 4 && (
              <div className={`p-4 rounded-xl border flex items-start gap-3 shadow-xs ${
                unpaidCount >= 8 
                  ? 'bg-rose-50 border-rose-200 text-rose-800' 
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${unpaidCount >= 8 ? 'text-rose-600' : 'text-amber-600'}`} />
                <div className="flex-1 text-xs">
                  <div className="font-bold uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    {unpaidCount >= 8 ? '🚨 ACİL ÖDENECEK UYARISI (8+ DERS)' : '⚠️ ÖDEME BİLGİSİ VERİLECEK (4+ DERS)'}
                  </div>
                  <p className="mt-1 font-sans leading-relaxed">
                    Öğrenci <strong>{student.name}</strong>, toplamda <strong>{unpaidCount} ders</strong> seansına katıldı fakat bu derslerin ödemesi henüz tahsil edilmedi.
                    {unpaidCount >= 8 ? (
                      <span className="block mt-1 font-bold text-rose-700">
                        * Limit aşıldı (8+ Ders)! Lütfen veli ile iletişime geçerek acil ödeme talebinde bulununuz.
                      </span>
                    ) : (
                      <span className="block mt-1 font-semibold text-amber-700">
                        * Limit aşıldı (4+ Ders)! Ödeme bilgisi verilerek ücret tahsilatı sürecini başlatınız.
                      </span>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={handleMarkAllLessonsAsPaid}
                    className={`mt-2.5 px-3 py-1.5 text-[10px] font-black rounded-lg border flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                      unpaidCount >= 8
                        ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700'
                        : 'bg-amber-600 hover:bg-amber-700 text-white border-amber-700'
                    }`}
                  >
                    💰 Tüm Seansları Ödendi Olarak İşaretle
                  </button>
                </div>
              </div>
            )}

            {/* Collapsible Excel History Import Panel */}
            {isHistoryExcelOpen && (
              <div className="bg-white p-4.5 rounded-xl border border-indigo-100 shadow-xs space-y-4 animate-scale-up">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-indigo-600" /> Excel'den Ders Geçmişi İçe Aktarma
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsHistoryExcelOpen(false);
                      setHistoryFile(null);
                      setHistoryPreview([]);
                    }}
                    className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {!historyFile && (
                  <div className="bg-indigo-50/40 p-3 rounded-lg border border-indigo-100 flex items-center justify-between text-[11px] font-sans text-slate-600">
                    <div>
                      <span className="font-bold text-indigo-900 block mb-0.5">💡 Şablon Sütun Düzeni:</span>
                      <span className="text-slate-500 font-medium">Tarih, Ders Konusu, Yoklama, Ders Ücreti</span>
                    </div>
                    <button
                      type="button"
                      onClick={downloadLessonHistoryTemplate}
                      className="px-2.5 py-1.5 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg font-bold text-[10px] flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
                    >
                      <Download className="w-3 h-3 text-indigo-500" />
                      Örnek Şablon Excel İndir
                    </button>
                  </div>
                )}

                {!historyFile ? (
                  <div
                    onDragEnter={() => setHistoryDragActive(true)}
                    onDragOver={(e) => { e.preventDefault(); setHistoryDragActive(true); }}
                    onDragLeave={() => setHistoryDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setHistoryDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleHistoryFileParse(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => historyFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all ${
                      historyDragActive 
                        ? 'border-indigo-500 bg-indigo-50/25' 
                        : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50'
                    }`}
                  >
                    <input
                      ref={historyFileInputRef}
                      type="file"
                      accept=".xlsx, .xls, .csv"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleHistoryFileParse(e.target.files[0]);
                        }
                      }}
                    />
                    <Upload className="w-7 h-7 text-indigo-500 mx-auto mb-2" />
                    <p className="text-[11px] font-bold text-slate-700">Ders geçmişi Excel veya CSV dosyasını sürükleyin veya seçin</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Sütunlar: Tarih, Konu (Opsiyonel), Yoklama (Opsiyonel), Ücret (Opsiyonel)</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 p-2.5 rounded-lg">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600 font-bold" />
                        <span className="text-[11px] font-bold text-slate-800 truncate max-w-[200px]" title={historyFile.name}>{historyFile.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">({(historyFile.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setHistoryFile(null);
                          setHistoryPreview([]);
                        }}
                        className="text-[10px] text-rose-500 hover:text-rose-700 font-bold cursor-pointer"
                      >
                        Değiştir
                      </button>
                    </div>

                    {/* Preview Table */}
                    <div className="border border-slate-150 rounded-lg overflow-hidden max-h-40 overflow-y-auto custom-scrollbar">
                      <table className="w-full text-left border-collapse text-[10px] font-sans">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider sticky top-0">
                          <tr>
                            <th className="p-2">Tarih</th>
                            <th className="p-2">Ders Konusu</th>
                            <th className="p-2">Yoklama</th>
                            <th className="p-2 text-right">Ders Ücreti</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {historyPreview.map((preview, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/40">
                              <td className="p-2 font-semibold font-mono text-slate-700">{preview.date}</td>
                              <td className="p-2 truncate max-w-[120px]" title={preview.note}>{preview.note || <span className="text-slate-300 italic">Boş (Varsayılan)</span>}</td>
                              <td className="p-2">
                                <span className={`px-1 py-0.5 rounded text-[9px] font-bold ${
                                  preview.status === 'present'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : preview.status === 'absent'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                    : preview.status === 'excused'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                    : preview.status === 'postponed'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                    : 'bg-slate-50 text-slate-700 border border-slate-100'
                                }`}>
                                  {
                                    preview.status === 'present' ? 'Geldi' : 
                                    preview.status === 'absent' ? 'Gelmedi' : 
                                    preview.status === 'excused' ? 'İzinli' : 
                                    preview.status === 'postponed' ? 'Ertelendi' : 'İptal'
                                  }
                                </span>
                              </td>
                              <td className="p-2 text-right font-mono font-bold text-slate-700">
                                {formatCurrency(preview.fee)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setHistoryFile(null);
                          setHistoryPreview([]);
                        }}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-[11px] font-bold text-slate-600 cursor-pointer"
                      >
                        İptal
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyHistoryExcel}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-[11px] font-bold text-white transition-all cursor-pointer shadow-xs flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> {historyPreview.length} Dersi Aktar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Record Addition Form */}
            <form onSubmit={handleAddLesson} className="bg-white p-4 rounded-lg border border-slate-200/60 shadow-xs space-y-3">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Yeni Ders Seansı Ekle</div>
              
              {formError && (
                <div className="text-[11px] text-rose-600 font-bold bg-rose-50 border border-rose-100 p-2 rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Date Input */}
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Ders Tarihi</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans font-semibold bg-slate-50/50"
                    required
                  />
                </div>

                {/* Status Input */}
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Yoklama Durumu</label>
                  <select
                    value={newStatus}
                    onChange={(e) => {
                      const val = e.target.value as any;
                      setNewStatus(val);
                      if (val !== 'present') {
                        setNewFee('0');
                      } else {
                        setNewFee(estimatedHourlyWage.toString());
                      }
                    }}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans font-bold bg-slate-50/50"
                  >
                    <option value="present">🟢 Ders Yapıldı (Geldi)</option>
                    <option value="absent">🔴 Gelmedi (Eksik)</option>
                    <option value="excused">🟡 İzinli (Mazeretli)</option>
                    <option value="postponed">🔵 Ertelendi</option>
                    <option value="cancelled">⚫ Ders İptal</option>
                  </select>
                </div>

                {/* Fee Input */}
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Ders Seans Ücreti (TL)</label>
                  <input
                    type="number"
                    value={newFee}
                    onChange={(e) => setNewFee(e.target.value)}
                    placeholder="Ders Ücreti"
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans font-bold bg-slate-50/50"
                    min="0"
                    required
                  />
                </div>
              </div>

              {/* Note / Topic field & Action Button */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <div className="flex-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Ders Konusu / Özel Not (Opsiyonel)</label>
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="örn: Algoritmalara giriş, ödev kontrolü..."
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans"
                  />
                  {/* Quick Suggestions */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {['Tinkercad', 'Small Basic', 'Scratch', 'Python', 'Algoritma', 'Web Tasarım'].map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => handleQuickNote(topic)}
                        className="px-2 py-0.5 bg-slate-50 hover:bg-slate-150 border border-slate-200 text-[10px] rounded text-slate-600 font-semibold transition-colors cursor-pointer"
                      >
                        + {topic}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-lg transition-all shadow-sm cursor-pointer h-[38px] min-w-[120px]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Ders Kaydı Gir
                  </button>
                </div>
              </div>
            </form>

            {/* Attendance History list */}
            <div className="space-y-3">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Ay Ay - Gün Gün Ders Geçmişi & Yoklama Listesi</div>
              
              {groupedHistory.length === 0 ? (
                <div className="text-center p-6 bg-white/50 rounded-lg border border-slate-200/40 text-slate-400 text-xs italic font-sans">
                  Henüz haftalık ders kaydı bulunmamaktadır. Yukarıdaki panelden ders yaptıkça ekleyebilirsiniz.
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
                  {groupedHistory.map((group) => {
                    const isCollapsed = expandedMonths[group.monthYear] === false;
                    
                    return (
                      <div key={group.monthYear} className="bg-white rounded-xl border border-slate-200/60 overflow-hidden shadow-xs">
                        {/* Month Accordion Header */}
                        <div
                          onClick={() => toggleMonth(group.monthYear)}
                          className="bg-slate-50/80 px-4 py-2.5 flex items-center justify-between border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors select-none"
                        >
                          <div className="flex items-center gap-2">
                            {isCollapsed ? (
                              <ChevronDown className="w-4 h-4 text-slate-400" />
                            ) : (
                              <ChevronUp className="w-4 h-4 text-slate-500" />
                            )}
                            <span className="font-bold text-slate-800 text-xs">{group.monthYear}</span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] bg-slate-200/60 text-slate-600 font-sans font-bold px-2 py-0.5 rounded-full">
                              {group.totalHoursCount} Seans
                            </span>
                            <span className="text-xs font-mono font-bold text-emerald-600">
                              +{formatCurrency(group.totalEarnings)}
                            </span>
                          </div>
                        </div>

                        {/* Month Lessons List */}
                        {!isCollapsed && (
                          <div className="p-3 bg-white divide-y divide-slate-100 space-y-2">
                            {group.records.map((record) => {
                              const isEditing = editingRecordId === record.id;
                              const recDate = new Date(record.date);
                              
                              // Format day name as well! E.g. "29 Haziran Pazartesi"
                              const formattedDate = isNaN(recDate.getTime()) 
                                ? record.date 
                                : recDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

                              return (
                                <div
                                  key={record.id}
                                  className="pt-2 pb-1.5 text-xs first:pt-0 last:pb-0"
                                >
                                  {isEditing ? (
                                    <div className="space-y-2 bg-slate-50/50 p-2.5 rounded-lg border border-slate-150">
                                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ders Kaydını Güncelle</div>
                                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        <div>
                                          <label className="text-[9px] font-bold text-slate-400 block mb-0.5">Tarih</label>
                                          <input
                                            type="date"
                                            value={editDate}
                                            onChange={(e) => setEditDate(e.target.value)}
                                            className="w-full text-xs p-1.5 border border-slate-200 bg-white rounded font-sans font-semibold focus:outline-hidden focus:border-indigo-500"
                                          />
                                        </div>
                                        <div>
                                          <label className="text-[9px] font-bold text-slate-400 block mb-0.5">Yoklama Durumu</label>
                                          <select
                                            value={editStatus}
                                            onChange={(e) => {
                                              const val = e.target.value as any;
                                              setEditStatus(val);
                                              if (val !== 'present') {
                                                setEditFee('0');
                                              } else {
                                                setEditFee(estimatedHourlyWage.toString());
                                              }
                                            }}
                                            className="w-full text-xs p-1.5 border border-slate-200 bg-white rounded font-sans font-bold focus:outline-hidden focus:border-indigo-500"
                                          >
                                            <option value="present">🟢 Ders Yapıldı (Geldi)</option>
                                            <option value="absent">🔴 Gelmedi (Eksik)</option>
                                            <option value="excused">🟡 İzinli (Mazeretli)</option>
                                            <option value="postponed">🔵 Ertelendi</option>
                                            <option value="cancelled">⚫ Ders İptal</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="text-[9px] font-bold text-slate-400 block mb-0.5">Ücret (TL)</label>
                                          <input
                                            type="number"
                                            value={editFee}
                                            onChange={(e) => setEditFee(e.target.value)}
                                            className="w-full text-xs p-1.5 border border-slate-200 bg-white rounded font-sans font-bold focus:outline-hidden focus:border-indigo-500"
                                            min="0"
                                          />
                                        </div>
                                      </div>
                                      <div>
                                        <label className="text-[9px] font-bold text-slate-400 block mb-0.5">Ders Konusu / Özel Not (Opsiyonel)</label>
                                        <input
                                          type="text"
                                          value={editNote}
                                          onChange={(e) => setEditNote(e.target.value)}
                                          placeholder="Ders konusu..."
                                          className="w-full text-xs p-1.5 border border-slate-200 rounded bg-white font-sans focus:outline-hidden focus:border-indigo-500"
                                        />
                                      </div>
                                      <div className="flex justify-end gap-2 pt-1">
                                        <button
                                          type="button"
                                          onClick={handleCancelEditRecord}
                                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md text-[11px] font-semibold transition-colors cursor-pointer"
                                        >
                                          Vazgeç
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleSaveEditRecord(record.id)}
                                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition-colors cursor-pointer"
                                        >
                                          Değişiklikleri Kaydet
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-between gap-3 group">
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center flex-wrap gap-1.5">
                                          <span className="font-bold text-slate-700 shrink-0 font-sans">
                                            {formattedDate}
                                          </span>
                                          <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-sm shrink-0 ${
                                            record.status === 'present'
                                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                              : record.status === 'absent'
                                              ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                              : record.status === 'excused'
                                              ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                              : record.status === 'postponed'
                                              ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                              : 'bg-slate-50 text-slate-700 border border-slate-100'
                                          }`}>
                                            {
                                              record.status === 'present' ? 'Geldi' : 
                                              record.status === 'absent' ? 'Gelmedi' : 
                                              record.status === 'excused' ? 'İzinli' : 
                                              record.status === 'postponed' ? 'Ertelendi' : 'İptal'
                                            }
                                          </span>
                                          {record.status === 'present' && (
                                            <button
                                              type="button"
                                              onClick={() => handleToggleLessonPaidStatus(record.id)}
                                              title={record.isPaid ? "Ödenmedi olarak işaretle" : "Ödendi olarak işaretle"}
                                              className={`px-1.5 py-0.5 text-[9px] font-bold rounded-sm cursor-pointer transition-all border select-none ${
                                                record.isPaid
                                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200/80'
                                                  : 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200 animate-pulse'
                                              }`}
                                            >
                                              {record.isPaid ? '✓ Ödendi' : '💵 Ödenmedi'}
                                            </button>
                                          )}
                                        </div>
                                        {record.note && (
                                          <p className="text-[10.5px] text-slate-500 mt-1 block leading-relaxed" title={record.note}>
                                            📘 {record.note}
                                          </p>
                                        )}
                                      </div>

                                      {/* Fee Detail & Actions */}
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="font-bold font-mono text-emerald-600 bg-emerald-50 border border-emerald-100/60 px-2 py-0.5 rounded text-[11px] mr-1">
                                          +{formatCurrency(record.fee)}
                                        </span>
                                        <button
                                          onClick={() => handleStartEditRecord(record)}
                                          title="Bu Dersi Düzenle"
                                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer"
                                        >
                                          <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteLesson(record.id)}
                                          title="Bu Ders Seansını Sil"
                                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

          {/* Financial Breakdown Card */}
          {modalTab === 'lessons' && (
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-5">
              <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-3 flex items-center gap-1.5 font-sans">
                <Award className="w-4 h-4 text-emerald-600" /> Finansal Hesap Planı
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm font-sans">
                <div className="bg-white p-3 rounded-lg border border-emerald-100">
                  <span className="text-[10px] text-slate-400 block font-medium">Aylık Sabit Gelir</span>
                  <span className="text-base font-bold text-slate-800 font-mono">
                    {student.monthlyEarnings > 0 ? formatCurrency(student.monthlyEarnings) : 'Dondurulmuş'}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-emerald-100">
                  <span className="text-[10px] text-slate-400 block font-medium">Birikmiş Toplam Gelir (Tahsilat)</span>
                  <span className="text-base font-bold text-emerald-600 font-mono">
                    {formatCurrency(student.totalEarnings)}
                  </span>
                </div>
              </div>

              {student.paymentInfo && (
                <div className="mt-3 bg-white border border-amber-200 rounded-lg p-3 text-xs text-amber-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="font-bold">Ödeme Talimatı / Notu:</strong>
                    <p className="mt-0.5 uppercase tracking-wide font-semibold text-[10px] text-amber-700">{student.paymentInfo}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Parent & Contact Profile (Lessons or Communication Tab) */}
          {(modalTab === 'lessons' || modalTab === 'communication') && (
            (student.parentName || student.phone) ? (
              <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-white">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Phone className="w-4 h-4 text-indigo-500" /> Veli ve İletişim Bilgileri
                </h4>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-lg bg-slate-50 border border-slate-200/40 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-sans">Veli Adı Soyadı</span>
                    <span className="text-sm font-bold text-slate-800 font-display">
                      {student.parentName || 'Girilmemiş'}
                    </span>
                    {student.phone && (
                      <span className="text-xs text-slate-500 block font-mono mt-0.5">
                        Tel: {student.phone}
                      </span>
                    )}
                  </div>
                  {student.phone && (
                    <div className="flex gap-2 w-full sm:w-auto">
                      {/* Call Link */}
                      <a
                        href={`tel:${student.phone}`}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs px-3 py-2 rounded-lg transition-all cursor-pointer"
                      >
                        <Phone className="w-3.5 h-3.5" /> Ara
                      </a>
                      {/* WhatsApp Quick Chat */}
                      <a
                        href={getWhatsAppLink(student.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs px-3 py-2 rounded-lg transition-all shadow-sm shadow-emerald-500/10 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Mesajı
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-lg border border-slate-200 font-sans">
                * Bu öğrenciye ait veli iletişim bilgisi (Tuba Hanım, Fadime Hanım vb.) eklenmemiştir. Öğrenciyi düzenle panelinden ekleyebilirsiniz.
              </div>
            )
          )}

          {/* Lessons Tab Special: Private Teacher Log */}
          {modalTab === 'lessons' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <Calendar className="w-4 h-4 text-indigo-500" /> Eğitmen Özel Gözlem Notları
              </h4>
              <div className="p-4 rounded-lg bg-indigo-50/20 border border-indigo-200/40 text-slate-700 text-xs leading-relaxed font-sans min-h-[80px]">
                {student.notes ? (
                  <p className="whitespace-pre-line">{student.notes}</p>
                ) : (
                  <span className="text-slate-400 italic">Öğrencinin gelişimi, ödev takipleri ve pedagojik ilerlemesi hakkında özel eğitmen notu bulunmamaktadır. Eklemek için kaydı düzenleyebilirsiniz.</span>
                )}
              </div>
            </div>
          )}

          {/* Curriculum checklist progress */}
          {modalTab === 'curriculum' && (
            <div className="space-y-4">
              {/* Active Education and Current Place Tracking Panel */}
              <div className="bg-gradient-to-r from-indigo-50 to-slate-50 border border-indigo-100 rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex justify-between items-center border-b border-indigo-100/60 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-indigo-900 font-display">Devam Edilen Eğitim ve Nerede Kaldı?</h4>
                      <p className="text-[10px] text-indigo-600/80 mt-0.5">Öğrencinin güncel müfredat odağını ve son kalınan ders konusunu serbestçe yazın.</p>
                    </div>
                  </div>

                  {!isEditingCustomProgress && (
                    <button
                      onClick={() => {
                        setCustomEducation(student.currentEducation || '');
                        setCustomTopicPosition(student.currentTopicPosition || '');
                        setIsEditingCustomProgress(true);
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300 text-slate-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-indigo-500" />
                      Bilgileri Güncelle
                    </button>
                  )}
                </div>

                {isEditingCustomProgress ? (
                  <div className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Devam Edilen Eğitim */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-600 block">DEVAM EDİLEN EĞİTİM / SEANS PROGRAMI</label>
                        <input
                          type="text"
                          value={customEducation}
                          onChange={(e) => setCustomEducation(e.target.value)}
                          placeholder="Örn: Python Giriş ve Veri Analitiği, Scratch Oyun Geliştirme vb."
                          className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-700 font-medium font-sans"
                        />
                      </div>

                      {/* Kalınan Yer */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-600 block">EN SON NEREDE KALINDI? / DURUM</label>
                        <input
                          type="text"
                          value={customTopicPosition}
                          onChange={(e) => setCustomTopicPosition(e.target.value)}
                          placeholder="Örn: Döngüler konusu bitti, Listeler ve Array yapısına geçilecek."
                          className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-700 font-sans"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 font-sans">
                      <button
                        onClick={() => setIsEditingCustomProgress(false)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition-all cursor-pointer font-sans"
                      >
                        Vazgeç
                      </button>
                      <button
                        onClick={handleSaveCustomProgress}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer font-sans"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Kaydet
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white/80 p-3 rounded-xl border border-slate-200/60 flex flex-col justify-center min-h-[70px]">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Devam Edilen Eğitim</span>
                      <span className="text-xs font-bold text-slate-700 mt-1">
                        {student.currentEducation ? student.currentEducation : (
                          <span className="text-slate-400 italic font-normal">Belirtilmemiş (Eklemek için güncelleyin)</span>
                        )}
                      </span>
                    </div>

                    <div className="bg-white/80 p-3 rounded-xl border border-slate-200/60 flex flex-col justify-center min-h-[70px]">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">En Son Nerede Kalındı / Kaldığı Yer</span>
                      <span className="text-xs font-bold text-slate-700 mt-1">
                        {student.currentTopicPosition ? student.currentTopicPosition : (
                          <span className="text-slate-400 italic font-normal">Belirtilmemiş (Eklemek için güncelleyin)</span>
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Müfredat Konuları & Kazanım Takibi</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Öğrencinin aldığı eğitim teknolojilerindeki müfredat başlıklarını kontrol edin.</p>
                  </div>
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100">
                    Kazanılan: {student.curriculumProgress?.length || 0} Konu
                  </span>
                </div>

                <div className="space-y-6">
                  {student.technologies.map((tech) => {
                    const topics = TECH_TOPIC_MAP[tech] || [];
                    const completedInTech = topics.filter(t => student.curriculumProgress?.includes(t));
                    const progressPercent = topics.length > 0 ? Math.round((completedInTech.length / topics.length) * 100) : 0;

                    return (
                      <div key={tech} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-indigo-500" /> {tech} Müfredatı
                          </span>
                          <span className="text-[10px] font-bold text-indigo-600 font-mono">%{progressPercent} Tamamlandı</span>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-indigo-600 h-full rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                        </div>

                        {topics.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                            {topics.map((topic) => {
                              const isCompleted = student.curriculumProgress?.includes(topic);
                              return (
                                <button
                                  key={topic}
                                  onClick={() => handleToggleTopic(topic)}
                                  className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition-all text-xs font-sans cursor-pointer ${
                                    isCompleted 
                                      ? 'bg-emerald-50/50 border-emerald-200 text-emerald-800 hover:bg-emerald-50' 
                                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600'
                                  }`}
                                >
                                  <span className={isCompleted ? 'line-through text-emerald-600 font-medium' : ''}>{topic}</span>
                                  <span className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                    isCompleted ? 'bg-emerald-500 border-emerald-600 text-white' : 'border-slate-300'
                                  }`}>
                                    {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-400 italic font-sans">Bu teknoloji için hazır müfredat şablonu bulunmamaktadır. Serbest konu takibi yapabilirsiniz.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Homework & Tasks Tab */}
          {modalTab === 'homework' && (
            <div className="space-y-4">
              {/* Add Homework Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans border-b border-slate-100 pb-2.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Yeni Ödev / Görev Tanımla
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Ödev Başlığı</label>
                    <input
                      type="text"
                      value={newHomeworkTitle}
                      onChange={(e) => setNewHomeworkTitle(e.target.value)}
                      placeholder="Örn: React Router v6 Ödevi"
                      className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Teslim Tarihi</label>
                    <input
                      type="date"
                      value={newHomeworkDueDate}
                      onChange={(e) => setNewHomeworkDueDate(e.target.value)}
                      className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-indigo-500 font-sans"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Ödev Detayı ve Kaynak Linkler</label>
                  <textarea
                    rows={2}
                    value={newHomeworkDesc}
                    onChange={(e) => setNewHomeworkDesc(e.target.value)}
                    placeholder="Örn: Kodları GitHub'a yükleyip bana link atın..."
                    className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-indigo-500 font-sans"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddHomework}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Ödevi Kaydet
                  </button>
                </div>
              </div>

              {/* Homework List Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <Sparkles className="w-4 h-4 text-indigo-500" /> Ödev Listesi & Takip Durumu
                  </h4>
                  <span className="text-[10px] text-slate-500 font-sans font-bold bg-slate-200 px-2 py-0.5 rounded-full">
                    Toplam: {student.homeworks?.length || 0} Ödev
                  </span>
                </div>

                {student.homeworks && student.homeworks.length > 0 ? (
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                    {student.homeworks.map((hw) => {
                      const isCompleted = hw.status === 'completed';
                      const isOverdue = !isCompleted && hw.dueDate && new Date(hw.dueDate) < new Date(new Date().setHours(0,0,0,0));
                      return (
                        <div key={hw.id} className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2 shadow-xs transition-all hover:border-slate-300">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h5 className={`text-xs font-bold font-sans ${isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {hw.title}
                              </h5>
                              {hw.dueDate && (
                                <span className={`text-[9px] font-mono font-bold mt-0.5 block ${
                                  isCompleted 
                                    ? 'text-emerald-500' 
                                    : isOverdue 
                                    ? 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded' 
                                    : 'text-amber-600'
                                }`}>
                                  Teslim Tarihi: {hw.dueDate} {isOverdue && '(Gecikti!)'}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleToggleHomeworkStatus(hw.id, isCompleted ? 'pending' : 'completed')}
                                className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer transition-all ${
                                  isCompleted 
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200' 
                                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                {isCompleted ? 'Tamamlandı' : 'Bekliyor'}
                              </button>
                              <button
                                onClick={() => handleDeleteHomework(hw.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          {hw.description && (
                            <p className={`text-[10px] font-sans leading-relaxed p-2 rounded bg-slate-50 border border-slate-100 ${
                              isCompleted ? 'text-slate-400 italic' : 'text-slate-600'
                            }`}>
                              {hw.description}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-400 text-xs italic font-sans bg-white border border-dashed border-slate-200 rounded-lg">
                    * Bu öğrenciye atanmış aktif veya tamamlanmış bir ödev bulunmamaktadır.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Veli İletişimi & Rapor Tab */}
          {modalTab === 'communication' && (
            <div className="space-y-4">
              {/* WhatsApp Quick Report Generator */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
                <div className="border-b border-slate-100 pb-2.5">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <MessageSquare className="w-4.5 h-4.5 text-emerald-500" /> Veli Gelişim Raporu Oluşturucu (WhatsApp)
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Öğrencinin güncel ders, yoklama, müfredat ve ödev verilerini şık bir rapora dökün.</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Bugünkü Ders Gözlemi (Rapora Eklenecek Özel Not)</label>
                  <textarea
                    rows={3}
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder="Örn: Bugün diziler ve döngüler konusunu tamamladık. Algoritma kurma becerisi çok iyiydi. Ödevlerini zamanında teslim etti."
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-indigo-500 font-sans"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
                  <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Oluşturulacak Rapor Taslağı:</h5>
                  <div className="bg-white border border-slate-100 p-3 rounded text-[10px] font-sans text-slate-600 whitespace-pre-line leading-relaxed shadow-inner max-h-[160px] overflow-y-auto">
                    {generateWhatsAppReportText()}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyReport}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Clipboard className="w-4 h-4 text-slate-500" />
                    {reportCopied ? 'Kopyalandı!' : 'Rapor Metnini Kopyala'}
                  </button>
                  {student.phone && (
                    <button
                      type="button"
                      onClick={handleSendWhatsAppReport}
                      className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/15 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Doğrudan Veliye WhatsApp'tan At
                    </button>
                  )}
                </div>
              </div>

              {/* Calendar Sync (ICS) Card */}
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-indigo-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <CalendarPlus className="w-4 h-4 text-indigo-600" /> Takvim Ders Hatırlatıcısı İndir
                  </h4>
                  <p className="text-[10px] text-slate-500 font-sans font-medium leading-relaxed max-w-md">
                    Haftalık ders seansını Google Calendar, Outlook veya Apple Calendar'ınıza tek tıklamayla entegre etmek için ICS dosyasını indirin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportICS}
                  className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <CalendarPlus className="w-4 h-4" /> Takvime Ekle (ICS İndir)
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-slate-200 bg-slate-50/50 flex justify-end gap-3.5">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold rounded-lg text-slate-600 transition-colors cursor-pointer"
          >
            Kapat
          </button>
          <button
            onClick={() => {
              onEdit(student);
              onClose();
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-all shadow-sm shadow-indigo-600/10 cursor-pointer"
          >
            Öğrenciyi Düzenle
          </button>
        </div>

      </div>
    </div>
  );
}
