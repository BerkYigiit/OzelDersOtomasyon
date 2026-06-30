import XLSX from 'xlsx';
import fs from 'fs';

// Create data for lesson history template
const data = [
  {
    'Tarih': '29.06.2026',
    'Ders Konusu': 'Python Programlama Giriş ve Değişkenler',
    'Yoklama': 'Geldi',
    'Ders Ücreti': 800
  },
  {
    'Tarih': '22.06.2026',
    'Ders Konusu': 'Scratch ile İlk Oyun Tasarımı',
    'Yoklama': 'Geldi',
    'Ders Ücreti': 800
  },
  {
    'Tarih': '15.06.2026',
    'Ders Konusu': 'Tinkercad ile 3D Modelleme',
    'Yoklama': 'İzinli',
    'Ders Ücreti': 0
  },
  {
    'Tarih': '08.06.2026',
    'Ders Konusu': 'Algoritma Mantığı ve Akış Şemaları',
    'Yoklama': 'Gelmedi',
    'Ders Ücreti': 0
  }
];

// 1. Generate XLSX
const worksheet = XLSX.utils.json_to_sheet(data);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Ders Geçmişi Şablonu');
XLSX.writeFile(workbook, './ders_gecmisi_sablonu.xlsx');

// 2. Generate CSV
const csvContent = "Tarih,Ders Konusu,Yoklama,Ders Ücreti\n" +
  "29.06.2026,Python Programlama Giriş ve Değişkenler,Geldi,800\n" +
  "22.06.2026,Scratch ile İlk Oyun Tasarımı,Geldi,800\n" +
  "15.06.2026,Tinkercad ile 3D Modelleme,İzinli,0\n" +
  "08.06.2026,Algoritma Mantığı ve Akış Şemaları,Gelmedi,0\n";

fs.writeFileSync('./ders_gecmisi_sablonu.csv', csvContent, 'utf-8');

console.log('Şablon dosyaları başarıyla oluşturuldu!');
