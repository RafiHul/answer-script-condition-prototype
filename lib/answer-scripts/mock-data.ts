import type {
  AiMatchingPreset,
  AnswerScript,
  AnswerScriptSubCategory,
  MediaBankItem,
  PackageVariableDefinition,
  TriggerTemplateItem,
} from './types';

export const MOCK_SUB_CATEGORIES: AnswerScriptSubCategory[] = [
  { id: 1, title: 'Harga & Pembayaran' },
  { id: 2, title: 'Hotel & Akomodasi' },
  { id: 3, title: 'Jadwal Keberangkatan' },
  { id: 4, title: 'Persyaratan Dokumen' },
  { id: 5, title: 'Sapaan Awal' },
];

export const MOCK_PACKAGES = [
  { id: 'pkg-umroh-reguler', label: 'Umroh Reguler 9 Hari (Garuda)' },
  { id: 'pkg-umroh-plus-turki', label: 'Umroh Plus Turki 12 Hari' },
  { id: 'pkg-umroh-vip', label: 'Umroh VIP Bintang 5' },
];

export const MOCK_PACKAGE_VARIABLES: PackageVariableDefinition[] = [
  {
    key: 'panggilan',
    label: 'Panggilan',
    group: 'contact',
    sample: 'Bapak/Ibu',
  },
  {
    key: 'package.name',
    label: 'Nama Paket',
    group: 'package',
    sample: 'Umroh Reguler 9 Hari',
  },
  {
    key: 'package.price',
    label: 'Harga Mulai',
    group: 'package',
    sample: 'Rp 28.500.000',
  },
  {
    key: 'package.hotel_makkah',
    label: 'Hotel Makkah',
    group: 'package',
    sample: 'Swissotel Al Maqam',
  },
  {
    key: 'package.hotel_madinah',
    label: 'Hotel Madinah',
    group: 'package',
    sample: 'Pullman Zamzam Madinah',
  },
  {
    key: 'package.airline',
    label: 'Maskapai',
    group: 'package',
    sample: 'Garuda Indonesia',
  },
  {
    key: 'date.departure_date',
    label: 'Tanggal Berangkat',
    group: 'date',
    sample: '14 Januari 2027',
  },
  {
    key: 'date.remaining_seats',
    label: 'Sisa Seat',
    group: 'date',
    sample: '8 seat',
  },
];

export const MOCK_VARIABLE_SAMPLES: Record<string, string> =
  MOCK_PACKAGE_VARIABLES.reduce(
    (acc, item) => {
      acc[item.key] = item.sample;
      return acc;
    },
    {} as Record<string, string>
  );

export const MOCK_AI_PRESETS: AiMatchingPreset[] = [
  {
    id: 'greeting',
    label: 'Sapaan & Salam Pembuka',
    description: 'Cocok untuk pesan awal calon jamaah yang menyapa atau menanyakan info umum.',
    triggerInstruction:
      'Gunakan script ini ketika calon jamaah menyapa, mengucapkan salam, atau memulai percakapan pertama kali tanpa pertanyaan spesifik.',
    triggerSamples:
      'Assalamualaikum admin\nHalo kak, mau tanya info umroh\nSelamat pagi, masih ada paket umroh?',
  },
  {
    id: 'price',
    label: 'Tanya Harga & Cicilan',
    description: 'Menangkap pertanyaan seputar biaya paket, DP, atau skema pelunasan.',
    triggerInstruction:
      'Aktifkan jika user menanyakan harga paket, biaya total, DP booking seat, atau cara pembayaran.',
    triggerSamples:
      'Berapa harga paket ini?\nDP nya berapa kak?\nBisa cicil atau bayar bertahap?',
  },
  {
    id: 'hotel',
    label: 'Tanya Hotel & Jarak Masjid',
    description: 'Untuk pertanyaan fasilitas hotel Makkah/Madinah dan jarak ke Masjidil Haram/Nabawi.',
    triggerInstruction:
      'Gunakan saat user menanyakan nama hotel, bintang berapa, atau seberapa dekat ke masjid.',
    triggerSamples:
      'Hotelnya bintang berapa ya?\nJarak hotel ke Masjidil Haram dekat gak?\nPakai hotel apa di Madinah?',
  },
];

export const MOCK_TRIGGER_TEMPLATES: TriggerTemplateItem[] = [
  {
    id: 'tpl-1',
    title: 'Pertanyaan Harga Paket Umum',
    category: 'faq',
    samples:
      'Harga umroh berapa ya?\nBiaya paket reguler berapa?\nTotal biaya sampai berangkat berapa kak?',
  },
  {
    id: 'tpl-2',
    title: 'Objection Harga Terlalu Mahal',
    category: 'objection',
    samples:
      'Kok mahal ya?\nAda paket yang lebih murah gak?\nBisa kurang gak harganya?',
  },
  {
    id: 'tpl-3',
    title: 'Tanya Jadwal Keberangkatan Terdekat',
    category: 'faq',
    samples:
      'Keberangkatan terdekat kapan?\nBulan depan ada jadwal?\nSeat yang masih kosong tanggal berapa?',
  },
];

export const MOCK_MEDIA_BANK: MediaBankItem[] = [
  {
    id: 101,
    name: 'Brosur Umroh Reguler 2027',
    filename: 'brosur-umroh-reguler-2027.jpg',
    content_type: 'image/jpeg',
    byte_size: 482_120,
    url: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 102,
    name: 'Foto Hotel Swissotel Makkah',
    filename: 'swissotel-makkah.jpg',
    content_type: 'image/jpeg',
    byte_size: 356_900,
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 103,
    name: 'Itinerary Lengkap 9 Hari (PDF)',
    filename: 'itinerary-umroh-9-hari.pdf',
    content_type: 'application/pdf',
    byte_size: 1_240_000,
    url: '#mock-pdf-itinerary',
  },
];

export const INITIAL_MOCK_SCRIPTS: AnswerScript[] = [
  {
    id: 1,
    label: 'Info Harga & Fasilitas Paket Umroh',
    category: 'faq',
    answer_script_sub_category_id: 1,
    package_id: 'pkg-umroh-reguler',
    answer_script_folder_id: 1,
    hints: ['harga', 'biaya', 'dp', 'paket'],
    trigger_instruction:
      'Aktifkan ketika calon jamaah menanyakan rincian harga, DP, atau fasilitas utama paket yang sedang diminati.',
    trigger_samples:
      'Berapa harga paket umrohnya?\nBiaya DP berapa kak?\nSudah termasuk apa saja ya?',
    metadata: {},
    is_on: true,
    is_archived: false,
    delay_minutes: 1,
    is_shared: false,
    clone_count: 0,
    updated_at: '2026-12-24T08:30:00+07:00',
    blocks: [
      {
        _uid: 'block-uid-101',
        id: 101,
        block_type: 'text',
        position: 0,
        content:
          'Waalaikumsalam {{panggilan|titlecase}}, untuk paket *{{package.name}}* keberangkatan *{{date.departure_date}}* mulai dari *{{package.price}}* per jamaah ya.',
        metadata: {},
        media_bank_item_id: null,
        media_missing: false,
        media_url: '',
        media_filename: '',
        media_content_type: '',
        media_preview_url: '',
        _destroy: false,
      },
      {
        _uid: 'block-uid-102',
        id: 102,
        block_type: 'media',
        position: 1,
        content:
          'Berikut brosur resmi beserta detail hotel ({{package.hotel_makkah}} & {{package.hotel_madinah}}). Saat ini masih tersedia {{date.remaining_seats}}.',
        metadata: {},
        media_bank_item_id: 101,
        media_missing: false,
        media_url:
          'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80',
        media_filename: 'Brosur Umroh Reguler 2027',
        media_content_type: 'image/jpeg',
        media_preview_url: '',
        _destroy: false,
      },
      {
        _uid: 'block-uid-103',
        id: 103,
        block_type: 'text',
        position: 2,
        content:
          'Jika {{panggilan|lowercase}} berkenan, saya bisa bantu cek ketersediaan kamar sekamar berdua/bertiga/berempat. Mau berangkat berapa orang rencananya?',
        metadata: {},
        media_bank_item_id: null,
        media_missing: false,
        media_url: '',
        media_filename: '',
        media_content_type: '',
        media_preview_url: '',
        _destroy: false,
      },
    ],
  },
  {
    id: 2,
    label: 'Sapaan Pembuka Jamaah Baru',
    category: 'greeting',
    answer_script_sub_category_id: 5,
    package_id: '',
    answer_script_folder_id: 1,
    hints: ['assalamualaikum', 'halo', 'salam', 'info'],
    trigger_instruction:
      'Gunakan untuk menyapa calon jamaah yang baru pertama kali mengirim pesan salam atau sapaan umum.',
    trigger_samples:
      'Assalamualaikum\nHalo admin\nSelamat pagi kak',
    metadata: {},
    is_on: true,
    is_archived: false,
    delay_minutes: 0,
    is_shared: true,
    clone_count: 14,
    updated_at: '2026-12-23T15:10:00+07:00',
    blocks: [
      {
        _uid: 'block-uid-201',
        id: 201,
        block_type: 'text',
        position: 0,
        content:
          'Waalaikumsalam warahmatullahi wabarakatuh {{panggilan|titlecase}}. Selamat datang di layanan informasi Umroh Rayhar. Ada yang bisa kami bantu hari ini?',
        metadata: {},
        media_bank_item_id: null,
        media_missing: false,
        media_url: '',
        media_filename: '',
        media_content_type: '',
        media_preview_url: '',
        _destroy: false,
      },
    ],
  },
  {
    id: 3,
    label: 'Handle Objection: Harga Terlalu Mahal',
    category: 'objection',
    answer_script_sub_category_id: 1,
    package_id: 'pkg-umroh-reguler',
    answer_script_folder_id: 1,
    hints: ['mahal', 'diskon', 'promo', 'murah'],
    trigger_instruction:
      'Aktifkan jika calon jamaah merasa harga terlalu tinggi atau membandingkan dengan travel lain.',
    trigger_samples:
      'Kok mahal banget ya?\nBisa kurang lagi gak?\nTravel sebelah lebih murah kak',
    metadata: {},
    is_on: false,
    is_archived: false,
    delay_minutes: 2,
    is_shared: false,
    clone_count: 0,
    updated_at: '2026-12-22T11:00:00+07:00',
    blocks: [
      {
        _uid: 'block-uid-301',
        id: 301,
        block_type: 'text',
        position: 0,
        content:
          'Betul {{panggilan|lowercase}}, kami paham sekali pertimbangannya. Harga *{{package.price}}* sudah all-in maskapai *{{package.airline}}* direct tanpa transit dan hotel dekat pelataran masjid ({{package.hotel_makkah}}).',
        metadata: {},
        media_bank_item_id: null,
        media_missing: false,
        media_url: '',
        media_filename: '',
        media_content_type: '',
        media_preview_url: '',
        _destroy: false,
      },
    ],
  },
];
