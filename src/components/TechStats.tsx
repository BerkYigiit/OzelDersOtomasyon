/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  Cpu, 
  Globe, 
  LayoutGrid, 
  Award, 
  Lightbulb, 
  Blocks, 
  CheckCircle,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  AlertTriangle,
  BookMarked
} from 'lucide-react';
import { Student, Technology, TechnologyCategory } from '../types';

interface TechStatsProps {
  students: Student[];
  onSelectTechnology: (tech: string) => void;
  selectedTech: string | null;
  technologies: Technology[];
  onUpdateTechnologies: (techs: Technology[]) => void;
  onUpdateStudents: (students: Student[]) => void;
}

export default function TechStats({ 
  students, 
  onSelectTechnology, 
  selectedTech,
  technologies,
  onUpdateTechnologies,
  onUpdateStudents
}: TechStatsProps) {

  // Add course form state
  const [newTechName, setNewTechName] = useState('');
  const [newTechCategory, setNewTechCategory] = useState<TechnologyCategory>('visual-coding');
  const [addError, setAddError] = useState('');
  const [isAddingOpen, setIsAddingOpen] = useState(false);

  // Edit course modal state
  const [editingTech, setEditingTech] = useState<Technology | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<TechnologyCategory>('visual-coding');
  const [editError, setEditError] = useState('');

  // Delete course confirmation modal state
  const [confirmDeleteTech, setConfirmDeleteTech] = useState<Technology | null>(null);

  // Category descriptions and structures
  const categoryMeta: Record<TechnologyCategory, { name: string; icon: any; colorClass: string; description: string }> = {
    'visual-coding': {
      name: 'Görsel Tabanlı Programlama',
      icon: Blocks,
      colorClass: 'text-amber-600 bg-amber-50 border-amber-100',
      description: 'Algoritmik düşünce temellerini oluşturmak için görsel sürükle-bırak blok kodlama.'
    },
    'text-coding': {
      name: 'Metinsel Programlama Dilleri',
      icon: BookOpen,
      colorClass: 'text-indigo-600 bg-indigo-50 border-indigo-100',
      description: 'Metinsel sözdizimi, döngüler, değişkenler ve nesne yönelimli programlama temelleri.'
    },
    '3d-design': {
      name: '3D Tasarım & Modelleme',
      icon: LayoutGrid,
      colorClass: 'text-pink-600 bg-pink-50 border-pink-100',
      description: 'Uzamsal zeka gelişimini destekleyici 3B tasarım, modelleme ve mimari planlama.'
    },
    'robotics': {
      name: 'Robotik Kodlama & Donanım',
      icon: Cpu,
      colorClass: 'text-purple-600 bg-purple-50 border-purple-100',
      description: 'Fiziksel programlama, elektronik devre şemaları, mikrodenetleyiciler ve sensörler.'
    },
    'web-game': {
      name: 'Web ve İleri Oyun Geliştirme',
      icon: Globe,
      colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      description: 'Arayüz tasarımı, web standartları ve profesyonel fizik motoru tabanlı oyun geliştirme.'
    },
    'custom': {
      name: 'Diğer & Bireysel Özel Eğitimler',
      icon: Lightbulb,
      colorClass: 'text-teal-600 bg-teal-50 border-teal-100',
      description: 'Kişiselleştirilmiş, müfredat dışı diğer özel eğitim başlıkları, projeler ve konuları.'
    }
  };

  // Compile categories dynamic techs list
  const categories = (Object.keys(categoryMeta) as TechnologyCategory[]).map(catId => {
    return {
      id: catId,
      ...categoryMeta[catId],
      techs: technologies.filter(t => t.category === catId).map(t => t.name)
    };
  });

  // Helper to count active students studying a specific technology
  const getStudentCount = (techName: string) => {
    return students.filter((s) => s.technologies.map(t => t.toUpperCase()).includes(techName.toUpperCase())).length;
  };

  // Get list of students studying a specific technology
  const getStudentsForTech = (techName: string) => {
    return students.filter((s) => s.technologies.map(t => t.toUpperCase()).includes(techName.toUpperCase()));
  };

  // Handle addition of new tech
  const handleAddTech = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechName.trim()) return;

    const trimmedName = newTechName.trim().toUpperCase();
    
    // Check if duplicate name
    if (technologies.some(t => t.name.toUpperCase() === trimmedName)) {
      setAddError('Bu isimde bir eğitim/ders başlığı zaten mevcut!');
      return;
    }

    const newTech: Technology = {
      name: trimmedName,
      category: newTechCategory
    };

    onUpdateTechnologies([...technologies, newTech]);
    setNewTechName('');
    setAddError('');
    setIsAddingOpen(false);
  };

  // Handle Save of Editing Tech
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTech || !editName.trim()) return;

    const trimmedNewName = editName.trim().toUpperCase();
    const oldName = editingTech.name;

    // Check if name is taken by another technology
    if (trimmedNewName !== oldName && technologies.some(t => t.name.toUpperCase() === trimmedNewName)) {
      setEditError('Bu isimde bir eğitim başlığı zaten mevcut!');
      return;
    }

    // Update technologies list
    const updatedTechs = technologies.map(t => {
      if (t.name === oldName) {
        return { name: trimmedNewName, category: editCategory };
      }
      return t;
    });

    // Update student records that used this technology
    if (trimmedNewName !== oldName) {
      const updatedStudents = students.map(student => {
        if (student.technologies.includes(oldName)) {
          return {
            ...student,
            technologies: student.technologies.map(t => t === oldName ? trimmedNewName : t)
          };
        }
        return student;
      });
      onUpdateStudents(updatedStudents);
    }

    onUpdateTechnologies(updatedTechs);
    setEditingTech(null);
    setEditError('');
  };

  // Handle start editing
  const handleStartEdit = (tech: Technology) => {
    setEditingTech(tech);
    setEditName(tech.name);
    setEditCategory(tech.category);
    setEditError('');
  };

  // Handle start deleting
  const handleDeleteTech = (tech: Technology) => {
    setConfirmDeleteTech(tech);
  };

  // Handle Confirm of Deleting Tech
  const handleConfirmDelete = () => {
    if (!confirmDeleteTech) return;

    const nameToRemove = confirmDeleteTech.name;

    // Update technologies list
    const updatedTechs = technologies.filter(t => t.name !== nameToRemove);

    // Update students (remove this tech from their arrays)
    const updatedStudents = students.map(student => {
      if (student.technologies.includes(nameToRemove)) {
        return {
          ...student,
          technologies: student.technologies.filter(t => t !== nameToRemove)
        };
      }
      return student;
    });

    onUpdateStudents(updatedStudents);
    onUpdateTechnologies(updatedTechs);
    setConfirmDeleteTech(null);
  };

  return (
    <div id="tech-curriculum-section" className="space-y-6">
      
      {/* Intro Header & Action Button */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-indigo-500 animate-pulse" />
            Müfredatlar ve Bireysel Ders İçerikleri Yönetimi
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Ders programınızdaki tüm STEM disiplinlerini, programlama dillerini ve kişisel eğitim içeriklerini buradan yönetin, ekleyin veya güncelleyin.
          </p>
        </div>
        <button
          onClick={() => setIsAddingOpen(!isAddingOpen)}
          className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all shadow-sm cursor-pointer shrink-0 self-start md:self-auto"
        >
          {isAddingOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAddingOpen ? 'Kapat' : 'Yeni Ders İçerik Başlığı Ekle'}
        </button>
      </div>

      {/* Add New Tech Form Section */}
      {isAddingOpen && (
        <form onSubmit={handleAddTech} className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 space-y-4 animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-sans">
              Yeni Bireysel Eğitim Konusu Girişi
            </h4>
          </div>

          {addError && (
            <div className="text-xs text-rose-600 font-bold bg-rose-50 border border-rose-100 p-2.5 rounded-lg">
              {addError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tech Name */}
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Ders / Teknoloji Başlığı *</label>
              <input
                type="text"
                value={newTechName}
                onChange={(e) => setNewTechName(e.target.value)}
                placeholder="Örn: C++ PROGRAMLAMA, BLOKSAD, ARYÜZ TASARIMI"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans bg-white font-semibold uppercase"
                required
              />
            </div>

            {/* Category Select */}
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Müfredat Kategorisi</label>
              <select
                value={newTechCategory}
                onChange={(e) => setNewTechCategory(e.target.value as TechnologyCategory)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans font-bold bg-white cursor-pointer"
              >
                {Object.keys(categoryMeta).map((catId) => (
                  <option key={catId} value={catId}>
                    {categoryMeta[catId as TechnologyCategory].name}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-4 rounded-lg transition-all shadow-xs cursor-pointer h-[38px]"
              >
                <Plus className="w-4 h-4" /> Kaydet ve Müfredata Ekle
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {categories.map((cat) => {
          const CatIcon = cat.icon;
          return (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Category Info */}
                <div className="flex items-start gap-4 mb-5">
                  <div className={`p-3 rounded-xl border ${cat.colorClass}`}>
                    <CatIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-slate-800 font-display flex items-center justify-between">
                      {cat.name}
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-mono">
                        {cat.techs.length} Ders
                      </span>
                    </h4>
                    <p className="text-xs text-slate-500 font-sans mt-1 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                {/* Technologies in this Category */}
                <div className="space-y-3.5">
                  {cat.techs.length === 0 ? (
                    <div className="text-center py-4 px-3 bg-slate-50/55 rounded-xl border border-dashed border-slate-200 text-[11px] text-slate-400 italic font-sans">
                      Bu kategoride kayıtlı eğitim bulunmuyor. Yeni bir başlık ekleyebilirsiniz.
                    </div>
                  ) : (
                    cat.techs.map((techName) => {
                      const studentCount = getStudentCount(techName);
                      const isTechSelected = selectedTech?.toUpperCase() === techName.toUpperCase();
                      const techStudents = getStudentsForTech(techName);
                      const techObj = technologies.find(t => t.name.toUpperCase() === techName.toUpperCase()) || { name: techName, category: cat.id as TechnologyCategory };

                      return (
                        <div
                          key={techName}
                          id={`tech-node-${techName}`}
                          className={`group/item border rounded-xl p-3.5 transition-all relative ${
                            isTechSelected
                              ? 'border-indigo-500 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-500/20'
                              : 'border-slate-100 bg-slate-50/30 hover:bg-slate-50 hover:border-slate-200'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1.5 pr-12">
                            <span 
                              onClick={() => onSelectTechnology(techName)}
                              className="text-xs font-bold text-slate-700 hover:text-indigo-600 tracking-tight font-sans cursor-pointer transition-colors"
                              title="Tıklayarak bu dersi alan öğrencileri filtreleyin"
                            >
                              {techName}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              studentCount > 0 ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-400'
                            }`}>
                              {studentCount} Öğrenci
                            </span>
                          </div>

                          {/* Float Action Buttons for management */}
                          <div className="absolute right-3 top-3 opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-1.5 bg-slate-100/90 hover:bg-slate-200/90 p-1 rounded-lg shadow-xs">
                            <button
                              onClick={() => handleStartEdit(techObj)}
                              title="Ders Başlığını Düzenle"
                              className="p-1 hover:text-indigo-600 text-slate-500 rounded transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteTech(techObj)}
                              title="Ders Başlığını Müfredattan Sil"
                              className="p-1 hover:text-rose-600 text-slate-500 rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Mini Bar of active student names */}
                          {studentCount > 0 ? (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {techStudents.map((student) => (
                                <span
                                  key={student.id || student.name}
                                  className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-medium bg-white text-slate-600 border border-slate-200/50 shadow-xs"
                                >
                                  <span className={`w-1 h-1 rounded-full mr-1 ${
                                    student.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
                                  }`} />
                                  {student.name.split(' - ')[0].split(' ')[0]}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-sans italic block mt-1">
                              Şu an bu müfredatı alan aktif öğrenci bulunmuyor.
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Curriculum Roadmaps info card */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 text-slate-600 font-sans">
        <h4 className="text-sm font-bold text-slate-800 font-display mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-indigo-500" />
          Özel Ders STEM Başarı Yol Haritası Bilgilendirmesi
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs mt-2 leading-relaxed">
          <div className="bg-white p-4 rounded-xl border border-slate-200/40">
            <div className="flex items-center gap-1.5 text-amber-600 font-bold mb-1.5">
              <CheckCircle className="w-3.5 h-3.5" />
              Aşama 1: Algoritma & Mantık
            </div>
            Yaş gruplarına göre Scratch veya Kodu Game Lab gibi görsel sürükle-bırak blok kodlama araçlarıyla algoritmik temelleri atma.
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200/40">
            <div className="flex items-center gap-1.5 text-indigo-600 font-bold mb-1.5">
              <CheckCircle className="w-3.5 h-3.5" />
              Aşama 2: Metinsel Kodlama
            </div>
            Small Basic ile metinsel kodlama geçişi, ardından Python, Javascript veya C# dilleriyle nesne yönelimli programlama projeleri.
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200/40">
            <div className="flex items-center gap-1.5 text-purple-600 font-bold mb-1.5">
              <CheckCircle className="w-3.5 h-3.5" />
              Aşama 3: Donanım & Üretim
            </div>
            Tinkercad, Blender veya Sweet Home 3D ile 3D modelleme; Arduino/Microbit gibi donanımlarla fiziksel dünya ve robotik projeleri.
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editingTech && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 p-6 space-y-4 animate-scale-up text-xs text-slate-600">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-slate-800 font-bold font-display text-sm">
                <Edit2 className="w-4 h-4 text-indigo-500" />
                Ders İçeriğini Düzenle
              </div>
              <button
                onClick={() => setEditingTech(null)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="text-[11px] text-rose-600 font-bold bg-rose-50 border border-rose-100 p-2 rounded-lg">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Eğitim Başlığı *</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans font-bold uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Müfredat Kategorisi *</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as TechnologyCategory)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans font-semibold bg-white cursor-pointer"
                >
                  {Object.keys(categoryMeta).map((catId) => (
                    <option key={catId} value={catId}>
                      {categoryMeta[catId as TechnologyCategory].name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-[10px] text-amber-800 leading-relaxed font-sans">
                <strong>💡 Bilgi:</strong> Başlığın ismini değiştirmek, bu başlığı alan kayıtlı öğrencilerin tüm müfredat listelerinde de otomatik olarak güncellenecektir.
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTech(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-all cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-lg transition-all shadow-xs cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Değişiklikleri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {confirmDeleteTech && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 p-6 space-y-4 animate-scale-up text-xs text-slate-600">
            <div className="flex items-center gap-2.5 text-rose-600 font-bold font-display text-sm pb-2 border-b border-slate-100">
              <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce" />
              Müfredat Başlığını Silmeyi Onayla
            </div>

            <div className="space-y-3 font-sans leading-relaxed">
              <p>
                <strong className="text-slate-800 font-bold">"{confirmDeleteTech.name}"</strong> eğitim başlığını sistemden tamamen silmek üzeresiniz. Bu işlem geri alınamaz.
              </p>

              {students.filter(s => s.technologies.includes(confirmDeleteTech.name)).length > 0 ? (
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5 text-rose-800 text-[11px] font-bold">
                  ⚠️ Bu ders içeriği şu anda{' '}
                  <span className="underline">{students.filter(s => s.technologies.includes(confirmDeleteTech.name)).length} öğrencide</span>{' '}
                  tanımlıdır. Silme işlemini onaylarsanız, bu ders başlığı o öğrencilerin müfredat listelerinden de tamamen kaldırılacaktır!
                </div>
              ) : (
                <p className="text-slate-500">Şu an bu eğitim içeriğini alan herhangi bir aktif öğrenci bulunmuyor.</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmDeleteTech(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-all cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-lg transition-all shadow-xs cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Kalıcı Olarak Sil
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
