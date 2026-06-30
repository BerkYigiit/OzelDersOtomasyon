/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BarChart, Calendar, PieChart, GraduationCap, DollarSign, Clock } from 'lucide-react';
import { Student } from '../types';
import { DAYS_OF_WEEK } from '../constants';

interface ChartsViewProps {
  students: Student[];
}

export default function ChartsView({ students }: ChartsViewProps) {
  const [activeMetric, setActiveMetric] = useState<'technologies' | 'schedule' | 'students'>('technologies');

  // Calculate day-of-week workload
  const dayWorkload = DAYS_OF_WEEK.map(day => {
    const activeOnDay = students.filter(s => s.status === 'active' && s.day === day);
    const lessonCount = activeOnDay.length;
    // calculate earnings on this day
    const earnings = activeOnDay.reduce((acc, s) => acc + (s.monthlyEarnings / 4), 0); // approximate weekly earnings
    return { day, count: lessonCount, earnings };
  });

  // Calculate technology popularity
  const techMap: { [key: string]: number } = {};
  students.forEach(student => {
    // Only count active or paused students, who actually did some courses
    student.technologies.forEach(tech => {
      techMap[tech] = (techMap[tech] || 0) + 1;
    });
  });

  const techPopularity = Object.entries(techMap)
    .map(([tech, count]) => ({ tech, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8); // top 8 technologies

  // Calculate student cumulative earnings top 8
  const topStudents = [...students]
    .sort((a, b) => b.totalEarnings - a.totalEarnings)
    .slice(0, 8)
    .map(s => ({
      name: s.name.split(' - ')[0].split(' ').map((w, i, arr) => i === arr.length - 1 ? w : w[0] + '.').join(' '), // abbreviate long names
      totalEarnings: s.totalEarnings,
      totalHours: s.totalHours
    }));

  const maxDayCount = Math.max(...dayWorkload.map(d => d.count), 1);
  const maxTechCount = Math.max(...techPopularity.map(t => t.count), 1);
  const maxStudentEarnings = Math.max(...topStudents.map(s => s.totalEarnings), 1);

  return (
    <div id="charts-dashboard-section" className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-8">
      {/* Header and Toggles */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-4 mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 font-display flex items-center gap-2">
            <BarChart className="w-5 h-5 text-indigo-600" />
            İnteraktif Eğitim & Finans Grafikleri
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Derslerinizin pedagojik dağılımını, haftalık takvimi ve gelir istatistiklerinizi analiz edin
          </p>
        </div>

        {/* Chart View Toggles */}
        <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200 w-full sm:w-auto">
          <button
            onClick={() => setActiveMetric('technologies')}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all w-1/3 sm:w-auto ${
              activeMetric === 'technologies'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Popüler Teknolojiler
          </button>
          <button
            onClick={() => setActiveMetric('schedule')}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all w-1/3 sm:w-auto ${
              activeMetric === 'schedule'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Günlük Yoğunluk
          </button>
          <button
            onClick={() => setActiveMetric('students')}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all w-1/3 sm:w-auto ${
              activeMetric === 'students'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Öğrenci Gelir Sıralaması
          </button>
        </div>
      </div>

      {/* Render Active Chart */}
      <div className="min-h-[320px] flex items-center justify-center">
        {activeMetric === 'technologies' && (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Chart Graphic (SVG Based) */}
            <div className="relative flex flex-col justify-center h-full">
              <span className="text-xs font-semibold text-slate-400 font-sans tracking-wider uppercase mb-4">
                Eğitim Alan Öğrenci Sayısı Dağılımı
              </span>
              <div className="space-y-3.5">
                {techPopularity.map((techItem, index) => {
                  const percent = (techItem.count / maxTechCount) * 100;
                  return (
                    <div key={techItem.tech} className="group">
                      <div className="flex justify-between text-xs font-semibold font-sans text-slate-700 mb-1">
                        <span className="group-hover:text-indigo-600 transition-colors flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-400" />
                          {techItem.tech}
                        </span>
                        <span className="text-slate-500 font-mono">{techItem.count} Öğrenci</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/50">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.05 }}
                          className="bg-gradient-to-r from-indigo-500 to-violet-600 h-full rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Explanatory Cards */}
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 flex flex-col justify-between h-full">
              <div>
                <h4 className="text-sm font-bold text-slate-800 font-display mb-2">Müfredat Dağılım Analizi</h4>
                <p className="text-xs text-slate-600 font-sans leading-relaxed mb-4">
                  Öğrencileriniz arasında en çok tercih edilen eğitim aracı <strong className="text-indigo-600 font-semibold">{techPopularity[0]?.tech || 'SMALL BASIC'}</strong> olarak öne çıkıyor. Bunu sırasıyla <strong className="text-slate-800">{techPopularity[1]?.tech}</strong> ve <strong className="text-slate-800">{techPopularity[2]?.tech}</strong> takip ediyor.
                </p>
                <div className="border-t border-slate-200/60 my-4" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-xl border border-slate-200/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Görsel Kodlama</span>
                    <span className="text-lg font-bold text-slate-700 font-display block mt-0.5">
                      {students.filter(s => s.technologies.includes('SCRATCH') || s.technologies.includes('KODU GAME LAB')).length} Öğrenci
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Metinsel Kodlama</span>
                    <span className="text-lg font-bold text-slate-700 font-display block mt-0.5">
                      {students.filter(s => s.technologies.includes('PYTHON') || s.technologies.includes('C#') || s.technologies.includes('JAVASCRIPT')).length} Öğrenci
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-sans mt-4 italic">
                * Grafiklerde hem aktif hem de pasif öğrencilerinizin aldığı tüm eğitim modülleri hesaplanmıştır.
              </p>
            </div>
          </div>
        )}

        {activeMetric === 'schedule' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            {/* Visual Bar Chart (SVG) */}
            <div className="lg:col-span-2 flex flex-col">
              <span className="text-xs font-semibold text-slate-400 font-sans tracking-wider uppercase mb-6">
                Haftalık Aktif Ders Yoğunluğu (Günlük Öğrenci Sayısı)
              </span>
              <div className="flex justify-between items-end h-56 px-4 border-b border-l border-slate-200 pb-2">
                {dayWorkload.map((dayItem, index) => {
                  const percent = (dayItem.count / maxDayCount) * 100;
                  const isWeekend = dayItem.day === 'CUMARTESİ' || dayItem.day === 'PAZAR';
                  return (
                    <div key={dayItem.day} className="flex flex-col items-center flex-1 group">
                      {/* Tooltip on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow absolute mb-32 z-10 font-mono text-center">
                        <div>{dayItem.count} Aktif Ders</div>
                        <div className="text-emerald-400">~{dayItem.earnings.toLocaleString('tr-TR')} TL/Hafta</div>
                      </div>

                      {/* Bar */}
                      <div className="w-8 sm:w-12 bg-slate-50 rounded-t-lg relative h-44 flex items-end">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: dayItem.count > 0 ? `${percent}%` : '4px' }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.05 }}
                          className={`w-full rounded-t-lg ${
                            isWeekend
                              ? 'bg-gradient-to-t from-amber-500 to-orange-500'
                              : 'bg-gradient-to-t from-indigo-500 to-purple-600'
                          } ${dayItem.count === 0 ? 'bg-slate-200' : ''}`}
                        />
                      </div>
                      
                      {/* Label */}
                      <span className="text-[10px] sm:text-xs font-bold text-slate-500 font-sans mt-3 tracking-tight">
                        {dayItem.day.slice(0, 3)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Analysis card */}
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 flex flex-col justify-between h-full">
              <div>
                <h4 className="text-sm font-bold text-slate-800 font-display mb-2">Haftalık Yoğunluk Raporu</h4>
                <p className="text-xs text-slate-600 font-sans leading-relaxed mb-4">
                  Haftalık programınız incelendiğinde en yoğun günleriniz <strong className="text-amber-600 font-semibold">Cumartesi ve Pazar</strong> (Hafta sonu) olarak görülüyor. Hafta sonu dersleri, toplam aktif portföyünüzün önemli bir kısmını oluşturmaktadır.
                </p>
                <div className="border-t border-slate-200/60 my-4" />
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-sans">Hafta İçi Aktif Dersler:</span>
                    <span className="font-bold text-slate-700 font-mono">
                      {students.filter(s => s.status === 'active' && s.day !== 'CUMARTESİ' && s.day !== 'PAZAR' && s.day !== '-').length} Seans
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-sans">Hafta Sonu Aktif Dersler:</span>
                    <span className="font-bold text-amber-600 font-mono">
                      {students.filter(s => s.status === 'active' && (s.day === 'CUMARTESİ' || s.day === 'PAZAR')).length} Seans
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-200/50 mt-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">En Boş Gün</span>
                  <span className="text-xs font-bold text-slate-700 font-display block">
                    {dayWorkload.find(d => d.count === 0)?.day || 'Tüm Günler Dolu'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeMetric === 'students' && (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Top Student Earnings (SVG based) */}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-400 font-sans tracking-wider uppercase mb-4">
                Öğrenci Bazlı Kümülatif Toplam Gelir Sıralaması (İlk 8)
              </span>
              <div className="space-y-3.5">
                {topStudents.map((studentItem, index) => {
                  const percent = (studentItem.totalEarnings / maxStudentEarnings) * 100;
                  return (
                    <div key={studentItem.name} className="group">
                      <div className="flex justify-between text-xs font-semibold font-sans text-slate-700 mb-1">
                        <span className="group-hover:text-indigo-600 transition-colors flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-400 w-4">#{index + 1}</span>
                          {studentItem.name}
                        </span>
                        <div className="flex gap-4">
                          <span className="text-slate-400 font-mono text-[11px] flex items-center gap-0.5">
                            <Clock className="w-3 h-3" /> {studentItem.totalHours} Sa
                          </span>
                          <span className="text-emerald-600 font-mono font-bold">
                            {studentItem.totalEarnings.toLocaleString('tr-TR')} TL
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/50">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.05 }}
                          className="bg-gradient-to-r from-emerald-500 to-teal-600 h-full rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Analysis card */}
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 flex flex-col justify-between h-full">
              <div>
                <h4 className="text-sm font-bold text-slate-800 font-display mb-2">Finansal Değer Analizi</h4>
                <p className="text-xs text-slate-600 font-sans leading-relaxed mb-4">
                  Öğrencilerinizin sağladığı kümülatif katma değer, onlarla yaptığınız derslerin sürekliliği ile doğrudan ilişkilidir. En yüksek toplam kazanç sağlayan öğrencimiz <strong className="text-emerald-600 font-semibold">{topStudents[0]?.name || 'Arda Palamut'}</strong> olup, bugüne kadar <strong className="text-slate-800 font-semibold">{topStudents[0]?.totalHours || 0} saat</strong> ders tamamlanmıştır.
                </p>
                <div className="border-t border-slate-200/60 my-4" />
                <div className="bg-white p-4 rounded-xl border border-slate-200/50 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-sans">LTV (Öğrenci Başı Ömür Boyu Gelir):</span>
                    <span className="font-bold text-slate-700 font-mono">
                      {Math.round(students.reduce((acc, s) => acc + s.totalEarnings, 0) / (students.length || 1)).toLocaleString('tr-TR')} TL
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-sans">Ortalama Ders Saati / Öğrenci:</span>
                    <span className="font-bold text-slate-700 font-mono">
                      {Math.round(students.reduce((acc, s) => acc + s.totalHours, 0) / (students.length || 1))} Saat
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-sans mt-4 italic">
                * Bu liste, ders sürekliliği ve toplam bütçe baz alınarak kümülatif kazanca göre sıralanmıştır.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
