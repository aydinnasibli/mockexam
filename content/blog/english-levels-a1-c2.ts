import type { Post } from '@/lib/domain/blog';

/*
 * Answers the site's own search demand: "ingilis dili səviyyə testi" is among
 * the queries Search Console shows impressions for.
 *
 * Fact base: the Council of Europe's CEFR global scale (Table 1), paraphrased
 * without strengthening it (B2 is "without strain", not "freely"; C1 is
 * "without much obvious searching", not "without searching"), and IELTS's own
 * page on IELTS and the CEFR. Deliberately NOT claimed: a CEFR → IELTS mapping
 * for B1/B2 (sources disagree), and any statement that the Testcentre papers
 * return a CEFR level (that result is planned, not built).
 *
 * Reviewed against Google's AI-content guidance and the sources by an
 * independent review pass on 2026-12-14; its fixes are applied here.
 */
const post: Post = {
  slug: 'english-levels-a1-c2',
  status: 'published',
  published: '2026-12-14',
  updated: '2026-12-14',
  production: 'ai-assisted',
  topics: ['general_english', 'ielts'],

  title: 'İngilis dili səviyyələri: A1-dən C2-yə hər səviyyə nə deməkdir',
  metaTitle: 'İngilis dili səviyyələri A1–C2: CEFR sadə dillə',
  metaDescription:
    'A1, B2, C1 nə deməkdir? CEFR-in altı səviyyəsinin sadə izahı, səviyyələrin IELTS ilə əlaqəsi və öz səviyyənizi necə yoxlaya biləcəyiniz.',
  lede:
    'İngilis dili səviyyə testinin nəticəsi adətən A1, B2 və ya C1 kimi bir hərf və rəqəmlə verilir. Bu işarələr Avropa Şurasının hazırladığı CEFR şkalasından gəlir. Aşağıda altı səviyyənin hər birinin nə demək olduğunu və öz səviyyənizi necə yoxlaya biləcəyinizi izah edirik.',

  body: [
    { kind: 'h2', text: 'CEFR nədir' },
    {
      kind: 'p',
      text: 'CEFR (Common European Framework of Reference for Languages) Avropa Şurası tərəfindən hazırlanmış beynəlxalq şkaladır. O, dil biliyini konkret bir dildən və ya imtahandan asılı olmadan altı səviyyədə təsvir edir. Səviyyələr bildiyiniz qrammatika mövzuları ilə yox, dildə real olaraq nə edə bildiyinizlə ifadə olunur: nəyi başa düşürsünüz, nə barədə danışa və yaza bilirsiniz.',
    },
    {
      kind: 'p',
      text: 'Altı səviyyə üç qrupa bölünür. A səviyyələri əsas istifadəçini (Basic User), B səviyyələri müstəqil istifadəçini (Independent User), C səviyyələri isə səriştəli istifadəçini (Proficient User) təsvir edir.',
    },
    {
      kind: 'table',
      caption: 'CEFR səviyyələri qısaca',
      head: ['Səviyyə', 'Qrup', 'Bu səviyyədə nə edə bilirsiniz'],
      rows: [
        ['A1', 'Əsas', 'Gündəlik tanış ifadələri və çox sadə cümlələri başa düşür və işlədirsiniz. Özünüzü təqdim edə, şəxsi məlumatlar barədə sadə suallar verib cavablandıra bilirsiniz.'],
        ['A2', 'Əsas', 'Ailə, alış-veriş, yaşadığınız yer və iş kimi yaxın mövzularda tez-tez işlənən ifadələri başa düşürsünüz. Sadə, adi vəziyyətlərdə qısa ünsiyyət qura bilirsiniz.'],
        ['B1', 'Müstəqil', 'İş, təhsil və asudə vaxt kimi tanış mövzularda aydın, standart dildə deyilən və ya yazılanın əsas fikirlərini başa düşürsünüz. Səyahətdə yaranan əksər vəziyyətlərin öhdəsindən gəlir, tanış mövzularda sadə, əlaqəli mətn yazırsınız.'],
        ['B2', 'Müstəqil', 'Konkret və mücərrəd mövzularda mürəkkəb mətnlərin əsas fikrini, o cümlədən öz sahənizdəki texniki müzakirələri başa düşürsünüz. Ana dili daşıyıcıları ilə müəyyən səlislik və spontanlıqla, hər iki tərəf üçün çox gərginlik olmadan ünsiyyət qura bilirsiniz.'],
        ['C1', 'Səriştəli', 'Uzun, çətin mətnləri başa düşür və onlardakı dolayı mənaları sezirsiniz. Fikrinizi çox söz axtarmadan, səlis və spontan ifadə edir, dili təhsildə və işdə çevik və səmərəli işlədirsiniz.'],
        ['C2', 'Səriştəli', 'Eşitdiyiniz və oxuduğunuz demək olar ki, hər şeyi asanlıqla başa düşürsünüz. Müxtəlif mənbələrdəki məlumatı ümumiləşdirir, ən mürəkkəb vəziyyətlərdə belə mənanın incə çalarlarını fərqləndirirsiniz.'],
      ],
      note: 'Avropa Şurasının CEFR ümumi şkalasının (Cədvəl 1) qısaldılmış tərcüməsi.',
    },

    { kind: 'h2', text: 'Səviyyələr arasındakı fərq necə hiss olunur' },
    {
      kind: 'p',
      text: 'A-dan B-yə keçid ən çox hiss olunan addımdır: A səviyyəsində dil hazır ifadələr və tanış vəziyyətlərlə məhdudlaşır, B səviyyəsində isə gözlənilməz vəziyyətdə də öz cümlənizi qura bilirsiniz. B-dən C-yə keçid isə əsasən dəqiqlik və rahatlıqla bağlıdır: C səviyyəsində uzun, çətin mətnləri oxumaq və fikri incə çalarları ilə ifadə etmək daha az səy tələb edir.',
    },
    {
      kind: 'p',
      text: 'Bir səviyyə bütün bacarıqlarda eyni olmaya bilər. Çox adamda oxu və dinləmə bacarığı yazı və danışıqdan irəlidə olur, ona görə də səviyyə testinin nəticəsinə bölmələr üzrə baxmaq ümumi hərfdən daha faydalıdır.',
    },

    { kind: 'h2', text: 'CEFR səviyyələri və IELTS' },
    {
      kind: 'p',
      text: 'IELTS öz nəticəsini 0–9 band şkalası ilə verir və CEFR-dən əvvəl yaranıb, ona görə də iki şkala arasında birə-bir uyğunluq yoxdur. IELTS-in rəsmi izahına görə C1 səviyyəsinin aşağı həddi IELTS şkalasında 6.5 ilə 7 band arasına düşür: 6.5 alan bəzi namizədlər C1-dən bir qədər aşağı ola bilər. 8.5 və daha yüksək bal C2 kimi qəbul olunur, 8 isə sərhəd hesab olunur.',
    },
    {
      kind: 'related',
      slug: 'ielts-band-score',
      text: 'IELTS balının necə hesablandığını ayrıca izah etmişik:',
    },
    {
      kind: 'note',
      text: 'Universitet və ya işəgötürən müəyyən səviyyə tələb edirsə, tələbi həmişə qurumun özündən yoxlayın: bəziləri CEFR səviyyəsini, bəziləri isə konkret IELTS və ya TOEFL balını tələb edir.',
    },

    { kind: 'h2', text: 'Öz səviyyənizi necə yoxlamaq olar' },
    {
      kind: 'p',
      text: 'Testcentre-də A1, A2 və B1 səviyyələri üçün ayrıca ingilis dili sınaqları var. Hər biri 45 sual və 45 dəqiqədən ibarətdir və üç hissəyə bölünür: qrammatika, oxu və dinləmə, hər hissədə 15 sual. Sınaqlar pulsuzdur və hesab olmadan başlamaq olar; tam nəticə üçün pulsuz hesab yaradılır.',
    },
    {
      kind: 'p',
      text: 'Bu sınaqlar rəsmi sertifikat vermir və CEFR səviyyəsi təyin etmir: nəticə hər hissə üzrə ayrıca göstərilir. Yazı və danışıq bacarıqları bu sınaqlarda yoxlanılmır.',
    },
    {
      kind: 'p',
      text: 'Səviyyənizi bilmirsinizsə, sizə ən uyğun görünən səviyyədən başlayın. Sınaq asan gəlirsə növbəti səviyyəyə keçin, çətin gəlirsə bir səviyyə aşağı düşün. Hissələr üzrə nəticə hansı bacarığın geridə qaldığını göstərir.',
    },
    {
      kind: 'cta',
      type: 'general_english',
      text: 'A1, A2 və B1 səviyyə sınaqlarına baxın.',
      label: 'İngilis dili səviyyə testləri',
    },
  ],

  faq: [
    {
      q: 'İngilis dilində neçə səviyyə var?',
      a: 'CEFR şkalasında altı səviyyə var: A1 və A2 (əsas istifadəçi), B1 və B2 (müstəqil istifadəçi), C1 və C2 (səriştəli istifadəçi).',
    },
    {
      q: 'B2 səviyyəsi nə deməkdir?',
      a: 'B2 müstəqil istifadəçinin yuxarı səviyyəsidir: mürəkkəb mətnlərin əsas fikrini başa düşür və ana dili daşıyıcıları ilə müəyyən səlislik və spontanlıqla, hər iki tərəf üçün çox gərginlik olmadan ünsiyyət qura bilirsiniz.',
    },
    {
      q: 'C1 səviyyəsi IELTS-də neçə bala bərabərdir?',
      a: 'Dəqiq bərabərlik yoxdur. IELTS-in rəsmi izahına görə C1-in aşağı həddi 6.5 ilə 7 band arasına düşür.',
    },
  ],

  sources: [
    {
      label: 'Avropa Şurası — CEFR ümumi şkalası (Cədvəl 1)',
      url: 'https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale',
    },
    {
      label: 'IELTS — IELTS and the CEFR',
      url: 'https://ielts.org/organisations/ielts-for-organisations/compare-ielts/ielts-and-the-cefr',
    },
  ],
};

export default post;
