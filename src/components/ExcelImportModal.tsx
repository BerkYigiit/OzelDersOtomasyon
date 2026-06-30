import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { X, Upload, Check, AlertCircle, FileSpreadsheet, Link2, Download } from 'lucide-react';
import { Student } from '../types';

interface ExcelImportModalProps {
  students: Student[];
  onUpdateStudents: (updated: Student[]) => void;
  onClose: () => void;
}

interface MatchPreview {
  studentId?: string;
  excelName: string;
  excelLink: string;
  matchedName?: string;
  status: 'matched' | 'not_found' | 'invalid_link';
}

export default function ExcelImportModal({ students, onUpdateStudents, onClose }: ExcelImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [sheetRows, setSheetRows] = useState<any[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [nameColIdx, setNameColIdx] = useState<number>(-1);
  const [linkColIdx, setLinkColIdx] = useState<number>(-1);
  const [previews, setPreviews] = useState<MatchPreview[]>([]);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Download Sample Google Meet Excel Template
  const downloadSampleTemplate = () => {
    try {
      const sampleData = [
        { 'Öğrenci Adı Soyadı': 'Kaan Demir', 'Google Meet Ders Bağlantısı': 'https://meet.google.com/abc-defg-hij' },
        { 'Öğrenci Adı Soyadı': 'Melis Yıldız', 'Google Meet Ders Bağlantısı': 'https://meet.google.com/xyz-pqrs-tuv' },
        { 'Öğrenci Adı Soyadı': 'Derin Şahin', 'Google Meet Ders Bağlantısı': 'https://meet.google.com/mno-rstu-vwx' }
      ];
      const worksheet = XLSX.utils.json_to_sheet(sampleData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Meet Bağlantıları Şablonu');
      XLSX.writeFile(workbook, 'öğrenci_meet_bağlantıları_şablonu.xlsx');
    } catch (err) {
      console.error(err);
      alert('Şablon dosyası indirilirken bir hata oluştu.');
    }
  };

  // Parse Excel / CSV file
  const handleFileParse = (uploadedFile: File) => {
    setFile(uploadedFile);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Read as raw arrays (row by row)
        const rows = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });
        if (rows.length === 0) {
          alert('Excel dosyası boş görünüyor.');
          return;
        }

        setSheetRows(rows);

        // Treat first row as headers or dummy headers
        const firstRow = rows[0] || [];
        const detectedHeaders = firstRow.map((cell: any, index: number) => 
          cell ? String(cell).trim() : `Sütun ${index + 1}`
        );
        setHeaders(detectedHeaders);

        // Auto-detect columns
        let detectedNameIdx = -1;
        let detectedLinkIdx = -1;

        detectedHeaders.forEach((header, idx) => {
          const lower = header.toLowerCase();
          if (
            lower.includes('ad') || 
            lower.includes('soyad') || 
            lower.includes('isim') || 
            lower.includes('öğrenci') || 
            lower.includes('student') ||
            lower.includes('ad soyad')
          ) {
            if (detectedNameIdx === -1) detectedNameIdx = idx;
          }
          if (
            lower.includes('meet') || 
            lower.includes('link') || 
            lower.includes('bağlantı') || 
            lower.includes('url') || 
            lower.includes('google') ||
            lower.includes('adres')
          ) {
            if (detectedLinkIdx === -1) detectedLinkIdx = idx;
          }
        });

        // Fallbacks if not auto-detected
        if (detectedNameIdx === -1 && detectedHeaders.length > 0) detectedNameIdx = 0;
        if (detectedLinkIdx === -1 && detectedHeaders.length > 1) detectedLinkIdx = 1;

        setNameColIdx(detectedNameIdx);
        setLinkColIdx(detectedLinkIdx);

        generatePreview(rows, detectedNameIdx, detectedLinkIdx);
      } catch (err) {
        console.error(err);
        alert('Dosya okunurken bir hata oluştu. Lütfen geçerli bir Excel veya CSV dosyası yükleyin.');
      }
    };
    reader.readAsArrayBuffer(uploadedFile);
  };

  // Generate Match Preview
  const generatePreview = (rows: any[][], nameIdx: number, linkIdx: number) => {
    if (rows.length <= 1 || nameIdx === -1 || linkIdx === -1) {
      setPreviews([]);
      return;
    }

    const dataRows = rows.slice(1); // skip headers
    const newPreviews: MatchPreview[] = [];

    dataRows.forEach((row) => {
      const rawName = row[nameIdx];
      const rawLink = row[linkIdx];

      if (!rawName) return; // skip empty rows

      const excelName = String(rawName).trim();
      const excelLink = rawLink ? String(rawLink).trim() : '';

      // Check for Google Meet link validity
      let status: 'matched' | 'not_found' | 'invalid_link' = 'not_found';
      if (excelLink && !excelLink.includes('meet.google.com') && !excelLink.startsWith('http')) {
        status = 'invalid_link';
      }

      // Try fuzzy matching or exact matching with our students list
      const matchedStudent = students.find((student) => {
        const sName = student.name.toLowerCase().replace(/\s+/g, '');
        const eName = excelName.toLowerCase().replace(/\s+/g, '');
        return sName.includes(eName) || eName.includes(sName);
      });

      if (matchedStudent) {
        status = status === 'invalid_link' ? 'invalid_link' : 'matched';
        newPreviews.push({
          studentId: matchedStudent.id,
          excelName,
          excelLink,
          matchedName: matchedStudent.name,
          status
        });
      } else {
        newPreviews.push({
          excelName,
          excelLink,
          status: 'not_found'
        });
      }
    });

    setPreviews(newPreviews);
  };

  const handleColumnChange = (type: 'name' | 'link', index: number) => {
    if (type === 'name') {
      setNameColIdx(index);
      generatePreview(sheetRows, index, linkColIdx);
    } else {
      setLinkColIdx(index);
      generatePreview(sheetRows, nameColIdx, index);
    }
  };

  // Drag & Drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileParse(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileParse(e.target.files[0]);
    }
  };

  // Commit updates
  const handleImportApply = () => {
    const matchedCount = previews.filter(p => p.status === 'matched' && p.studentId).length;
    if (matchedCount === 0) {
      alert('Aktarılacak eşleşmiş öğrenci bulunmamaktadır.');
      return;
    }

    const updatedStudents = students.map((student) => {
      const previewMatch = previews.find(p => p.studentId === student.id);
      if (previewMatch && previewMatch.status === 'matched') {
        return {
          ...student,
          lessonLink: previewMatch.excelLink
        };
      }
      return student;
    });

    onUpdateStudents(updatedStudents);
    alert(`${matchedCount} öğrencinin Google Meet ders bağlantısı başarıyla güncellendi!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="excel-import-modal">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[85vh] animate-scale-up">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200/60 px-6 py-4.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Excel / Google Meet Aktarımı</h3>
              <p className="text-[11px] text-slate-500 font-sans mt-0.5">Google Meet verilerini toplu olarak eşleştirip güncelleyin.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer text-xs font-bold">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {/* Step 1: Upload File */}
          {!file ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                dragActive 
                  ? 'border-indigo-500 bg-indigo-50/30' 
                  : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                className="hidden"
                onChange={handleFileChange}
              />
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-xs font-bold text-slate-700">Excel (.xlsx, .xls) veya CSV dosyanızı buraya sürükleyin</p>
              <p className="text-[11px] text-slate-400 mt-1 font-sans">veya bilgisayarınızdan seçmek için tıklayın</p>
              
              <div className="mt-5 max-w-md mx-auto bg-slate-50 p-3 rounded-lg border border-slate-100 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">💡 Excel Şablonu Nasıl Olmalı?</span>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                    Dosyanızda iki sütun bulunmalıdır: biri <strong>Öğrenci Adı Soyadı</strong>, diğeri ise <strong>Google Meet Ders Bağlantısı</strong>. Sütun isimleri otomatik algılanacaktır.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={downloadSampleTemplate}
                  className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-lg border border-indigo-200 flex items-center gap-1 shrink-0 cursor-pointer transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-500" />
                  Örnek Excel İndir
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              
              {/* Selected File Details */}
              <div className="flex items-center justify-between bg-emerald-50/45 border border-emerald-100 p-3.5 rounded-xl">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800">{file.name}</span>
                    <span className="text-slate-400 ml-1">({(file.size / 1024).toFixed(1)} KB)</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setSheetRows([]);
                    setPreviews([]);
                  }}
                  className="text-xs text-rose-500 hover:text-rose-700 font-bold cursor-pointer"
                >
                  Değiştir
                </button>
              </div>

              {/* Column Mapping Controls */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">👤 Ad Soyad Sütunu</label>
                  <select
                    value={nameColIdx}
                    onChange={(e) => handleColumnChange('name', parseInt(e.target.value))}
                    className="w-full text-xs p-2 border border-slate-200 rounded bg-white font-semibold text-slate-700 cursor-pointer"
                  >
                    {headers.map((h, i) => (
                      <option key={i} value={i}>{h}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">🔗 Google Meet Sütunu</label>
                  <select
                    value={linkColIdx}
                    onChange={(e) => handleColumnChange('link', parseInt(e.target.value))}
                    className="w-full text-xs p-2 border border-slate-200 rounded bg-white font-semibold text-slate-700 cursor-pointer"
                  >
                    {headers.map((h, i) => (
                      <option key={i} value={i}>{h}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Matches Preview List */}
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-2">📊 Eşleşme Önizlemesi ({previews.length} Satır)</span>
                
                <div className="border border-slate-150 rounded-xl overflow-hidden max-h-60 overflow-y-auto custom-scrollbar bg-slate-50">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="p-2.5">Excel'deki İsim</th>
                        <th className="p-2.5">Eşleşen Öğrenci</th>
                        <th className="p-2.5">Bulunan Meet Linki</th>
                        <th className="p-2.5 text-right">Durum</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 bg-white">
                      {previews.map((preview, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="p-2.5 font-semibold text-slate-800">{preview.excelName}</td>
                          <td className="p-2.5">
                            {preview.matchedName ? (
                              <span className="text-indigo-600 font-bold">👤 {preview.matchedName}</span>
                            ) : (
                              <span className="text-slate-400 italic">Eşleşme Bulunamadı</span>
                            )}
                          </td>
                          <td className="p-2.5 font-mono text-[10px] text-slate-600 max-w-[150px] truncate" title={preview.excelLink}>
                            {preview.excelLink || <span className="text-slate-300 italic">Link Boş</span>}
                          </td>
                          <td className="p-2.5 text-right">
                            {preview.status === 'matched' && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">
                                <Check className="w-3 h-3" /> Eşleşti
                              </span>
                            )}
                            {preview.status === 'not_found' && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-400 text-[10px] font-bold rounded-full">
                                Bulunamadı
                              </span>
                            )}
                            {preview.status === 'invalid_link' && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-amber-50 border border-amber-150 text-amber-700 text-[10px] font-bold rounded-full">
                                <AlertCircle className="w-3 h-3" /> Geçersiz Link
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold cursor-pointer"
          >
            Kapat
          </button>
          {file && (
            <button
              onClick={handleImportApply}
              disabled={previews.filter(p => p.status === 'matched' && p.studentId).length === 0}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-55 disabled:cursor-not-allowed"
            >
              Bağlantıları Güncelle ({previews.filter(p => p.status === 'matched' && p.studentId).length})
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
