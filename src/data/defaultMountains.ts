import type { CatalogSettings, Mountain, PhotoSlot, WeatherMood } from '../types/catalog';

export const DEFAULT_CATALOG_SETTINGS: CatalogSettings = {
  title: 'Jejak Puncak',
  tagline: 'Arsip momen lucu, cuaca tak terduga, dan cerita di balik 22 gunung yang pernah didaki.',
  introNote:
    'Semuanya bermula dari Gunung Bismo. Dalam satu pendakian pertama itu saya merasakan hujan deras, panas menyengat, langit cerah mendadak, hingga lautan awan yang bikin jatuh cinta pada gunung. Setelah itu langkah terus berlanjut dari satu puncak ke puncak berikutnya.',
  seeded: false,
  isPublic: true,
  ownerId: 'local-template',
};

interface SeedMountainSpec {
  id: string;
  name: string;
  subtitle: string;
  elevation: number;
  region: string;
  isOrigin?: boolean;
  storySummary: string;
  funnyHighlight: string;
  weatherTags: WeatherMood[];
  coverImageUrl: string;
  accentHue: string;
  hikeDate: string;
  slots: Array<{
    title: string;
    caption: string;
    weatherMood: WeatherMood;
    imageUrl?: string;
  }>;
}

const SPECS: SeedMountainSpec[] = [
  {
    id: 'bismo',
    name: 'Gunung Bismo',
    subtitle: 'Pendakian pertama yang mengubah segalanya',
    elevation: 2365,
    region: 'Wonosobo, Jawa Tengah',
    isOrigin: true,
    storySummary:
      'Awal mula kecintaan saya pada pendakian. Di Gunung Bismo, dalam satu trip pertama saya langsung dikasih paket lengkap oleh alam: hujan yang bikin panik, panas terik yang bikin lemas, langit tiba-tiba cerah, sampai lautan awan di pagi hari.',
    funnyHighlight:
      'Tulis momen paling lucu di pendakian pertama Bismo — misalnya ekspresi pertama kali kena hujan di jalur atau kalap masak mie di tenda.',
    weatherTags: ['Hujan', 'Panas', 'Cerah', 'Lautan Awan'],
    coverImageUrl: '/src/assets/images/bismo_sea_of_clouds_1797771606105.jpg',
    accentHue: '#E5A93B',
    hikeDate: 'Pendakian Pertama',
    slots: [
      {
        title: 'Lautan Awan Pagi',
        caption: 'Momen pertama kali melihat lautan awan terhampar luas dari punggungan Bismo — titik balik yang bikin langsung suka mendaki.',
        weatherMood: 'Lautan Awan',
        imageUrl: '/src/assets/images/bismo_sea_of_clouds_1797771606105.jpg',
      },
      {
        title: 'Dari Hujan ke Cahaya Cerah',
        caption: 'Baru saja basah kuyup kena hujan dan kabut, tidak lama kemudian langit terbuka cerah dan jalur langsung berkilau kena matahari.',
        weatherMood: 'Hujan',
        imageUrl: '/src/assets/images/bismo_rain_to_sun_1797771608425.jpg',
      },
      {
        title: 'Panas di Tengah Tanjakan',
        caption: 'Slot template — unggah foto muka kepanasan atau momen istirahat paling dramatis saat cuaca terik.',
        weatherMood: 'Panas',
      },
      {
        title: 'Langit Cerah Tanpa Ampun',
        caption: 'Slot template — masukkan foto pemandangan paling jernih dari puncak Bismo.',
        weatherMood: 'Cerah',
      },
      {
        title: 'Momen Lucu di Basecamp & Tenda',
        caption: 'Slot template — dokumentasi tingkah random selama trip perdana di Bismo.',
        weatherMood: 'Momen Lucu',
      },
      {
        title: 'Catatan Tambahan Bismo',
        caption: 'Slot template — bebas tambah atau kurangi jumlah foto sesuai koleksimu.',
        weatherMood: 'Momen Lucu',
      },
    ],
  },
  {
    id: 'slamet',
    name: 'Gunung Slamet',
    subtitle: 'Atap Jawa Tengah dan jalur pasir yang tak ada habisnya',
    elevation: 3428,
    region: 'Pemalang / Banyumas / Tegal',
    storySummary:
      'Masuk dari Bismo ke gunung tertinggi di Jawa Tengah. Tanjakan panjang dan medan bebatuan vulkanik di puncak selalu menyimpan cerita perjuangan sekaligus tawa di antara napas yang tersengal.',
    funnyHighlight: 'Tambahkan cerita lucu saat summit attack atau ketika kerikil masuk sepatu berkali-kali.',
    weatherTags: ['Kabut', 'Sunrise', 'Momen Lucu'],
    coverImageUrl: '/src/assets/images/slamet_volcano_ridge_1797771607418.jpg',
    accentHue: '#D97757',
    hikeDate: 'Belum diisi',
    slots: [
      {
        title: 'Jalur Puncak Slamet',
        caption: 'Foto pembuka Gunung Slamet. Kamu bisa mengganti dengan fotomu sendiri kapan saja.',
        weatherMood: 'Sunrise',
        imageUrl: '/src/assets/images/slamet_volcano_ridge_1797771607418.jpg',
      },
      { title: 'Drama Pos Terakhir', caption: 'Slot template — masukkan foto kocak sebelum atau sesudah summit.', weatherMood: 'Momen Lucu' },
      { title: 'Pose di Puncak 3428 mdpl', caption: 'Slot template — unggah foto puncak Slamet versi terbaik atau terlucu.', weatherMood: 'Cerah' },
      { title: 'Perjalanan Turun', caption: 'Slot template — momen lutut gemetar atau sepatu penuh debu.', weatherMood: 'Kabut' },
    ],
  },
  {
    id: 'sumbing',
    name: 'Gunung Sumbing',
    subtitle: 'Punggungan curam dan panorama tiga gunung',
    elevation: 3371,
    region: 'Magelang / Temanggung / Wonosobo',
    storySummary:
      'Salah satu siluet paling gagah di Jawa Tengah. Punggungannya menantang, anginnya kencang, tapi pemandangan dari atas sepadan dengan semua candaan selama di jalur.',
    funnyHighlight: 'Tambahkan momen paling berkesan atau paling absurd saat menanjak di jalur Sumbing.',
    weatherTags: ['Cerah', 'Lautan Awan', 'Sunrise'],
    coverImageUrl: '/src/assets/images/sumbing_dramatic_peak_1797771608008.jpg',
    accentHue: '#E5A93B',
    hikeDate: 'Belum diisi',
    slots: [
      {
        title: 'Punggungan Sumbing',
        caption: 'Foto pembuka punggungan Sumbing saat matahari mulai naik.',
        weatherMood: 'Lautan Awan',
        imageUrl: '/src/assets/images/sumbing_dramatic_peak_1797771608008.jpg',
      },
      { title: 'Momen Lucu Tanjakan', caption: 'Slot template — unggah foto istirahat atau dialog kocak di jalur.', weatherMood: 'Momen Lucu' },
      { title: 'Area Camp & Makan', caption: 'Slot template — foto masak atau tenda paling berantakan.', weatherMood: 'Sunset' },
      { title: 'Puncak Sejati / Rajawali', caption: 'Slot template — foto kebanggaan di atas awan.', weatherMood: 'Cerah' },
    ],
  },
  {
    id: 'lawu',
    name: 'Gunung Lawu',
    subtitle: 'Dinginnya sabana dan warung legendaris di atas awan',
    elevation: 3265,
    region: 'Karanganyar / Magetan',
    storySummary:
      'Gunung penuh cerita dan kehangatan di tengah hawa dingin — dari bau belerang, angin kencang, hingga sepiring nasi pecel hangat yang rasanya seperti makanan terenak sedunia.',
    funnyHighlight: 'Ceritakan momen lucu saat kedinginan atau antre makan di puncak.',
    weatherTags: ['Kabut', 'Sunrise', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#B89F7D',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Gerbang Pendakian Lawu', caption: 'Slot template — unggah foto start pendakian atau foto bareng tim.', weatherMood: 'Cerah' },
      { title: 'Warung di Atas Awan', caption: 'Slot template — momen paling nikmat makan di ketinggian.', weatherMood: 'Momen Lucu' },
      { title: 'Sabana & Sunrise', caption: 'Slot template — foto pemandangan pagi di Gunung Lawu.', weatherMood: 'Sunrise' },
    ],
  },
  {
    id: 'sindoro',
    name: 'Gunung Sindoro',
    subtitle: 'Bau belerang tipis dan jalur bebatuan yang lurus ke langit',
    elevation: 3153,
    region: 'Temanggung / Wonosobo',
    storySummary:
      'Kembaran Sumbing yang terasa tinggi sejak langkah pertama. Sabana edelweiss dan pemandangan kawahnya bikin lelah terbayar tunai.',
    funnyHighlight: 'Tulis momen kocak pas kena bau belerang atau pas ngira puncak sudah dekat ternyata masih jauh.',
    weatherTags: ['Sunrise', 'Panas', 'Lautan Awan'],
    coverImageUrl: '',
    accentHue: '#94A3B8',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Jalur Terbuka Sindoro', caption: 'Slot template — foto tanjakan khas Sindoro.', weatherMood: 'Panas' },
      { title: 'Kawah & Puncak', caption: 'Slot template — momen di bibir kawah Sindoro.', weatherMood: 'Cerah' },
      { title: 'Candid Lucu di Jalur', caption: 'Slot template — dokumentasi tingkah kocak selama mendaki.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'kembang',
    name: 'Gunung Kembang',
    subtitle: 'Tanjakan kompak yang diam-diam menguras napas',
    elevation: 2340,
    region: 'Wonosobo, Jawa Tengah',
    storySummary:
      'Ukurannya boleh terlihat ramah, tapi jalur Gunung Kembang punya reputasi tegas: lurus, cepat naik, dan penuh gelak tawa di pos-pos istirahat.',
    funnyHighlight: 'Tambahkan momen lucu saat meremehkan ketinggian Kembang di awal jalur.',
    weatherTags: ['Kabut', 'Hujan', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#7DA38B',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Jalur Hijau Kembang', caption: 'Slot template — foto rimbunnya trek Gunung Kembang.', weatherMood: 'Kabut' },
      { title: 'Momen Lucu di Pos', caption: 'Slot template — ekspresi pas nyadar tanjakan belum ada bonusnya.', weatherMood: 'Momen Lucu' },
      { title: 'Tampak Sindoro dari Atas', caption: 'Slot template — pemandangan puncak ke arah tetangga raksasa.', weatherMood: 'Cerah' },
    ],
  },
  {
    id: 'prau',
    name: 'Gunung Prau',
    subtitle: 'Golden sunrise legendaris di dataran tinggi Dieng',
    elevation: 2565,
    region: 'Dieng, Jawa Tengah',
    storySummary:
      'Hamparan padang rumput luas dengan latar siluet Sindoro, Sumbing, dan Merbabu. Tempat di mana suara tertawa dari tenda sebelah sering lebih ramai daripada alarm pagi.',
    funnyHighlight: 'Ceritakan kejadian lucu saat bangun kesiangan untuk sunrise atau berebut spot foto.',
    weatherTags: ['Sunrise', 'Lautan Awan', 'Cerah'],
    coverImageUrl: '/src/assets/images/prau_sunrise_horizon_1797771610470.jpg',
    accentHue: '#E5A93B',
    hikeDate: 'Belum diisi',
    slots: [
      {
        title: 'Golden Sunrise Prau',
        caption: 'Foto pembuka langit emas dan deretan gunung dari punggungan Prau.',
        weatherMood: 'Sunrise',
        imageUrl: '/src/assets/images/prau_sunrise_horizon_1797771610470.jpg',
      },
      { title: 'Suasana Camp Area', caption: 'Slot template — lautan tenda dan keramaian hangat di atas Prau.', weatherMood: 'Sunset' },
      { title: 'Foto Lucu di Puncak', caption: 'Slot template — pose kocak wajib saat sunrise.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'seroja',
    name: 'Gunung Seroja',
    subtitle: 'Sudut tenang di sekitar Telaga Menjer dan Dieng',
    elevation: 2385,
    region: 'Wonosobo, Jawa Tengah',
    storySummary:
      'Pendakian santai yang menawarkan sudut pandang segar ke arah perbukitan Dieng dan hamparan danau di bawah sana.',
    funnyHighlight: 'Tambahkan cerita ringan atau candaan paling diingat dari trip Seroja.',
    weatherTags: ['Cerah', 'Kabut', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#8FA89B',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Pemandangan Telaga dari Atas', caption: 'Slot template — foto sudut terbaik di Gunung Seroja.', weatherMood: 'Cerah' },
      { title: 'Momen Santai', caption: 'Slot template — ngopi dan bercanda tanpa buru-buru.', weatherMood: 'Momen Lucu' },
      { title: 'Jalur Turun Seroja', caption: 'Slot template — dokumentasi perjalanan pulang.', weatherMood: 'Kabut' },
    ],
  },
  {
    id: 'sikunir',
    name: 'Bukit Sikunir',
    subtitle: 'Perburuan matahari terbit di tengah lautan kabut Dieng',
    elevation: 2263,
    region: 'Dieng, Wonosobo',
    storySummary:
      'Trek pendek yang dinginnya tetap bikin tangan beku. Cocok untuk mengoleksi foto ekspresi muka baru bangun tidur sambil menunggu matahari muncul.',
    funnyHighlight: 'Ceritakan momen lucu saat melawan dingin subuh di Sikunir.',
    weatherTags: ['Sunrise', 'Lautan Awan', 'Kabut'],
    coverImageUrl: '',
    accentHue: '#E3B34C',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Langit Subuh Sikunir', caption: 'Slot template — foto semburat jingga pertama di ufuk timur.', weatherMood: 'Sunrise' },
      { title: 'Muka Belum Bangun', caption: 'Slot template — foto paling jujur di puncak subuh.', weatherMood: 'Momen Lucu' },
      { title: 'Kabut Turun di Sembungan', caption: 'Slot template — pemandangan desa tertinggi setelah turun.', weatherMood: 'Kabut' },
    ],
  },
  {
    id: 'setlerep',
    name: 'Gunung Setlerep',
    subtitle: 'Jalur sepi penuh cerita tak terduga',
    elevation: 2400,
    region: 'Temanggung / Wonosobo',
    storySummary:
      'Salah satu puncak tenang yang memberi pengalaman lebih intim dengan alam. Sedikit ramai, banyak ruang untuk tertawa lepas sepanjang jalur.',
    funnyHighlight: 'Tulis kejadian lucu di trek Setlerep yang jarang dialami orang lain.',
    weatherTags: ['Kabut', 'Hujan', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#7F95A8',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Awal Jalur Setlerep', caption: 'Slot template — foto gerbang atau hutan pembuka.', weatherMood: 'Kabut' },
      { title: 'Spot Terbaik Puncak', caption: 'Slot template — pemandangan dari atas Setlerep.', weatherMood: 'Cerah' },
      { title: 'Momen Absurd', caption: 'Slot template — momen paling bikin ngakak saat trip ini.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'sibuthak',
    name: 'Gunung Sibuthak',
    subtitle: 'Petualangan tersembunyi di punggungan hijau',
    elevation: 2111,
    region: 'Wonosobo / Temanggung',
    storySummary:
      'Tidak sepopuler raksasa di sekitarnya, tapi justru di sinilah keseruan sesungguhnya muncul: tebak-tebakan jalur, obrolan panjang, dan suasana hening.',
    funnyHighlight: 'Tulis momen kocak atau kejanggalan seru saat mendaki Sibuthak.',
    weatherTags: ['Cerah', 'Kabut', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#889C7C',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Panorama Sibuthak', caption: 'Slot template — unggah foto utama Gunung Sibuthak.', weatherMood: 'Cerah' },
      { title: 'Istirahat di Jalur', caption: 'Slot template — momen camilan dan cerita lucu.', weatherMood: 'Momen Lucu' },
      { title: 'Cahaya Sore', caption: 'Slot template — nuansa langit menjelang turun.', weatherMood: 'Sunset' },
    ],
  },
  {
    id: 'pakuwaja',
    name: 'Gunung Pakuwaja',
    subtitle: 'Puncak batu mistis di tepi dataran tinggi Dieng',
    elevation: 2421,
    region: 'Dieng, Wonosobo',
    storySummary:
      'Dengan formasi bebatuan vulkanik yang unik dan jalur yang lumayan menguras tenaga, Pakuwaja selalu punya cerita seru di setiap belokan.',
    funnyHighlight: 'Tambahkan cerita lucu saat lewat jalur terjal atau berfoto di puncak batu.',
    weatherTags: ['Kabut', 'Lautan Awan', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#9CA3AF',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Puncak Batu Pakuwaja', caption: 'Slot template — foto ikonik bebatuan puncak.', weatherMood: 'Cerah' },
      { title: 'Dieng dari Ketinggian', caption: 'Slot template — lanskap Dieng diselimuti awan tipis.', weatherMood: 'Lautan Awan' },
      { title: 'Cerita Kocak', caption: 'Slot template — momen lucu yang susah dilupakan.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'ungaran',
    name: 'Gunung Ungaran',
    subtitle: 'Kebun teh, hutan lumut, dan tawa dekat kota',
    elevation: 2050,
    region: 'Semarang, Jawa Tengah',
    storySummary:
      'Dari hijaunya kebun teh sampai hutan berkabut menuju puncak, Ungaran adalah tempat pelarian favorit yang tidak pernah kehabisan momen seru.',
    funnyHighlight: 'Ceritakan momen lucu saat tergelincir tanah licin atau kehabisan stok air.',
    weatherTags: ['Hujan', 'Kabut', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#6F9982',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Kebun Teh Promasan', caption: 'Slot template — pemandangan kebun teh menuju jalur hutan.', weatherMood: 'Cerah' },
      { title: 'Hutan Berkabut', caption: 'Slot template — nuansa lembap dan sejuk sepanjang trek.', weatherMood: 'Kabut' },
      { title: 'Momen Kocak di Puncak', caption: 'Slot template — foto bareng atau ekspresi kedinginan.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'andong',
    name: 'Gunung Andong',
    subtitle: 'Jembatan setan mini dan pemandangan 360 derajat',
    elevation: 1726,
    region: 'Magelang, Jawa Tengah',
    storySummary:
      'Gunung kecil yang paling sering bikin kangen. Trek ramah, sunset manis, dan hampir selalu menghasilkan stok foto lucu paling banyak.',
    funnyHighlight: 'Tulis momen kocak pas lewat punggungan sempit atau pas ketemu pemandangan ramai.',
    weatherTags: ['Sunset', 'Sunrise', 'Cerah'],
    coverImageUrl: '',
    accentHue: '#D99B52',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Punggungan Andong', caption: 'Slot template — foto garis bukit ikonik Gunung Andong.', weatherMood: 'Cerah' },
      { title: 'Golden Hour Andong', caption: 'Slot template — cahaya senja di atas Magelang.', weatherMood: 'Sunset' },
      { title: 'Aksi Lucu', caption: 'Slot template — foto paling random di puncak Andong.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'telomoyo',
    name: 'Gunung Telomoyo',
    subtitle: 'Melihat lautan awan tanpa harus kehabisan napas',
    elevation: 1894,
    region: 'Magelang / Semarang',
    storySummary:
      'Kontras lucu dibanding gunung lain: kadang setelah lelah mendaki gunung curam, naik Telomoyo terasa seperti liburan singkat dengan bonus angin dingin dan kopi panas.',
    funnyHighlight: 'Tambahkan candaan tentang betapa santainya jalur ini dibanding Slamet atau Sumbing.',
    weatherTags: ['Cerah', 'Lautan Awan', 'Sunset'],
    coverImageUrl: '',
    accentHue: '#96AAB8',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Panorama dari Atas', caption: 'Slot template — pemandangan Merbabu dan Andong dari Telomoyo.', weatherMood: 'Lautan Awan' },
      { title: 'Ngopi Santai', caption: 'Slot template — momen santai tanpa drama tanjakan.', weatherMood: 'Momen Lucu' },
      { title: 'Langit Sore Telomoyo', caption: 'Slot template — foto senja terbaik di puncak.', weatherMood: 'Sunset' },
    ],
  },
  {
    id: 'merbabu',
    name: 'Gunung Merbabu',
    subtitle: 'Sabana hijau berbukit-bukit yang seperti lukisan',
    elevation: 3145,
    region: 'Boyolali / Magelang / Semarang',
    storySummary:
      'Padang sabana bergelombang dengan pemandangan megah Merapi tepat di depan mata. Sejauh apa pun kaki melangkah, mata selalu dimanjakan.',
    funnyHighlight: 'Ceritakan kejadian lucu saat melewati sabana yang terasa tak kunjung sampai.',
    weatherTags: ['Cerah', 'Lautan Awan', 'Sunrise'],
    coverImageUrl: '/src/assets/images/merbabu_savanna_clouds_1797771609689.jpg',
    accentHue: '#9DB078',
    hikeDate: 'Belum diisi',
    slots: [
      {
        title: 'Hamparan Sabana Merbabu',
        caption: 'Foto pembuka perbukitan sabana Merbabu diselimuti kabut tipis.',
        weatherMood: 'Cerah',
        imageUrl: '/src/assets/images/merbabu_savanna_clouds_1797771609689.jpg',
      },
      { title: 'View Merapi', caption: 'Slot template — foto gagahnya Merapi dari jalur Merbabu.', weatherMood: 'Sunrise' },
      { title: 'Momen Lucu Sabana', caption: 'Slot template — pose atau cerita kocak di sabana.', weatherMood: 'Momen Lucu' },
      { title: 'Puncak Triangulasi / Kenteng Songo', caption: 'Slot template — dokumentasi puncak Merbabu.', weatherMood: 'Lautan Awan' },
    ],
  },
  {
    id: 'lemah',
    name: 'Gunung Lemah',
    subtitle: 'Pendakian ringan penuh tawa dan udara segar',
    elevation: 1368,
    region: 'Jawa Tengah',
    storySummary:
      'Terkadang gunung yang tidak terlalu tinggi justru membawa obrolan paling jujur dan momen paling santai sepanjang tahun.',
    funnyHighlight: 'Tulis alasan lucu kenapa akhirnya jadi naik Gunung Lemah.',
    weatherTags: ['Cerah', 'Panas', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#A8947A',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Jalur Tanah Lemah', caption: 'Slot template — foto suasana awal jalur.', weatherMood: 'Panas' },
      { title: 'Foto Puncak', caption: 'Slot template — pemandangan dari puncak Gunung Lemah.', weatherMood: 'Cerah' },
      { title: 'Tingkah Random', caption: 'Slot template — foto kocak wajib di setiap trip.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'giyanti',
    name: 'Bukit Giyanti',
    subtitle: 'Padang savana mini yang ramah untuk menghirup pagi',
    elevation: 1720,
    region: 'Wonosobo, Jawa Tengah',
    storySummary:
      'Sabana hangat dengan latar barisan pegunungan Wonosobo. Ringan di kaki, penuh di galeri foto.',
    funnyHighlight: 'Tambahkan cerita lucu saat pemanasan atau foto-foto berlebihan di Giyanti.',
    weatherTags: ['Cerah', 'Sunrise', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#B5A875',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Sabana Giyanti', caption: 'Slot template — hamparan rumput di pagi hari.', weatherMood: 'Sunrise' },
      { title: 'Momen Lucu', caption: 'Slot template — foto candid atau pose nyeleneh.', weatherMood: 'Momen Lucu' },
      { title: 'Langit Bersih', caption: 'Slot template — pemandangan bukit di sekitar Giyanti.', weatherMood: 'Cerah' },
    ],
  },
  {
    id: 'mongkrang',
    name: 'Bukit Mongkrang',
    subtitle: 'Punggung ilalang berlatar gagahnya Gunung Lawu',
    elevation: 2194,
    region: 'Karanganyar, Jawa Tengah',
    storySummary:
      'Trek berangin dengan hamparan ilalang kuning kehijauan dan Gunung Lawu sebagai latar panggung utamanya.',
    funnyHighlight: 'Tulis momen kocak pas angin kencang menerbangkan topi atau merusak pose foto.',
    weatherTags: ['Panas', 'Cerah', 'Sunset'],
    coverImageUrl: '',
    accentHue: '#C99E67',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Latar Gunung Lawu', caption: 'Slot template — foto ikonik Mongkrang menghadap Lawu.', weatherMood: 'Cerah' },
      { title: 'Badai Angin Lucu', caption: 'Slot template — momen rambut acak-acakan diterpa angin bukit.', weatherMood: 'Momen Lucu' },
      { title: 'Jalur Ilalang', caption: 'Slot template — suasana perjalanan sore menuju turun.', weatherMood: 'Sunset' },
    ],
  },
  {
    id: 'sikendil',
    name: 'Gunung Sikendil',
    subtitle: 'Sabana sejuk dan lanskap Sindoro dari jarak dekat',
    elevation: 1800,
    region: 'Temanggung, Jawa Tengah',
    storySummary:
      'Jalur bersahabat dengan pemandangan megah Gunung Sindoro yang terasa begitu dekat hingga seperti bisa diraih tangan.',
    funnyHighlight: 'Ceritakan momen lucu saat istirahat atau membuat video kocak di sabana Sikendil.',
    weatherTags: ['Sunrise', 'Kabut', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#8D9E8A',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Siluet Sindoro dari Sikendil', caption: 'Slot template — foto panorama utama.', weatherMood: 'Sunrise' },
      { title: 'Camp & Obrolan', caption: 'Slot template — momen kumpul dan tawa di tenda.', weatherMood: 'Momen Lucu' },
      { title: 'Kabut Pagi', caption: 'Slot template — suasana syahdu sebelum turun.', weatherMood: 'Kabut' },
    ],
  },
  {
    id: 'kendil',
    name: 'Gunung Kendil',
    subtitle: 'Sudut sunyi yang bikin betah berlama-lama',
    elevation: 1800,
    region: 'Wonosobo / Temanggung',
    storySummary:
      'Satu lagi puncak kecil penuh kehangatan yang melengkapi daftar petualangan di Jawa Tengah. Simpel, menyenangkan, dan kaya tawa.',
    funnyHighlight: 'Tulis momen tak terduga atau guyonan khas saat naik Gunung Kendil.',
    weatherTags: ['Cerah', 'Kabut', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#9299A3',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Jalur Menuju Kendil', caption: 'Slot template — foto awal perjalanan.', weatherMood: 'Kabut' },
      { title: 'Puncak Kendil', caption: 'Slot template — pemandangan dari titik tertinggi.', weatherMood: 'Cerah' },
      { title: 'Momen Lucu', caption: 'Slot template — foto terbaik untuk diingat sambil tertawa.', weatherMood: 'Momen Lucu' },
    ],
  },
  {
    id: 'muria-29',
    name: 'Muria Puncak 29',
    subtitle: 'Puncak tertinggi di pesisir utara Jawa',
    elevation: 1602,
    region: 'Kudus / Jepara, Jawa Tengah',
    storySummary:
      'Menutup babak ke-22 dari katalog ini di utara Jawa. Jalur tanah berbukit, udara hutan tropis, dan pemandangan pantai utara yang unik dari ketinggian.',
    funnyHighlight: 'Ceritakan momen lucu penutup perjalanan di Puncak 29 Muria.',
    weatherTags: ['Panas', 'Sunrise', 'Momen Lucu'],
    coverImageUrl: '',
    accentHue: '#6F93A6',
    hikeDate: 'Belum diisi',
    slots: [
      { title: 'Jalur Puncak 29', caption: 'Slot template — foto perjalanan menuju puncak tertinggi Muria.', weatherMood: 'Panas' },
      { title: 'Sunrise Puncak Saptorenggo', caption: 'Slot template — matahari terbit dari utara Jawa.', weatherMood: 'Sunrise' },
      { title: 'Momen Penutup Lucu', caption: 'Slot template — foto paling berkesan dari trip ke-22.', weatherMood: 'Momen Lucu' },
    ],
  },
];

export function buildDefaultCatalog(): {
  settings: CatalogSettings;
  mountains: Mountain[];
  slotsByMountain: Record<string, PhotoSlot[]>;
} {
  const mountains: Mountain[] = [];
  const slotsByMountain: Record<string, PhotoSlot[]> = {};

  SPECS.forEach((spec, idx) => {
    const mountain: Mountain = {
      id: spec.id,
      name: spec.name,
      subtitle: spec.subtitle,
      elevation: spec.elevation,
      region: spec.region,
      orderIndex: idx,
      isOrigin: Boolean(spec.isOrigin),
      isPublic: true,
      storySummary: spec.storySummary,
      funnyHighlight: spec.funnyHighlight,
      weatherTags: spec.weatherTags,
      coverImageUrl: spec.coverImageUrl,
      accentHue: spec.accentHue,
      hikeDate: spec.hikeDate,
      photoSlotCount: spec.slots.length,
      ownerId: 'local-template',
    };
    mountains.push(mountain);

    slotsByMountain[spec.id] = spec.slots.map((slot, sIdx) => ({
      id: `${spec.id}-slot-${String(sIdx + 1).padStart(2, '0')}`,
      mountainId: spec.id,
      slotOrder: sIdx,
      title: slot.title,
      caption: slot.caption,
      weatherMood: slot.weatherMood,
      dateLabel: '',
      imageUrl: slot.imageUrl || '',
      isPlaceholder: !slot.imageUrl,
      isPublic: true,
      ownerId: 'local-template',
    }));
  });

  return {
    settings: { ...DEFAULT_CATALOG_SETTINGS },
    mountains,
    slotsByMountain,
  };
}
