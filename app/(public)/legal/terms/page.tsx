import type { Metadata } from 'next';
import LegalPage, { LegalSection, LegalText } from '@/components/layout/LegalPage';
import { pageMetadata } from '@/lib/shared/seo';

export const metadata: Metadata = pageMetadata({
  title: 'İstifadə Şərtləri',
  description: 'Testcentre platformasından istifadə qaydaları və şərtlər.',
  path: '/legal/terms',
});

const sections = [
  {
    id: 'acceptance',
    title: 'Şərtlərin qəbulu',
    content: `Testcentre platformasına daxil olmaq və ya ondan istifadə etməklə bu İstifadə Şərtlərini tam həcmdə qəbul etmiş sayılırsınız. Şərtləri qəbul etmirsinizsə, platformadan istifadə etməyin.

Bu şərtlər Azərbaycan Respublikasının Mülki Məcəlləsinə, "İstehlakçıların hüquqlarının müdafiəsi haqqında" Qanuna və "Elektron ticarət haqqında" Qanuna uyğun olaraq hazırlanmışdır. Tərəflər: Aydin Vaqif oğlu Nasibli, fiziki şəxs (VÖEN: 1309635092) — bundan sonra "Testcentre" — və Siz — bundan sonra "İstifadəçi".`,
  },
  {
    id: 'service',
    title: 'Xidmətin təsviri',
    content: `Testcentre SAT, IELTS və TOEFL imtahanlarına, həmçinin ingilis dili səviyyəsinin (CEFR) müəyyənləşdirilməsinə hazırlıq üçün rəqəmsal sınaq platformasıdır. Xidmətlər arasında:

— Vaxt limitli, modullara bölünmüş sınaq sessiyaları
— Yazı (writing) tapşırıqlarının süni intellekt əsaslı qiymətləndirilməsi
— Nəticə hesabatları və bölmələr üzrə analitika
— Sual izahatları

Xidmətlərin fasiləsiz mövcudluğuna zəmanət verilmir; texniki baxım işləri zamanı müvəqqəti dayanmalar mümkündür.`,
  },
  {
    id: 'eligibility',
    title: 'Əhliyyət tələbi',
    content: `Platformadan istifadə etmək üçün ən az 13 (on üç) yaşında olmaq tələb olunur. 13–18 yaş arasındakı şəxslər platformadan yalnız valideyn və ya qanuni qəyyumun razılığı əsasında istifadə edə bilər. Qeydiyyatdan keçməklə bu tələblərə cavab verdiyinizi təsdiqləmiş sayılırsınız.`,
  },
  {
    id: 'account',
    title: 'Hesab',
    content: `Qeydiyyat zamanı düzgün, tam və aktual məlumat verməlisiniz. Hesabın məxfiliyinin və təhlükəsizliyinin qorunmasına görə məsuliyyət İstifadəçiyə aiddir.

Bir şəxs yalnız bir hesab aça bilər. Hesabı başqa şəxsə vermək, satmaq, icarəyə vermək və ya ötürmək qadağandır.

Hesabınızı silmək istədikdə info@testcentre.az ünvanına müraciət edin. Hesab silindikdə sınaq nəticələriniz, cavablarınız və parametrləriniz dərhal silinir; bu əməliyyat geri qaytarıla bilməz. Əvvəllər edilmiş ödənişlərin qeydləri qanunvericiliyə uyğun olaraq saxlanılır — ətraflı məlumat Məxfilik Siyasətinin "Saxlanma müddətləri" bəndindədir.`,
  },
  {
    id: 'fees',
    title: 'Ödənişsiz xidmət',
    content: `Platformadakı bütün sınaq imtahanları pulsuzdur. Sınağa hesab olmadan başlamaq olar; tam nəticəni görmək üçün hesab yaratmaq tələb olunur. Kart məlumatı istənilmir, gizli ödəniş və ya avtomatik yenilənən abunəlik yoxdur.

Gələcəkdə ödənişli xidmət əlavə edilərsə, bu barədə qeydiyyatda olan e-poçt ünvanınıza əvvəlcədən bildiriş göndəriləcək və ödənişli xidmətlər yalnız Sizin ayrıca razılığınızla təqdim ediləcək.

Əvvəllər edilmiş ödənişlə bağlı hər hansı sualınız varsa, ödəniş əməliyyatının nömrəsini qeyd edərək info@testcentre.az ünvanına yazın; müraciətə 24 saat ərzində cavab verilir.`,
  },
  {
    id: 'ip',
    title: 'Əqli mülkiyyət',
    content: `Platformadakı bütün məzmun — sual bankı, izahatlar, audio materiallar, dizayn, proqram kodu — "Əqli mülkiyyət haqqında" Azərbaycan Respublikasının Qanunu ilə mühafizə olunan Testcentre-nin əqli mülkiyyətidir.

İstifadəçilər yalnız şəxsi hazırlıq məqsədi ilə platformadan istifadə edə bilər. Hər hansı məzmunun icazəsiz surətdə çoxaldılması, paylaşılması və ya satışa çıxarılması qanuna ziddir.`,
  },
  {
    id: 'prohibited',
    title: 'Qadağan olunmuş istifadə',
    content: `Aşağıdakılar qəti qadağandır:

— Sınaq suallarını kopyalamaq, yaymaq və ya satmaq.
— Başqasının adından sınaq keçmək.
— Avtomatlaşdırılmış alətlər (bot, skript, veb-kraulator) vasitəsilə platforma ilə əlaqə yaratmaq.
— Platformanın texniki mühafizəsini pozmağa cəhd etmək.
— Başqa istifadəçilərin hesablarına icazəsiz daxil olmaq.

Qadağan olunmuş istifadə aşkar edildikdə hesab xəbərdarlıq olmadan bağlanır.`,
  },
  {
    id: 'termination',
    title: 'Müqavilənin xitamı',
    content: `Testcentre aşağıdakı hallarda xidməti dayandıra və ya hesabı bağlaya bilər:

— Bu şərtlərin ciddi və ya sistemli şəkildə pozulması.
— Qadağan olunmuş istifadənin aşkar edilməsi.
— Fırıldaqçılıq şübhəsinin yaranması.

İstifadəçilər istənilən vaxt info@testcentre.az ünvanına müraciət edərək hesablarını silə bilər. Müqavilənin xitamından sonra fərdi məlumatlar Məxfilik Siyasətinin "Saxlanma müddətləri" bəndinə uyğun emal edilir.

Xidmətin tamamilə dayandırılması halında istifadəçilərə ən azı 30 (otuz) gün əvvəl e-poçt bildirişi göndəriləcək.`,
  },
  {
    id: 'liability',
    title: 'Məsuliyyətin məhdudlaşdırılması',
    content: `Testcentre platforma xidmətlərini "olduğu kimi" (as-is) təqdim edir. Texniki nasazlıqlar, xidmətin müvəqqəti mövcud olmaması və məlumat itkisi hallarında dolayı zərərlər üçün məsuliyyət daşınmır.

Xidmət pulsuz göstərildiyindən, qanunvericiliyin icazə verdiyi həddə Testcentre İstifadəçi qarşısında birbaşa və ya dolayı zərərlərə görə maddi məsuliyyət daşımır.`,
  },
  {
    id: 'disclaimer',
    title: 'Zəmanətsizlik',
    content: `Platforma xidmətləri "olduğu kimi" və "mövcud olduğu kimi" (as-is, as-available) əsasda göstərilir. Xidmətin hər hansı xüsusi məqsədə uyğunluğuna, fasiləsiz və xətasız işləməsinə dair açıq və ya nəzərdə tutulan heç bir zəmanət verilmir.

Testcentre imtahan nəticəsinin konkret hədəfə çatacağına zəmanət vermir. Platforma hazırlıq alətlərini təqdim edir; real imtahan nəticəsi bir çox müstəqil amillərdən asılıdır.`,
  },
  {
    id: 'force-majeure',
    title: 'Fors-major',
    content: `Testcentre-nin ağlabatan nəzarəti xaricindəki hadisələr — internet infrastrukturunun dayanması, elektrik kəsilməsi, təbii fəlakətlər, hökumət aktları, kiber hücumlar, üçüncü tərəf xidmətlərinin (Clerk, Vercel, Neon, OpenAI) nasazlıqları — nəticəsindən yaranan gecikmələr və ya xidmətin mövcud olmaması üçün məsuliyyət daşınmır.`,
  },
  {
    id: 'general',
    title: 'Ümumi müddəalar',
    content: `Müddəaların ayrılıqlığı: Bu şərtlərin hər hansı müddəası tətbiq edilən qanunvericiliyə görə qüvvəsiz hesab edildikdə, yalnız həmin müddəa şərtlərdən ayrılır; qalan müddəalar tam qüvvədə qalır.

Tam müqavilə: Bu İstifadə Şərtləri, Məxfilik Siyasəti və Cookie Siyasəti birlikdə tərəflər arasındakı tam müqaviləni təşkil edir.

Hüquqdan imtinasızlıq: Testcentre-nin hər hansı hüququ bir dəfə tətbiq etməməsi həmin hüquqdan daimi imtina sayılmır.`,
  },
  {
    id: 'changes',
    title: 'Şərtlərin dəyişdirilməsi',
    content: `Bu şərtlər zərurət yarandıqda dəyişdirilə bilər. Məzmun baxımından əhəmiyyətli dəyişikliklər barədə qeydiyyatda olan e-poçt ünvanınıza bildiriş göndəriləcək. Dəyişiklikdən sonra platformadan istifadəyə davam etmək yeni şərtlərin qəbulu sayılır.`,
  },
  {
    id: 'law',
    title: 'Tətbiq edilən hüquq və mübahisələrin həlli',
    content: `Bu müqavilə Azərbaycan Respublikasının qanunvericiliyi — xüsusilə Mülki Məcəllə, "İstehlakçıların hüquqlarının müdafiəsi haqqında" Qanun və "Elektron ticarət haqqında" Qanun — ilə tənzimlənir.

Mübahisələr ilk növbədə danışıqlar yolu ilə həll edilir. Razılığa gəlinmədikdə iş Bakı şəhəri üzrə aidiyyəti məhkəməyə verilir.`,
  },
  {
    id: 'contact',
    title: 'Əlaqə',
    content: `Hər hansı sualınız üçün: info@testcentre.az`,
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="İstifadə Şərtləri"
      updated="14 dekabr 2026"
      intro="Bu şərtlər Testcentre platformasından istifadə qaydalarını müəyyən edir. Platformaya daxil olmaqla bu şərtləri qəbul etmiş sayılırsınız."
      toc={sections}
    >
      {sections.map((s, i) => (
        <LegalSection key={s.id} id={s.id} n={i + 1} title={s.title}>
          <LegalText text={s.content} />
        </LegalSection>
      ))}
    </LegalPage>
  );
}
