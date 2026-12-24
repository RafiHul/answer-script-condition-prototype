import type {
  AiMatchingPreset,
  AnswerScript,
  AnswerScriptSubCategory,
  ConditionFieldOption,
  MediaBankItem,
  PackageVariableDefinition,
  TriggerTemplateItem,
} from './types';

export const MOCK_SUB_CATEGORIES: AnswerScriptSubCategory[] = [
  { id: 1, title: 'Harga & Pembayaran' },
  { id: 2, title: 'Hotel & Penginapan' },
  { id: 3, title: 'Jadual Penerbangan' },
  { id: 4, title: 'Keperluan Dokumen' },
  { id: 5, title: 'Sapaan Awal' },
];

export const MOCK_PACKAGES = [
  { id: 'pkg-umroh-reguler', label: 'Umrah Biasa 9 Hari (Malaysia Airlines)' },
  { id: 'pkg-umroh-plus-turki', label: 'Umrah Ziarah Turki 12 Hari' },
  { id: 'pkg-umroh-vip', label: 'Umrah VIP 5 Bintang' },
];

export const MOCK_PACKAGE_VARIABLES: PackageVariableDefinition[] = [
  {
    key: 'panggilan',
    label: 'Panggilan',
    group: 'contact',
    sample: 'Tuan/Puan',
  },
  {
    key: 'package.name',
    label: 'Nama Pakej',
    group: 'package',
    sample: 'Umrah Biasa 9 Hari',
  },
  {
    key: 'package.price',
    label: 'Harga Bermula',
    group: 'package',
    sample: 'RM 7,890',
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
    label: 'Syarikat Penerbangan',
    group: 'package',
    sample: 'Malaysia Airlines',
  },
  {
    key: 'date.departure_date',
    label: 'Tarikh Berlepas',
    group: 'date',
    sample: '14 Januari 2027',
  },
  {
    key: 'date.remaining_seats',
    label: 'Baki Kekosongan',
    group: 'date',
    sample: '8',
  },
];

export const CONDITION_FIELD_OPTIONS: ConditionFieldOption[] = [
  {
    key: 'contact.current_interest_id',
    label: 'Current Interest Package ID',
    group: 'contact',
    valueType: 'string',
    placeholder: 'pkg-umroh-reguler',
  },
  {
    key: 'contact.panggilan',
    label: 'Panggilan Kenalan',
    group: 'contact',
    valueType: 'string',
    placeholder: 'Tuan',
  },
  {
    key: 'contact.tags',
    label: 'Tag Kenalan',
    group: 'contact',
    valueType: 'string',
    placeholder: 'vip, alumni',
  },
  {
    key: 'package.id',
    label: 'Package ID',
    group: 'package',
    valueType: 'string',
    placeholder: 'reguler',
  },
  {
    key: 'package.name',
    label: 'Nama Pakej',
    group: 'package',
    valueType: 'string',
    placeholder: 'Umrah Biasa',
  },
  {
    key: 'date.remaining_seats',
    label: 'Baki Kekosongan Tarikh',
    group: 'date',
    valueType: 'number',
    placeholder: '10',
  },
  {
    key: 'message.text',
    label: 'Teks Mesej Masuk',
    group: 'message',
    valueType: 'string',
    placeholder: 'ansuran',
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
    description:
      'Sesuai untuk mesej awal bakal jemaah yang memberi salam atau bertanya maklumat umum.',
    triggerInstruction:
      'Gunakan skrip ini apabila bakal jemaah menyapa, memberi salam, atau memulakan perbualan buat kali pertama tanpa soalan khusus.',
    triggerSamples:
      'Assalamualaikum admin\nSalam, nak tanya pakej umrah\nSelamat pagi, ada pakej umrah lagi?',
  },
  {
    id: 'price',
    label: 'Tanya Harga & Deposit',
    description:
      'Mengesan soalan berkaitan harga pakej, deposit pendaftaran, atau bayaran berperingkat.',
    triggerInstruction:
      'Aktifkan jika pengguna bertanya tentang harga pakej, jumlah bayaran, deposit tempahan, atau kaedah pembayaran.',
    triggerSamples:
      'Berapa harga pakej ini?\nDeposit berapa ya?\nBoleh bayar secara ansuran ke?',
  },
  {
    id: 'hotel',
    label: 'Tanya Hotel & Jarak Masjid',
    description:
      'Untuk soalan mengenai kemudahan hotel di Makkah/Madinah dan jarak ke Masjidil Haram/Nabawi.',
    triggerInstruction:
      'Gunakan apabila pengguna bertanya nama hotel, taraf bintang, atau jarak hotel ke masjid.',
    triggerSamples:
      'Hotel berapa bintang ya?\nJarak hotel ke Masjidil Haram dekat tak?\nDi Madinah menginap hotel mana?',
  },
];

export const MOCK_TRIGGER_TEMPLATES: TriggerTemplateItem[] = [
  {
    id: 'tpl-1',
    title: 'Soalan Harga Pakej Umum',
    category: 'faq',
    samples:
      'Harga umrah berapa ya?\nKos pakej biasa berapa?\nJumlah penuh sampai berlepas berapa?',
  },
  {
    id: 'tpl-2',
    title: 'Bantahan Harga Agak Tinggi',
    category: 'objection',
    samples:
      'Agak mahal juga ya?\nAda pakej yang lebih jimat tak?\nBoleh kurang lagi ke harganya?',
  },
  {
    id: 'tpl-3',
    title: 'Tanya Tarikh Berlepas Terdekat',
    category: 'faq',
    samples:
      'Penerbangan terdekat bila?\nBulan depan ada jadual?\nKekosongan yang ada tarikh bila ya?',
  },
];

export const MOCK_MEDIA_BANK: MediaBankItem[] = [
  {
    id: 101,
    name: 'Risalah Umrah Biasa 2027',
    filename: 'risalah-umrah-biasa-2027.jpg',
    content_type: 'image/jpeg',
    byte_size: 482_120,
    url: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 102,
    name: 'Gambar Hotel Swissotel Makkah',
    filename: 'swissotel-makkah.jpg',
    content_type: 'image/jpeg',
    byte_size: 356_900,
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 103,
    name: 'Atur Cara Lengkap 9 Hari (PDF)',
    filename: 'atur-cara-umrah-9-hari.pdf',
    content_type: 'application/pdf',
    byte_size: 1_240_000,
    url: '#mock-pdf-itinerary',
  },
];

export const INITIAL_MOCK_SCRIPTS: AnswerScript[] = [
  {
    id: 1,
    label: 'Maklumat Harga & Semakan Kekosongan (If/Else)',
    category: 'faq',
    answer_script_sub_category_id: 1,
    package_id: 'pkg-umroh-reguler',
    answer_script_folder_id: 1,
    hints: ['harga', 'kos', 'deposit', 'pakej'],
    trigger_instruction:
      'Aktifkan apabila bakal jemaah bertanyakan butiran harga atau kekosongan tempat bagi pakej umrah.',
    trigger_samples:
      'Berapa harga pakej umrahnya?\nDeposit berapa ya?\nMasih ada kekosongan tempat?',
    metadata: {},
    is_on: true,
    is_archived: false,
    delay_minutes: 1,
    is_shared: false,
    clone_count: 0,
    updated_at: '2026-12-24T08:30:00+07:00',
    blocks: [
      {
        _uid: 'block-uid-100',
        id: 100,
        block_type: 'condition',
        position: 0,
        content: '',
        metadata: {
          parent_uid: 'trigger',
          branch: 'next',
          condition: {
            label: 'Sudah pilih pakej & tempat terhad?',
            logic: 'AND',
            rules: [
              {
                id: 'rule-1',
                field: 'contact.current_interest_id',
                operator: 'is_not_empty',
                value: '',
              },
              {
                id: 'rule-2',
                field: 'date.remaining_seats',
                operator: 'lt',
                value: '10',
              },
            ],
          },
        },
        media_bank_item_id: null,
        media_missing: false,
        media_url: '',
        media_filename: '',
        media_content_type: '',
        media_preview_url: '',
        _destroy: false,
      },
      {
        _uid: 'block-uid-101',
        id: 101,
        block_type: 'text',
        position: 1,
        content:
          'Waalaikumsalam {{panggilan|titlecase}}, untuk pakej *{{package.name}}* tarikh berlepas *{{date.departure_date}}* bermula dari *{{package.price}}*. Buat masa ini baki kekosongan tinggal *{{date.remaining_seats}} tempat* sahaja, jom tempah sebelum penuh!',
        metadata: {
          parent_uid: 'block-uid-100',
          branch: 'true',
        },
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
        position: 2,
        content:
          'Berikut ialah risalah rasmi berserta maklumat hotel ({{package.hotel_makkah}} & {{package.hotel_madinah}}).',
        metadata: {
          parent_uid: 'block-uid-101',
          branch: 'next',
        },
        media_bank_item_id: 101,
        media_missing: false,
        media_url:
          'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80',
        media_filename: 'Risalah Umrah Biasa 2027',
        media_content_type: 'image/jpeg',
        media_preview_url: '',
        _destroy: false,
      },
      {
        _uid: 'block-uid-103',
        id: 103,
        block_type: 'text',
        position: 3,
        content:
          'Waalaikumsalam {{panggilan|titlecase}}, kami mempunyai beberapa pilihan pakej bermula dari Umrah Biasa 9 Hari hingga Umrah Ziarah Turki. Boleh kongsikan cadangan bulan berlepas supaya kami dapat berikan butiran harga yang paling sesuai?',
        metadata: {
          parent_uid: 'block-uid-100',
          branch: 'false',
        },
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
    label: 'Sapaan Pembuka Jemaah Baharu',
    category: 'greeting',
    answer_script_sub_category_id: 5,
    package_id: '',
    answer_script_folder_id: 1,
    hints: ['assalamualaikum', 'salam', 'hai', 'info'],
    trigger_instruction:
      'Gunakan untuk menyapa bakal jemaah yang baru pertama kali menghantar mesej salam atau sapaan umum.',
    trigger_samples:
      'Assalamualaikum\nHai admin\nSelamat pagi',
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
          'Waalaikumsalam warahmatullahi wabarakatuh {{panggilan|titlecase}}. Selamat datang ke khidmat maklumat Umrah Rayhar. Ada apa yang boleh kami bantu hari ini?',
        metadata: {
          parent_uid: 'trigger',
          branch: 'next',
        },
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
