import type { Post } from '@/lib/domain/blog';

/*
 * "IELTS balı necə hesablanır" — the most-asked scoring question for the
 * site's main programme.
 *
 * Fact base: IELTS's "IELTS scoring in detail" page. Only the average
 * raw-score points IELTS itself publishes are printed here, labelled as
 * averages (IELTS: "the average number of marks scored at different levels"),
 * not as marks required.
 *
 * Writing: IELTS says only that Task 2 "carries more weight" than Task 1. The
 * "(Task 1 + 2 × Task 2) / 3" formula is presented as TESTCENTRE'S method —
 * it is what `ieltsWritingBand` in lib/domain/scoring.ts applies — never as
 * IELTS's.
 *
 * Reviewed against Google's AI-content guidance and the source by an
 * independent review pass on 2026-12-14; its fixes are applied here.
 */
const post: Post = {
  slug: 'ielts-band-score',
  status: 'published',
  published: '2026-12-14',
  updated: '2026-12-14',
  production: 'ai-assisted',
  topics: ['ielts'],

  title: 'IELTS balı necə hesablanır: band şkalası, cədvəllər və yuvarlaqlaşdırma',
  metaTitle: 'IELTS balı necə hesablanır: band cədvəli',
  metaDescription:
    'IELTS-də Listening və Reading balı banda necə çevrilir, ümumi band necə yuvarlaqlaşdırılır, Writing və Speaking necə qiymətləndirilir. Rəsmi rəqəmlərlə.',
  lede:
    'IELTS nəticəsi faizlə deyil, 0-dan 9-a qədər band şkalası ilə verilir. Listening və Reading-də düzgün cavabların sayı cədvəl üzrə banda çevrilir, Writing və Speaking isə dərc olunmuş meyarlar üzrə qiymətləndirilir. Sonra dörd bölmənin ortalaması tapılır və yarım banda yuvarlaqlaşdırılır. Bu yazıda hər addımı IELTS-in rəsmi rəqəmləri ilə izah edirik.',

  body: [
    { kind: 'h2', text: 'Dörd bölmə, bir ümumi band' },
    {
      kind: 'p',
      text: 'IELTS dörd bölmədən ibarətdir: Listening, Reading, Writing və Speaking. Hər bölmə üçün ayrıca band verilir: 0-dan 9-a qədər, tam və ya yarım band (məsələn 6.0 və ya 6.5). Ümumi band bu dörd balın ortalamasıdır.',
    },

    { kind: 'h2', text: 'Listening və Reading: düzgün cavablar banda necə çevrilir' },
    {
      kind: 'p',
      text: 'Hər iki bölmədə 40 sual var və hər düzgün cavab 1 bal verir. 40 üzərindən toplanan bu «xam bal» sonra çevirmə cədvəli ilə banda çevrilir. IELTS müxtəlif band səviyyələri üçün orta göstəriciləri dərc edir:',
    },
    {
      kind: 'table',
      caption: 'IELTS-in dərc etdiyi orta göstəricilər: müxtəlif band səviyyələrində düzgün cavab sayı (40 sualdan)',
      head: ['Band', 'Listening', 'Academic Reading', 'General Training Reading'],
      rows: [
        ['8', '35', '35', '—'],
        ['7', '30', '30', '35'],
        ['6', '23', '23', '30'],
        ['5', '16', '15', '23'],
        ['4', '—', '—', '15'],
      ],
      note: 'IELTS-in rəsmi saytında dərc olunan orta göstəricilər. IELTS-ə görə dəqiq hədd imtahan variantından asılı olaraq bir qədər dəyişir.',
    },
    {
      kind: 'p',
      text: 'Cədvəldən bir vacib fərq görünür: General Training Reading-də eyni band üçün daha çox düzgün cavab lazımdır. Məsələn, 30 düzgün cavab Academic Reading-də təxminən 7, General Training Reading-də isə təxminən 6 band deməkdir. Listening hər iki növ üçün eynidir.',
    },

    { kind: 'h2', text: 'Writing və Speaking: meyarlar üzrə qiymətləndirmə' },
    {
      kind: 'p',
      text: 'Writing və Speaking-də düzgün cavab sayı yoxdur: cavabınız dərc olunmuş meyarlar üzrə qiymətləndirilir və hər meyar eyni çəkiyə malikdir.',
    },
    {
      kind: 'ul',
      items: [
        'Writing: Task Achievement (Task 1) və ya Task Response (Task 2), Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy.',
        'Speaking: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation.',
      ],
    },
    {
      kind: 'p',
      text: 'Writing-də iki tapşırıq ayrı-ayrılıqda qiymətləndirilir və IELTS-ə görə Task 2 Task 1-dən daha çox çəkiyə malikdir. IELTS dəqiq düsturu dərc etmir, amma vaxtı bölərkən Task 2-yə daha çox diqqət ayırmaq məntiqlidir.',
    },

    { kind: 'h2', text: 'Ümumi band necə yuvarlaqlaşdırılır' },
    {
      kind: 'p',
      text: 'Ümumi band dörd bölmə balının ortalamasıdır və ən yaxın yarım banda yuvarlaqlaşdırılır. Ortalama .25 ilə bitirsə növbəti yarım banda, .75 ilə bitirsə növbəti tam banda qalxır.',
    },
    {
      kind: 'table',
      caption: 'Yuvarlaqlaşdırma nümunələri',
      head: ['Bölmə balları (L / R / W / S)', 'Ortalama', 'Ümumi band'],
      rows: [
        ['6.5 / 6.5 / 5.0 / 7.0', '6.25', '6.5'],
        ['6.5 / 6.5 / 5.5 / 6.0', '6.125', '6.0'],
        ['4.0 / 3.5 / 4.0 / 4.0', '3.875', '4.0'],
      ],
      note: 'Nümunələr IELTS-in rəsmi saytından götürülüb. L — Listening, R — Reading, W — Writing, S — Speaking.',
    },

    { kind: 'h2', text: 'Testcentre sınağında bal necə hesablanır' },
    {
      kind: 'p',
      text: 'Testcentre-dəki IELTS sınaqlarında Listening və Reading düzgün cavabların sayına görə çevirmə cədvəli ilə banda çevrilir, faizə yox. Writing cavabları yuxarıdakı dörd meyar üzrə süni intellekt vasitəsilə qiymətləndirilir və hər meyar üçün ayrıca bal və şərh göstərilir.',
    },
    {
      kind: 'p',
      text: 'Writing bandını hesablayarkən Testcentre Task 2-ni iki dəfə çox çəki ilə sayır: (Task 1 + 2 × Task 2) / 3. IELTS dəqiq düsturu dərc etmir, bu bizim yanaşmamızdır. Süni intellektin verdiyi bal rəsmi imtahançı balı deyil, təxmini göstəricidir.',
    },
    {
      kind: 'p',
      text: 'Sınaqlarda Speaking bölməsi yoxdur, ona görə də ümumi band üç bölmənin ortalamasıdır və real IELTS-in ümumi balı ilə birbaşa müqayisə olunmur. Ona bölmələr üzrə tərəqqinizi izləmək üçün baxın.',
    },
    {
      kind: 'related',
      slug: 'english-levels-a1-c2',
      text: 'Band balının CEFR səviyyələri ilə əlaqəsi barədə:',
    },
    {
      kind: 'cta',
      type: 'ielts',
      text: 'Balınızı real formatda yoxlayın: vaxt limiti, bir dəfə səslənən dinləmə və band nəticəsi.',
      label: 'IELTS sınaq imtahanları',
    },
  ],

  faq: [
    {
      q: 'IELTS-də 7 band üçün neçə düzgün cavab lazımdır?',
      a: 'IELTS-in dərc etdiyi orta göstəricilərə görə 7 band alanlar Listening və Academic Reading-də orta hesabla 30, General Training Reading-də isə orta hesabla 35 düzgün cavab verir (40 sualdan). Dəqiq hədd imtahan variantına görə bir qədər dəyişir.',
    },
    {
      q: 'Ümumi IELTS balı necə yuvarlaqlaşdırılır?',
      a: 'Dörd bölmənin ortalaması ən yaxın yarım banda yuvarlaqlaşdırılır: .25 ilə bitən ortalama növbəti yarım banda, .75 ilə bitən isə növbəti tam banda qalxır. Məsələn 6.25 → 6.5, 6.125 → 6.0.',
    },
    {
      q: 'Writing-də hansı tapşırıq daha vacibdir?',
      a: 'Task 2. IELTS-ə görə Task 2 qiymətləndirmədə Task 1-dən daha çox çəkiyə malikdir.',
    },
  ],

  sources: [
    {
      label: 'IELTS — IELTS scoring in detail',
      url: 'https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail',
    },
  ],
};

export default post;
