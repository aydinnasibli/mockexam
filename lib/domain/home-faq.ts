/**
 * The homepage FAQ, in one place.
 *
 * Read twice: the home page renders it as <details>, and the page's server
 * component wraps it in FAQPage JSON-LD. One array means the markup can never
 * describe a question the page does not display, which is the rule that makes
 * FAQ structured data legitimate rather than a violation.
 */
export const HOME_FAQ = [
  {
    q: 'Pulsuzdur?',
    a: 'Bəli, bütün sınaq imtahanları tam pulsuzdur. Sınağa hesab olmadan başlaya bilərsiniz; tam nəticəni görmək üçün pulsuz hesab yaratmaq kifayətdir. Heç bir kart məlumatı tələb olunmur.',
  },
  {
    q: 'Bal necə hesablanır?',
    a: 'Sınağı təslim etdikdən dərhal sonra balınız rəsmi çevirmə cədvəlləri ilə hesablanır. IELTS Writing esseləri isə 4 rəsmi meyarın hər biri üzrə ayrı bal və qısa rəy alır.',
  },
  {
    q: 'Sınağı neçə dəfə verə bilərəm?',
    a: 'Məhdudiyyət yoxdur. İstədiyiniz qədər təkrar verə bilərsiniz və hər bir cəhdiniz hesabınızda yadda saxlanılır.',
  },
  {
    q: 'İnternet kəsilsə nə olur?',
    a: 'Cavablarınız avtomatik yadda saxlanılır. İnternet bərpa olduqdan sonra imtahana qaldığınız yerdən davam edə bilərsiniz.',
  },
] as const;
