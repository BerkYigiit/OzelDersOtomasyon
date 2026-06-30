/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Calendar,
  BookOpen,
  DollarSign,
  Briefcase,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Settings,
  Download,
  Upload,
  RotateCcw,
  Plus,
  ArrowUpRight,
  Clock,
  Phone,
  LayoutDashboard,
  FileSpreadsheet,
  Coins
} from 'lucide-react';

import { Student, GeneralStats, ActiveTab, Technology, StudentStatus, LessonRecord } from './types';
import { INITIAL_STUDENTS, DAYS_OF_WEEK, DEFAULT_TECHNOLOGIES } from './constants';
import StatsGrid from './components/StatsGrid';
import ChartsView from './components/ChartsView';
import WeeklySchedule from './components/WeeklySchedule';
import TechStats from './components/TechStats';
import StudentTable from './components/StudentTable';
import StudentDetailModal from './components/StudentDetailModal';
import StudentFormModal from './components/StudentFormModal';
import ExcelImportModal from './components/ExcelImportModal';
import PaymentManagement from './components/PaymentManagement';
import { generateInitialLessonHistory, TECH_TOPIC_MAP } from './utils/seedGenerator';

const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('LocalStorage access is blocked or unavailable:', e);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('LocalStorage write is blocked or unavailable:', e);
    }
  }
};

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  
  // Modals state
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isExcelImportOpen, setIsExcelImportOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Tech selection from categories
  const [selectedTechFilter, setSelectedTechFilter] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const versionKey = 'ozel_ders_students_version_v4';
    const hasLatestVersion = safeLocalStorage.getItem(versionKey) === 'true';

    let loadedStudents: Student[] = [];
    const saved = safeLocalStorage.getItem('ozel_ders_students');
    
    if (saved && hasLatestVersion) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loadedStudents = parsed;
        } else {
          loadedStudents = INITIAL_STUDENTS;
        }
      } catch (e) {
        loadedStudents = INITIAL_STUDENTS;
      }
    } else {
      loadedStudents = INITIAL_STUDENTS;
      safeLocalStorage.setItem(versionKey, 'true');
    }

    // Ensure loadedStudents is always an array
    if (!Array.isArray(loadedStudents)) {
      loadedStudents = INITIAL_STUDENTS;
    }

    // Filter out any corrupted or non-object values from loadedStudents to prevent runtime crashes
    const validLoadedStudents = loadedStudents.filter(student => student && typeof student === 'object' && student.id && student.name);

    // Ensure all loaded students have lessonHistory populated
    const studentsWithHistory = validLoadedStudents.map(student => {
      if (!student.lessonHistory || student.lessonHistory.length === 0 || !hasLatestVersion) {
        return generateInitialLessonHistory(student);
      }
      return student;
    });

    setStudents(studentsWithHistory);
    safeLocalStorage.setItem('ozel_ders_students', JSON.stringify(studentsWithHistory));

    const savedTechs = safeLocalStorage.getItem('ozel_ders_technologies');
    if (savedTechs) {
      try {
        const parsedTechs = JSON.parse(savedTechs);
        if (Array.isArray(parsedTechs)) {
          setTechnologies(parsedTechs.filter(tech => tech && typeof tech === 'object' && tech.name));
        } else {
          setTechnologies(DEFAULT_TECHNOLOGIES);
        }
      } catch (e) {
        setTechnologies(DEFAULT_TECHNOLOGIES);
      }
    } else {
      setTechnologies(DEFAULT_TECHNOLOGIES);
    }
  }, []);

  // Save to localStorage whenever state changes
  const saveStudents = (newStudents: Student[]) => {
    setStudents(newStudents);
    safeLocalStorage.setItem('ozel_ders_students', JSON.stringify(newStudents));
  };

  const saveTechnologies = (newTechs: Technology[]) => {
    setTechnologies(newTechs);
    safeLocalStorage.setItem('ozel_ders_technologies', JSON.stringify(newTechs));
  };

  // Helper to dynamically calculate current general statistics
  const calculateStats = (): GeneralStats => {
    const active = students.filter((s) => s.status === 'active');
    const paused = students.filter((s) => s.status === 'paused');
    const prospective = students.filter((s) => s.status === 'prospective');
    const completed = students.filter((s) => s.status === 'completed');

    const monthlyEarnings = active.reduce((acc, s) => acc + s.monthlyEarnings, 0);
    const totalEarnings = students.reduce((acc, s) => acc + s.totalEarnings, 0);
    const totalHours = students.reduce((acc, s) => acc + s.totalHours, 0);
    const averageHourlyRate = totalHours > 0 ? Math.round(totalEarnings / totalHours) : 0;

    return {
      monthlyEarnings,
      totalEarnings,
      totalHours,
      averageHourlyRate,
      totalStudents: students.length,
      activeStudents: active.length,
      pausedStudents: paused.length,
      prospectiveStudents: prospective.length,
      completedStudents: completed.length
    };
  };

  const stats = calculateStats();

  // Dynamic Day of the Week greeting
  const getTurkishDayName = (): string => {
    const days = ['PAZAR', 'PAZARTESİ', 'SALI', 'ÇARŞAMBA', 'PERŞEMBE', 'CUMA', 'CUMARTESİ'];
    const dayIndex = new Date().getDay();
    return days[dayIndex];
  };

  const todayName = getTurkishDayName();
  const todaysLessons = students.filter(
    (s) => s.status === 'active' && s.day.toUpperCase() === todayName.toUpperCase()
  );

  // Increment Student's lesson hour
  const handleIncrementHour = (student: Student) => {
    // calculate estimated hourly price for this student
    let hourlyRate = 800; // fallback standard
    if (student.totalHours > 0 && student.totalEarnings > 0) {
      hourlyRate = Math.round(student.totalEarnings / student.totalHours);
    } else if (student.monthlyEarnings > 0) {
      hourlyRate = Math.round(student.monthlyEarnings / 8); // estimate 8 hours a month
    }

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    // Compile potential topics based on student's technologies
    let combinedTopics: string[] = [];
    student.technologies.forEach(tech => {
      const techTopics = TECH_TOPIC_MAP[tech.toUpperCase()] || [];
      combinedTopics = [...combinedTopics, ...techTopics];
    });
    const randomTopic = combinedTopics[Math.floor(Math.random() * combinedTopics.length)] || "Bireysel ders çalışması ve konu pekiştirme uygulaması";

    const newRecord: LessonRecord = {
      id: Date.now().toString(),
      date: dateStr,
      status: 'present',
      fee: hourlyRate,
      note: randomTopic
    };

    const updatedHistory = [newRecord, ...(student.lessonHistory || [])].sort((a, b) => b.date.localeCompare(a.date));

    const updated = students.map((s) => {
      if (s.id === student.id) {
        return {
          ...s,
          totalHours: s.totalHours + 1,
          totalEarnings: s.totalEarnings + hourlyRate,
          lessonHistory: updatedHistory,
          attendanceStatus: 'present' as const
        };
      }
      return s;
    });
    saveStudents(updated);

    // If modal is open, sync detail modal
    if (selectedStudent?.id === student.id) {
      setSelectedStudent({
        ...selectedStudent,
        totalHours: selectedStudent.totalHours + 1,
        totalEarnings: selectedStudent.totalEarnings + hourlyRate,
        lessonHistory: updatedHistory,
        attendanceStatus: 'present'
      });
    }
  };

  // Delete Student
  const handleDeleteStudent = (id: string) => {
    const updated = students.filter((s) => s.id !== id);
    saveStudents(updated);
    if (selectedStudent?.id === id) {
      setSelectedStudent(null);
    }
  };

  // Update Student Status directly
  const handleUpdateStudentStatus = (student: Student, newStatus: StudentStatus) => {
    const updated = students.map((s) => {
      if (s.id === student.id) {
        return { ...s, status: newStatus };
      }
      return s;
    });
    saveStudents(updated);
    if (selectedStudent?.id === student.id) {
      setSelectedStudent({ ...selectedStudent, status: newStatus });
    }
  };

  // Update a student entirely (for lesson history etc.)
  const handleUpdateStudent = (updatedStudent: Student) => {
    const updated = students.map((s) => (s.id === updatedStudent.id ? updatedStudent : s));
    saveStudents(updated);
    if (selectedStudent?.id === updatedStudent.id) {
      setSelectedStudent(updatedStudent);
    }
  };

  // Add or Edit Student
  const handleSaveStudent = (studentToSave: Student) => {
    const exists = students.some((s) => s.id === studentToSave.id);
    let updated: Student[];
    
    if (exists) {
      // Edit
      updated = students.map((s) => (s.id === studentToSave.id ? studentToSave : s));
    } else {
      // Create new - auto-increment studentNo if active
      let finalStudentNo = studentToSave.studentNo;
      if (studentToSave.status === 'active' && (!studentToSave.studentNo || studentToSave.studentNo === 'New')) {
        const activeNos = students
          .map((s) => parseInt(s.studentNo))
          .filter((no) => !isNaN(no));
        const maxNo = activeNos.length > 0 ? Math.max(...activeNos) : 0;
        finalStudentNo = (maxNo + 1).toString();
      }
      updated = [...students, { ...studentToSave, studentNo: finalStudentNo }];
    }
    
    saveStudents(updated);
  };

  // Trigger editing
  const handleTriggerEdit = (student: Student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };

  // Reset to seed defaults
  const handleResetToDefaults = () => {
    if (confirm('Tüm verilerinizi sıfırlayıp ilk Excel tablosundaki orijinal verilere geri dönmek istediğinizden emin misiniz?')) {
      const resetStudents = INITIAL_STUDENTS.map(student => generateInitialLessonHistory(student));
      saveStudents(resetStudents);
    }
  };

  // Backup data - export JSON
  const handleExportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(students, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "ozel_ders_takip_yedek.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Restore backup - import JSON
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed) && parsed.length > 0 && 'name' in parsed[0]) {
            saveStudents(parsed);
            alert('Veri yedeklemesi başarıyla yüklendi!');
          } else {
            alert('Geçersiz yedek dosyası formatı!');
          }
        } catch (err) {
          alert('Dosya okunamadı. Lütfen geçerli bir JSON yedek dosyası seçin.');
        }
      };
    }
  };

  // Quick Action: Technology filter routing from categories page
  const handleSelectTechnologyFromTab = (tech: string) => {
    setSelectedTechFilter(tech);
    setActiveTab('students');
  };

  // Students requiring payment notifications ("Ödeme bilgisi verilecek", etc.)
  const pendingPaymentStudents = students.filter(
    (s) => s.status === 'active' && s.paymentInfo && s.paymentInfo !== '0'
  );

  return (
    <div id="application-root-shell" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Top Banner & Title bar */}
      <header className="h-auto md:h-16 bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto h-full flex flex-col md:flex-row items-center justify-between py-3 md:py-0 gap-4 md:gap-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl font-display">E</div>
            <div>
              <h1 className="text-base sm:text-lg font-bold leading-none text-slate-800 font-display flex items-center gap-2">
                Eğitmen Panel
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Özel Ders Takip
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Özel Ders Takip & Yönetim Sistemi</p>
            </div>
          </div>

          {/* Settings & Admin Controls styled cleanly */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsExcelImportOpen(true)}
              title="Excel'den Google Meet Bağlantılarını İçe Aktar"
              className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer text-indigo-700 border border-indigo-250 flex items-center gap-1.5 text-xs font-bold"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-500" />
              Meet İçe Aktar
            </button>
            <button
              onClick={handleExportBackup}
              title="Veri Yedekle (JSON)"
              className="px-3 py-2 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-slate-600 hover:text-slate-800 border border-slate-200 flex items-center gap-1.5 text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              Yedekle
            </button>
            <label
              title="Yedekten Yükle"
              className="px-3 py-2 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-slate-600 hover:text-slate-800 border border-slate-200 flex items-center gap-1.5 text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              Yükle
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
            <button
              onClick={handleResetToDefaults}
              title="Sıfırla"
              className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-colors cursor-pointer text-slate-400 border border-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dynamic Today Notice Alert Banner */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Bugünün Programı ({todayName})</span>
              <h2 className="text-sm font-bold text-slate-800 font-display mt-0.5">
                {todaysLessons.length > 0 ? (
                  <span>Bugün toplam <strong className="text-indigo-600 font-bold">{todaysLessons.length} seans</strong> aktif dersiniz bulunuyor.</span>
                ) : (
                  <span>Bugün için planlanmış aktif özel dersiniz bulunmuyor. Programı dinlenmek için kullanabilirsiniz!</span>
                )}
              </h2>
            </div>
          </div>
          {todaysLessons.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {todaysLessons.map((student) => (
                <button
                  key={student.id}
                  onClick={() => setSelectedStudent(student)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  {student.name.split(' - ')[0]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Core KPI cards */}
        <StatsGrid stats={stats} />

        {/* Navigation Tabs Bar */}
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto scrollbar-none gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 pb-3 px-4 font-bold text-xs tracking-tight uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Genel Bakış
          </button>
          <button
            onClick={() => {
              setSelectedTechFilter(null);
              setActiveTab('students');
            }}
            className={`flex items-center gap-2 pb-3 px-4 font-bold text-xs tracking-tight uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'students' && !selectedTechFilter
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            Öğrencilerim ({students.length})
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-2 pb-3 px-4 font-bold text-xs tracking-tight uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'schedule'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Ders Takvimi
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2 pb-3 px-4 font-bold text-xs tracking-tight uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'payments'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Coins className="w-4 h-4" />
            Ödeme Yönetimi
          </button>
          <button
            onClick={() => setActiveTab('technologies')}
            className={`flex items-center gap-2 pb-3 px-4 font-bold text-xs tracking-tight uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'technologies'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Müfredatlar
          </button>
        </div>

        {/* Tab Contents */}
        <div id="tab-viewport" className="min-h-[400px]">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Alert list on top of dashboard */}
              {pendingPaymentStudents.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-xs mb-3 font-sans uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Ödeme Takibi & Yaklaşan Bildirimler ({pendingPaymentStudents.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {pendingPaymentStudents.map((student) => (
                      <div
                        key={student.id}
                        onClick={() => setSelectedStudent(student)}
                        className="bg-white border border-amber-200/60 p-3 rounded-lg hover:shadow-xs transition-shadow cursor-pointer flex justify-between items-start"
                      >
                        <div>
                          <span className="font-bold text-slate-900 block text-xs">{student.name.split(' - ')[0]}</span>
                          <span className="text-[10px] text-amber-600 uppercase font-semibold font-sans mt-0.5 block tracking-tight">
                            {student.paymentInfo}
                          </span>
                        </div>
                        <span className="font-bold font-mono text-xs text-indigo-600">
                          {student.monthlyEarnings} TL
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Render Custom Charts */}
              <ChartsView students={students} />

              {/* Grid with Mini Scheduler and Fast list */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left side: Active Student Quick Summary card list */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 font-display">Gelişimi Güçlü Aktif Öğrenciler</h3>
                      <p className="text-[11px] text-slate-500 font-sans mt-0.5">Ders saatlerini ve birikmiş bütçelerini yönetin</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('students')}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      Tümünü Gör <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {students
                      .filter((s) => s.status === 'active')
                      .slice(0, 5)
                      .map((student) => (
                        <div
                          key={student.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-slate-50/40 border border-slate-200/60 hover:border-slate-300 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs font-display">
                              {student.name.charAt(0)}
                            </div>
                            <div>
                              <span className="font-bold text-slate-800 block text-xs">{student.name}</span>
                              <div className="flex gap-2 items-center text-[10px] text-slate-400 mt-0.5">
                                <span className="font-medium text-indigo-600">{student.day}</span>
                                <span>•</span>
                                <span className="truncate max-w-[150px]">{student.technologies.slice(0, 2).join(', ')}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <span className="text-xs font-bold text-slate-700 block font-mono">{student.totalHours} Saat</span>
                              <span className="text-[10px] text-emerald-600 font-mono font-semibold block">{student.totalEarnings.toLocaleString('tr-TR')} TL</span>
                            </div>
                            <button
                              onClick={() => handleIncrementHour(student)}
                              title="1 Saat Ekle"
                              className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-lg transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Right side: Summary Status Pie/Bento */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 font-display mb-4">Portföy Durum Özeti</h3>
                    
                    <div className="space-y-4">
                      {/* Active count progress */}
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1.5 font-sans">
                          <span className="font-semibold text-slate-700">Aktif Ders Verilen:</span>
                          <span className="font-bold text-emerald-600 font-mono">{stats.activeStudents} Öğrenci</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full"
                            style={{ width: `${(stats.activeStudents / stats.totalStudents) * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Paused count progress */}
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1.5 font-sans">
                          <span className="font-semibold text-slate-700">Dersi Dondurulan / Ara Veren:</span>
                          <span className="font-bold text-amber-600 font-mono">{stats.pausedStudents} Öğrenci</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-500 h-full rounded-full"
                            style={{ width: `${(stats.pausedStudents / stats.totalStudents) * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Prospective count progress */}
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1.5 font-sans">
                          <span className="font-semibold text-slate-700">Yeni Başlayacak (Eylül):</span>
                          <span className="font-bold text-indigo-600 font-mono">{stats.prospectiveStudents} Öğrenci</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-500 h-full rounded-full"
                            style={{ width: `${(stats.prospectiveStudents / stats.totalStudents) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 my-5" />

                  {/* Prompt Box */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg text-xs text-slate-500 leading-relaxed font-sans">
                    <strong className="text-slate-700 font-bold block mb-1">Müfredat Planlama Hatırlatması</strong>
                    Sistemde bulunan <strong className="text-slate-800">{students.filter(s => s.technologies.includes('SMALL BASIC')).length} Small Basic</strong> öğrencisinin bir sonraki aşamada <strong className="text-indigo-600">Python</strong> veya <strong className="text-indigo-600">C#</strong> seviyelerine taşınması tavsiye edilir.
                  </div>
                </div>

              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <StudentTable
              students={students}
              technologies={technologies}
              onSelectStudent={setSelectedStudent}
              onEditStudent={handleTriggerEdit}
              onDeleteStudent={handleDeleteStudent}
              onIncrementHour={handleIncrementHour}
              onAddNewStudent={() => {
                setEditingStudent(null);
                setIsFormOpen(true);
              }}
              selectedTechFilter={selectedTechFilter}
              onClearTechFilter={() => setSelectedTechFilter(null)}
              onUpdateStatus={handleUpdateStudentStatus}
            />
          )}

          {activeTab === 'schedule' && (
            <WeeklySchedule
              students={students}
              onSelectStudent={setSelectedStudent}
              onUpdateStudent={handleUpdateStudent}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentManagement
              students={students}
              onUpdateStudent={handleUpdateStudent}
            />
          )}

          {activeTab === 'technologies' && (
            <TechStats
              students={students}
              onSelectTechnology={handleSelectTechnologyFromTab}
              selectedTech={selectedTechFilter}
              technologies={technologies}
              onUpdateTechnologies={saveTechnologies}
              onUpdateStudents={saveStudents}
            />
          )}
        </div>

      </main>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-slate-100 py-8 text-center text-xs text-slate-400 mt-auto font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p>Özel Ders Takip Paneli © 2026. Tüm hakları saklıdır.</p>
          <p className="mt-1 text-slate-300">Gelişmiş veri görselleştirme ve veli rehberi entegrasyonu ile tasarlandı.</p>
        </div>
      </footer>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedStudent && (
          <StudentDetailModal
            student={selectedStudent}
            onClose={() => setSelectedStudent(null)}
            onIncrementHour={handleIncrementHour}
            onEdit={handleTriggerEdit}
            onUpdateStudent={handleUpdateStudent}
          />
        )}
      </AnimatePresence>

      {/* Create / Edit Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <StudentFormModal
            student={editingStudent}
            isOpen={isFormOpen}
            technologies={technologies}
            onClose={() => {
              setIsFormOpen(false);
              setEditingStudent(null);
            }}
            onSave={(studentToSave) => {
              handleSaveStudent(studentToSave);
              // if selected student matches, refresh selected student
              if (selectedStudent?.id === studentToSave.id) {
                setSelectedStudent(studentToSave);
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Excel Import Modal */}
      {isExcelImportOpen && (
        <ExcelImportModal
          students={students}
          onUpdateStudents={(updated) => saveStudents(updated)}
          onClose={() => setIsExcelImportOpen(false)}
        />
      )}

    </div>
  );
}
