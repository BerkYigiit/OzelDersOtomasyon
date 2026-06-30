/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Users, DollarSign, Clock, Zap, Award, Calendar } from 'lucide-react';
import { GeneralStats } from '../types';

interface StatsGridProps {
  stats: GeneralStats;
}

export default function StatsGrid({ stats }: StatsGridProps) {
  // Format numbers to Turkish currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatHours = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      maximumFractionDigits: 1
    }).format(value) + ' Saat';
  };

  const statCards = [
    {
      id: 'monthly-revenue',
      title: 'Aylık Gelir',
      value: formatCurrency(stats.monthlyEarnings),
      subtext: 'Aktif derslerden gelen aylık sabit gelir',
      icon: DollarSign,
      colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      badge: `${stats.activeStudents} Aktif Öğrenci`
    },
    {
      id: 'total-revenue',
      title: 'Toplam Kazanılan',
      value: formatCurrency(stats.totalEarnings),
      subtext: 'Bugüne kadar yapılan tüm tahsilat',
      icon: Award,
      colorClass: 'text-indigo-600 bg-indigo-50 border-indigo-100',
      badge: 'Kümülatif Başarı'
    },
    {
      id: 'total-hours',
      title: 'Toplam Ders Saati',
      value: formatHours(stats.totalHours),
      subtext: 'Verilen toplam özel ders süresi',
      icon: Clock,
      colorClass: 'text-amber-600 bg-amber-50 border-amber-100',
      badge: `${stats.totalHours} Saat Tecrübe`
    },
    {
      id: 'hourly-rate',
      title: 'Ortalama Saatlik Kazanç',
      value: formatCurrency(stats.averageHourlyRate),
      subtext: 'Ortalama 1 saatlik eğitim değeri',
      icon: Zap,
      colorClass: 'text-purple-600 bg-purple-50 border-purple-100',
      badge: 'Verimlilik Raporu'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            id={`stat-card-${card.id}`}
            className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm transition-all duration-200 hover:shadow-md hover:border-slate-300"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tight">{card.title}</span>
              <div className={`p-2 rounded-lg border ${card.colorClass}`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-3xl font-bold text-slate-800 font-display tracking-tight mt-1">
                {card.value}
              </span>
              <span className="text-xs text-slate-400 font-sans mt-2 mb-3">
                {card.subtext}
              </span>
              <div className="flex items-center">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 font-sans border border-slate-200/60 uppercase tracking-wide">
                  {card.badge}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
