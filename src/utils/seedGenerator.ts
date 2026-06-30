/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, LessonRecord } from '../types';

// Extensive list of lesson topics per technology to make the generated histories look realistic and detailed
export const TECH_TOPIC_MAP: Record<string, string[]> = {
  'SMALL BASIC': [
    "Small Basic - Kodlamaya Giriş ve Algoritma Temelleri",
    "Small Basic - Değişken Tanımlama ve Matematiksel Operatörler",
    "Small Basic - Konsol Girdileri (TextWindow.Read) ve Veri Girişi",
    "Small Basic - Koşul Yapıları (If-Else) ve Karar Mekizmaları",
    "Small Basic - Mantıksal Operatörler (And, Or) ve Karşılaştırmalar",
    "Small Basic - Döngüler (For-While) ve Tekrarlı İşlemler",
    "Small Basic - Grafik Penceresi (GraphicsWindow) Çizimleri",
    "Small Basic - Şekillerle (Shapes) İnteraktif Görsel Tasarımlar",
    "Small Basic - Metotlar (Subroutines) ve Kod Modülerliği",
    "Small Basic - Rastgele Sayı Üretimi ve Tahmin Oyunu Projesi",
    "Small Basic - Metin İşlemleri (Text) ve Karakter Manipülasyonları",
    "Small Basic - Temel Dizi (Array) Tanımlama ve Kullanımı",
    "Small Basic - Klavyeden ve Fareden Olay (Event) Yakalama",
    "Small Basic - Zamanlayıcı (Timer) Kullanımı ve Saat Uygulaması",
    "Small Basic - Mini Oyun Geliştirme: Nesne Yakalama",
    "Small Basic - Dosya Okuma/Yazma ve Basit Veritabanı Mantığı",
    "Small Basic - Algoritma Uygulama Pratiği ve Problem Çözme #1",
    "Small Basic - Algoritma Uygulama Pratiği ve Problem Çözme #2",
    "Small Basic - Dönem Sonu Entegrasyon Projesi Tasarımı",
    "Small Basic - Genel Değerlendirme ve Kod Sunumu"
  ],
  'PYTHON': [
    "Python - Giriş, Kurulum ve Temel Sözdizimi",
    "Python - Değişkenler, Veri Tipleri (String, Integer, Float)",
    "Python - Tip Dönüşümleri ve Kullanıcı Girdisi (input)",
    "Python - Karşılaştırma Operatörleri ve If-Elif-Else Bloku",
    "Python - Liste (List) Yapıları, Metotları ve Eleman Ekleme",
    "Python - Demetler (Tuple) ve Sözlükler (Dictionary) ile Veri Saklama",
    "Python - For ve While Döngüleri ile Algoritma Alıştırmaları",
    "Python - Döngü Kontrolleri (Break, Continue, Pass)",
    "Python - Fonksiyon Tanımlama, Parametreler ve Return İfadesi",
    "Python - Dahili Fonksiyonlar ve Lambda İfadeleri",
    "Python - Yerel ve Global Değişkenler (Scope Mantığı)",
    "Python - Temel Hata Yönetimi (Try-Except-Finally Bloku)",
    "Python - Dosya Okuma/Yazma İşlemleri (File I/O)",
    "Python - String Manipülasyonları ve Hazır Metotlar",
    "Python - Matematik (math) ve Rastgele Sayı (random) Kütüphaneleri",
    "Python - Zaman ve Tarih (datetime, time) Modülleri Kullanımı",
    "Python - Nesne Yönelimli Programlama (OOP) - Sınıflar ve Nesneler",
    "Python - OOP: Kalıtım (Inheritance) ve Kapsülleme (Encapsulation)",
    "Python - Turtle Modülü ile Temel Grafik Tasarımı",
    "Python - Turtle Modülü ile Fraktal ve Geometrik Desenler",
    "Python - Mini Proje: Adam Asmaca / Sayı Tahmin Oyunu",
    "Python - Veri Analizine Giriş: NumPy ve Pandas Giriş",
    "Python - Matplotlib ile Basit Grafik Çizimi ve Veri Görselleştirme",
    "Python - Problem Çözme ve Algoritmik Soru Çözümleri #1",
    "Python - Problem Çözme ve Algoritmik Soru Çözümleri #2",
    "Python - Proje Geliştirme: Komut Satırı Veritabanı Uygulaması"
  ],
  'C#': [
    "C# - .NET Platformu ve C# Programlama Dilinin Temelleri",
    "C# - Değişkenler, Değer ve Referans Tipleri (Value & Reference)",
    "C# - Tür Dönüşümleri (implicit, explicit) ve Convert Sınıfı",
    "C# - Koşul İfadeleri (If-Else) ve Switch-Case Yapısı",
    "C# - Döngüler: For, While, Do-While ve Foreach Kullanımı",
    "C# - Döngü Alıştırmaları ve Karar Yapıları Kombinasyonları",
    "C# - Tek Boyutlu Diziler (Arrays) ve Dizi Metotları",
    "C# - Çok Boyutlu Diziler (Multidimensional Arrays) ve Matrisler",
    "C# - Metot Tanımlama, Geri Dönüş Tipleri ve Aşırı Yükleme (Overloading)",
    "C# - Metot Parametreleri (ref, out) ve İleri Metot Teknikleri",
    "C# - Nesne Yönelimli Programlama (OOP) - Sınıflar ve Kurucular",
    "C# - OOP: Erişim Belirleyiciler (Public, Private, Protected)",
    "C# - OOP: Kalıtım (Inheritance) ve Base Anahtar Kelimesi",
    "C# - OOP: Çok Biçimlilik (Polymorphism) ve Sanal Metotlar",
    "C# - Arayüzler (Interfaces) ve Soyut Sınıflar (Abstract Classes)",
    "C# - Koleksiyonlar (List<T>, Dictionary<K,V>) ile Çalışmak",
    "C# - Windows Form Uygulamalarına Giriş ve Görsel Nesneler",
    "C# - Windows Form: Event-Driven Programlama ve Buton Olayları",
    "C# - Windows Form: TextBox, Label, CheckBox, RadioButton Kontrolleri",
    "C# - Windows Form: ListBox, ComboBox ve Veri Listeleme",
    "C# - Mini Proje: Gelişmiş Hesap Makinesi Tasarımı",
    "C# - Mini Proje: Öğrenci Not Takip Sistemi (Görsel Arayüz)",
    "C# - Hata Yakalama (Exception Handling) ve Debugging Teknikleri",
    "C# - Dosya Sistemi (System.IO) ile Klasör/Dosya Yönetimi"
  ],
  'TINKERCAD': [
    "Tinkercad - 3D Tasarıma Giriş ve Arayüz Kontrolü",
    "Tinkercad - Çalışma Düzlemi Üzerinde Şekillerle Gezinme ve Taşıma",
    "Tinkercad - Temel Geometrik Şekillerin Boyutlandırılması ve Dönüşümleri",
    "Tinkercad - Şekilleri Gruplama (Group) ve Gruptan Çıkarma (Ungroup)",
    "Tinkercad - Hizalama (Align) ve Aynalama (Mirror) Araçları Kullanımı",
    "Tinkercad - Katı Şekiller ve Delik (Hole) Mantığı ile Tasarım Yapma",
    "Tinkercad - Özel Cetvel (Ruler) Kullanımı ve Milimetrik Hassas Ölçümler",
    "Tinkercad - Günlük Hayattan Bir Nesneyi Modelleme (Örn: Kahve Bardağı)",
    "Tinkercad - Çoklu Şekillerle Karmaşık Nesne Tasarımı (Örn: Anahtarlık)",
    "Tinkercad - 3D Mimari Modelleme: Temel Seviye Ev Tasarımı",
    "Tinkercad - SVG İçe Aktarma (Import) ve 2B Logoyu 3B'ye Dönüştürme",
    "Tinkercad - LEGO ve Minecraft Blok Modu ile Tasarım Dönüşümleri",
    "Tinkercad - Tinkercad Circuits: Breadboard ve Temel Devre Mantığı",
    "Tinkercad - Tinkercad Circuits: LED, Direnç ve Pil Bağlantıları",
    "Tinkercad - Kod Blokları (Codeblocks) ile Programatik 3D Tasarım",
    "Tinkercad - Gelişmiş Proje Çalışması ve 3B Yazıcıya Hazırlık Süreci"
  ],
  'BLENDER': [
    "Blender - 3B Grafik Dünyası, Arayüz Tanıtımı ve Temel Kısayollar",
    "Blender - Nesne Modları (Object Mode vs Edit Mode) ve Seçim Araçları",
    "Blender - Dönüşüm Araçları: Move (Taşıma), Rotate (Döndürme), Scale (Boyutlandırma)",
    "Blender - Ekstrüzyon (Extrude), Inset (İçe Çökertme) ve Bevel (Eğim) İşlemleri",
    "Blender - Loop Cut ve Slide ile İnce Poligon Düzenlemeleri",
    "Blender - Temel Modelleme: Kupa Bardak Modelleme Çalışması",
    "Blender - Temel Modelleme: Oda / Mobilya Modelleme Çalışması",
    "Blender - Subsurf (Subdivision Surface) Modifikatörü ve Smooth Shading",
    "Blender - Yaygın Modifikatörler: Mirror, Array, Solidify, Boolean",
    "Blender - Materyallere Giriş: Renklendirme, Roughness ve Metallic Ayarları",
    "Blender - UV Mapping Mantığı ve Temel Doku (Texture) Kaplama",
    "Blender - Hazır Prosedürel Dokuların Shading Panelinde Kullanımı",
    "Blender - Işıklandırma (Lighting) Çeşitleri: Point, Sun, Spot, Area",
    "Blender - Kamera Ayarları, Bakış Açıları ve Odaklanma",
    "Blender - Cycles ve Eevee Render Motorları ile Çıktı Alma Ayarları",
    "Blender - Temel Animasyon Yapısı, Timeline ve Keyframe Mantığı",
    "Blender - Proje Çalışması: Karakter Modelleme Temelleri"
  ],
  'KODU GAME LAB': [
    "Kodu - 3D Oyun Geliştirme Dünyası ve Kodu Arayüzü",
    "Kodu - Arazi Fırçaları ile Dağlar, Vadiler ve Su Oluşturma",
    "Kodu - Karakter Ekleme ve Temel Hareket Kodlaması (When-Do Mantığı)",
    "Kodu - Nesne Algılama, Çarpışma ve Etkileşim Kodları",
    "Kodu - Skor Tablosu (Score), Can Sistemi (Health) ve Koşul Blokları",
    "Kodu - Kamera Ayarları ve Farklı Kamera Açıları Tasarlama",
    "Kodu - Düşman Karakterler ve Yapay Zeka Devriye Rotası Oluşturma",
    "Kodu - Seviye Geçişleri ve Çoklu Sahne Tasarımı (Level Design)",
    "Kodu - Kendi Oyununu Tasarlama: Labirentten Kaçış Projesi",
    "Kodu - Proje Çalışması: Madeni Para Toplama ve Yarış Oyunu",
    "Kodu - Oyun Kuralları, Kazanma ve Kaybetme Senaryoları",
    "Kodu - Gelişmiş Programlama Alıştırmaları ve Mantıksal Hata Çözümü"
  ],
  'SCRATCH': [
    "Scratch - Algoritmik Düşünceye Giriş ve Scratch Arayüz Tanıtımı",
    "Scratch - Sahne Tasarımı, Koordinat Sistemi ve Kukla Yönetimi",
    "Scratch - Hareket ve Görünüm Blokları ile Karakter Kontrolü",
    "Scratch - Olaylar (Events) ve Haber Salma (Broadcast) Blokları",
    "Scratch - Kontrol Blokları (Sürekli, Eğer-İse) ve Döngü Temelleri",
    "Scratch - Algılama Blokları ile İnteraktif Fare/Klavye Kontrolü",
    "Scratch - Değişkenler (Variables) ile Skor, Zaman ve Can Hesapları",
    "Scratch - Sesler, Müzik Entegrasyonu ve Kostüm Animasyonları",
    "Scratch - Operatörler, Matematiksel İşlemler ve Mantıksal Koşullar",
    "Scratch - Mini Proje: Balon Patlatma Oyunu Tasarımı",
    "Scratch - Kendi Bloklarımı Oluşturma (Fonksiyon Mantığına Geçiş)",
    "Scratch - Kalem (Pen) Blokları ile Geometrik Çizimler",
    "Scratch - Proje Geliştirme: Platform Macera Oyunu #1",
    "Scratch - Proje Geliştirme: Platform Macera Oyunu #2",
    "Scratch - Kod İyileştirme (Refactoring) ve Oyun Lansmanı"
  ],
  'MICROBIT': [
    "Microbit - Fiziksel Programlamaya Giriş ve Kart Donanımı",
    "Microbit - LED Matris Ekran Kullanımı ve Animasyonlu İfadeler",
    "Microbit - Butonlar (A, B, A+B) ile İnteraktif Giriş Kontrolü",
    "Microbit - Radyo İletişimi ile Kartlar Arası Mesajlaşma",
    "Microbit - Dahili İvmeölçer (Sallama Olayı) ve Adım Sayar Yapımı",
    "Microbit - Pusula Sensörü ile Yön Bulma ve Derece Hesapları",
    "Microbit - Sıcaklık ve Işık Seviyesi Ölçen Akıllı İstasyon Projesi"
  ],
  'MAKEY MAKEY': [
    "Makey Makey - İletkenlik Deneyleri ve Devre Tamamlama Mantığı",
    "Makey Makey - Meyveler ve İletken Nesnelerle Piyano Yapımı",
    "Makey Makey - Scratch ve Makey Makey Entegrasyonlu Oyun Tasarımı",
    "Makey Makey - Karton ve Alüminyum Folyo ile Oyun Konsolu Yapımı"
  ],
  'ARDUINO': [
    "Arduino - Mikrodenetleyiciler, Robotik Kodlama ve Kart Donanımı",
    "Arduino - Breadboard Kullanımı ve Temel LED Yakma Söndürme (Blink)",
    "Arduino - Seri Haberleşme (Serial Monitor) ile Veri Okuma ve Hata Ayıklama",
    "Arduino - Buton ile LED Kontrolü ve Pull-up/Pull-down Dirençler",
    "Arduino - Analog ve Dijital Giriş/Çıkış Farkları ve Sinyal Kontrolü",
    "Arduino - PWM Sinyali ile LED Parlaklığı Ayarlama (Fade Uygulaması)",
    "Arduino - LDR Işık Sensörü ile Otomatik Gece Lambası Yapımı",
    "Arduino - Buzzer Kullanımı ve Melodi Çalma Alıştırmaları",
    "Arduino - Servo Motor Kontrolü ve Potansiyometre ile Pozisyonlama",
    "Arduino - Mesafe Sensörü (HC-SR04) ile Park Sensörü Uygulaması",
    "Arduino - RGB LED ile Renk Karışımları Oluşturma",
    "Arduino - 7 Segment Display ile Sayıcı (Counter) Yapımı",
    "Arduino - LCD Ekran Kullanımı ve Sensör Verilerini Ekrana Yazma",
    "Arduino - Isı ve Nem Sensörü (DHT11) ile Akıllı Oda Projesi"
  ],
  'HTML/CSS': [
    "Web Geliştirme - HTML Etiket Yapısı, Başlıklar, Paragraflar ve Linkler",
    "Web Geliştirme - HTML Tablolar, Formlar, Girdi Alanları ve Listeler",
    "Web Geliştirme - CSS'e Giriş: Seçiciler, Renkler ve Yazı Tipleri Ayarlama",
    "CSS - Kutu Modeli (Box Model): Margin, Padding, Border ve Boyutlar",
    "CSS - Grid ve Flexbox Sistemleri ile Responsive Sayfa Tasarımı",
    "CSS - Konumlandırma (Positioning): Static, Relative, Absolute, Fixed",
    "CSS - Animasyonlar, Geçişler (Transitions) ve Transform Efektleri",
    "CSS - Medya Sorguları (Media Queries) ile Mobil Uyumlu Tasarım",
    "Web Projesi - Kendi Kişisel Tanıtım Web Sayfanı Kodlama #1",
    "Web Projesi - Kendi Kişisel Tanıtım Web Sayfanı Kodlama #2"
  ],
  'SWEET HOME 3D': [
    "Sweet Home 3D - 2B Mimari Kat Planı Çizimi ve Duvar Oluşturma",
    "Sweet Home 3D - Kapı, Pencere Ekleme ve Boyutlandırma Ayarları",
    "Sweet Home 3D - Zemin ve Duvar Dokularını (Textures) Özelleştirme",
    "Sweet Home 3D - Mobilya, Beyaz Eşya ve Aydınlatma Elemanları Yerleşimi",
    "Sweet Home 3D - Çok Katlı Ev Planlama ve Merdiven Entegrasyonu",
    "Sweet Home 3D - Sanal Gezinti (3D Görüntüleme) ve Kamera Açıları",
    "Sweet Home 3D - Fotoğraf ve Video Render Çıktıları Alma Teknikleri"
  ],
  'JAVASCRIPT': [
    "JavaScript - Web Tarayıcısı Çalışma Mantığı ve JS Giriş",
    "JavaScript - Değişken Tanımlama (var, let, const) ve Veri Tipleri",
    "JavaScript - Aritmetik ve Mantıksal Operatörler",
    "JavaScript - Karar Yapıları (If-Else) ve Switch-Case",
    "JavaScript - Fonksiyonlar (Functions) ve Parametrik Programlama",
    "JavaScript - Diziler (Arrays) ve Sık Kullanılan Dizi Metotları",
    "JavaScript - Döngüler: For, While, map, filter, reduce",
    "JavaScript - DOM (Document Object Model) Tanıtımı ve Seçiciler",
    "JavaScript - DOM Manipülasyonu ile Sayfa İçeriklerini Dinamik Değiştirme",
    "JavaScript - Event Listeners (Olay Dinleyiciler) ve Kullanıcı Etkileşimi",
    "JavaScript - Form Kontrolleri ve Veri Doğrulama (Validation)",
    "JavaScript - Tarayıcı Depolama Alanı (localStorage) Kullanımı",
    "JavaScript - Mini Proje: Yapılacaklar (Todo) Listesi Uygulaması",
    "JavaScript - Sayısal Metotlar ve Matematik Sınıfı Uygulamaları"
  ],
  'UNITY': [
    "Unity - Oyun Motoru Kurulumu, Editör Arayüzü ve Pencereler",
    "Unity - Sahneler (Scenes), GameObjects ve Bileşen (Component) Yapısı",
    "Unity - Rigidbody ve Collider ile Fizik Motoru Temelleri",
    "Unity - C# Script Oluşturma ve GameObject'lere Atama",
    "Unity - C# Script ile Karakter Hareketi ve Klavye Girdileri (Input)",
    "Unity - Kameranın Karakteri Takip Etmesi (Camera Follow Script)",
    "Unity - Prefab Yapısı ve Dinamik Nesne Oluşturma (Instantiate)",
    "Unity - Tetikleyiciler (Triggers) ve Çarpışma (Collision) Algılama",
    "Unity - UI Canvas: Skor Ekranı, Can Barı ve Başlangıç/Bitiş Menüsü",
    "Unity - Ses Entegrasyonu (AudioSource, AudioListener) ve Efektler",
    "Unity - 2D ve 3D Oyun Fizikleri Arasındaki Farklar",
    "Unity - Proje Geliştirme: Sonsuz Koşu (Endless Runner) Oyunu"
  ]
};

// Turkish days mapping to javascript standard day index
const DAY_MAP: Record<string, number> = {
  'PAZARTESİ': 1,
  'SALI': 2,
  'ÇARŞAMBA': 3,
  'PERŞEMBE': 4,
  'CUMA': 5,
  'CUMARTESİ': 6,
  'PAZAR': 0
};

/**
 * Finds the most recent occurrence of a given Turkish day of the week, starting backwards from the reference date.
 */
const getMostRecentDayDate = (targetDayName: string, refDate: Date): Date => {
  const targetDayIndex = DAY_MAP[targetDayName.toUpperCase()] ?? 1; // Default to Monday if not matching
  const resultDate = new Date(refDate);
  resultDate.setHours(12, 0, 0, 0); // avoid timezone offsets causing date shift
  while (resultDate.getDay() !== targetDayIndex) {
    resultDate.setDate(resultDate.getDate() - 1);
  }
  return resultDate;
};

/**
 * Generates beautiful, complete weekly lesson history records for a student if they have empty or missing history,
 * guaranteeing their totalHours and totalEarnings sum up perfectly to their static parameters.
 */
export function generateInitialLessonHistory(student: Student): Student {
  // If student already has history records, don't overwrite them
  if (student.lessonHistory && student.lessonHistory.length > 0) {
    return student;
  }

  const totalLessons = Math.floor(student.totalHours);
  if (totalLessons <= 0) {
    return { ...student, lessonHistory: [] };
  }

  // Generate topics lists
  let combinedTopics: string[] = [];
  student.technologies.forEach(tech => {
    const techTopics = TECH_TOPIC_MAP[tech.toUpperCase()] || [];
    combinedTopics = [...combinedTopics, ...techTopics];
  });

  if (combinedTopics.length === 0) {
    combinedTopics = [
      "Bireysel STEM ders çalışması ve proje geliştirme",
      "Algoritmik mantık uygulaması ve konu pekiştirme",
      "Uygulamalı problem çözme ve kod yazım pratiği"
    ];
  }

  const history: LessonRecord[] = [];
  
  // Distribute earnings perfectly across lessons
  const baseFee = Math.floor(student.totalEarnings / totalLessons);
  const remainder = student.totalEarnings % totalLessons;

  // Find the start date going backwards week-by-week
  const dayName = student.day && student.day !== '-' ? student.day : 'PAZARTESİ';
  let currentDate = getMostRecentDayDate(dayName, new Date());

  for (let i = 0; i < totalLessons; i++) {
    const recordId = `seed-${student.id}-${i}-${Date.now()}`;
    
    // Distribute remainder among first few lessons so sum is exactly totalEarnings
    const fee = i < remainder ? (baseFee + 1) : baseFee;
    
    // Choose appropriate topic index based on chronological order (oldest to newest)
    const chronologicalIndex = totalLessons - 1 - i;
    const topicIndex = chronologicalIndex % combinedTopics.length;
    const topic = combinedTopics[topicIndex];
    const cycle = Math.floor(chronologicalIndex / combinedTopics.length);
    const note = cycle > 0 ? `${topic} (Seans #${cycle + 1})` : topic;

    // Build ISO Date string (YYYY-MM-DD)
    const yyyy = currentDate.getFullYear();
    const mm = String(currentDate.getMonth() + 1).padStart(2, '0');
    const dd = String(currentDate.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    let isPaid = true; // Mark all lessons as paid initially as requested by the user (payment completed)

    history.push({
      id: recordId,
      date: dateStr,
      status: 'present',
      fee: fee,
      note: note,
      isPaid: isPaid
    });

    // Go back 1 week
    const prevDate = new Date(currentDate);
    prevDate.setDate(currentDate.getDate() - 7);
    currentDate = prevDate;
  }

  // Sort history with most recent date first
  history.sort((a, b) => b.date.localeCompare(a.date));

  // Determine attendance status as the status of the most recent record, which is index 0
  const attendanceStatus = history[0] ? history[0].status : '';

  return {
    ...student,
    lessonHistory: history,
    attendanceStatus: attendanceStatus
  };
}

/**
 * Maps and generates histories for a whole list of students.
 */
export function generateAllInitialLessonHistories(studentsList: Student[]): Student[] {
  return studentsList.map(student => generateInitialLessonHistory(student));
}
