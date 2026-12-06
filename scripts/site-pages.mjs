// Statik kurumsal sayfalar: Gizlilik, Hakkında, (e-posta tanımlıysa) İletişim. İçerik sitenin gerçek davranışına göre yazıldı
// (assets/privacy-*.js, telemetry-*.js, signin-*.js). Hukuki danışmanlık değildir; değişiklikte bu dosya güncellenmeli.
export const UPDATED = '6 Aralık 2026';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function sitePages(contactEmail = '') {
  const mail = String(contactEmail || '').trim();
  const contactLine = mail ? `<p>Soruların ve veri taleplerin için: <a href="mailto:${esc(mail)}">${esc(mail)}</a></p>` : '';
  const pages = [
    {
      slug: 'gizlilik', title: 'Gizlilik Politikası | Oyun Radarı',
      desc: 'Oyun Radarı hangi verileri toplar, nasıl kullanır ve KVKK kapsamındaki haklarını nasıl kullanabilirsin.',
      body: `<h1>Gizlilik Politikası</h1><p><small>Son güncelleme: ${UPDATED}</small></p>
<p>Oyun Radarı (oyunradari.com), oyun fiyatlarını mağazalar arasında karşılaştıran ve indirimleri takip etmeni sağlayan bir sitedir. Bu sayfa, hangi verilerin neden işlendiğini açıklar. Veri sorumlusu site işletmecisidir; 6698 sayılı KVKK kapsamındaki taleplerini aşağıdaki iletişim yoluyla iletebilirsin.</p>
<h2>Giriş yapmadan kullanım</h2><p>Siteyi hesap açmadan gezebilirsin. Tema, dil, favori ve benzeri tercihlerin yalnızca bu cihazın tarayıcı depolamasında tutulur ve bize gönderilmez. Bu depolama sitenin çalışması için gereklidir.</p>
<h2>Hesap açarsan</h2><p>E-posta adresin ve (seçersen) Google veya Apple ile giriş bilgin kimlik doğrulama için işlenir. Favorilerin, listelerin, notların, yorumların ve oyun günlüğün hesabına bağlı olarak saklanır. Steam hesabını bağlarsan yalnızca herkese açık Steam kimliğin saklanır; Steam şifren bize hiç gelmez.</p>
<h2>İsteğe bağlı ölçüm (varsayılan kapalı)</h2><p>Hata izleme ve anonim kullanım sayacı yalnızca gizlilik tercihlerinde izin verirsen çalışır. Çerez, kimlik, IP adresi veya arama metni saklanmaz; hata metinlerinden e-posta ve jetonlar silinir. Tercihini istediğin zaman değiştirebilirsin.</p>
<h2>Reklamlar ve Google</h2><p>Sitede Google AdSense ile reklam gösterilebilir. Bu durumda Google ve ortakları, reklamları göstermek ve ölçmek için çerez ve benzeri teknolojiler kullanabilir. Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com/" rel="noopener">Google Reklam Ayarları</a> sayfasından kapatabilirsin; ayrıntılar için <a href="https://policies.google.com/technologies/ads" rel="noopener">Google'ın reklam politikası</a> sayfasına bak. Yazı tipleri Google Fonts üzerinden yüklenir; bu sırada IP adresin Google'a ulaşır.</p>
<h2>Fiyat verisi ve mağaza bağlantıları</h2><p>Gösterilen fiyatlar mağazalardan otomatik toplanır; bu veriler kişisel veri içermez. Mağaza sitelerine geçtiğinde o sitelerin kendi gizlilik politikaları geçerlidir.</p>
<h2>Verilerin üzerindeki haklarının kullanımı</h2><p>Sitede, gizlilik penceresinden verilerini JSON olarak indirebilir, bu cihazdaki kayıtları silebilir ve (girişliysen) hesabını ve tüm hesap verilerini kalıcı olarak silebilirsin. KVKK madde 11 kapsamındaki diğer talepler için aşağıdaki iletişim yoluyla bize yazabilirsin.</p>
<h2>Saklama ve güvenlik</h2><p>Hesap verilerin, sen silene kadar saklanır. Bağlantılar HTTPS ile korunur. Yine de internet üzerinden hiçbir aktarım tamamen risksiz değildir.</p>
${contactLine || '<p>İletişim bilgisi bu sayfada yayımlandığında buraya eklenecektir.</p>'}
<p>Bu politika zaman zaman güncellenebilir; geçerli sürüm her zaman bu sayfadadır.</p>`,
    },
    {
      slug: 'hakkinda', title: 'Hakkında | Oyun Radarı',
      desc: 'Oyun Radarı nedir, fiyatlar nereden gelir ve nasıl çalışır.',
      body: `<h1>Oyun Radarı Hakkında</h1>
<p>Oyun Radarı, oyuncuların aynı oyunun farklı mağazalardaki Türk lirası fiyatını tek ekranda görmesi ve indirimleri kaçırmaması için yapılmış bağımsız bir sitedir.</p>
<h2>Ne sunar?</h2><ul><li>PlayStation Store, Xbox, Epic Games, GOG ve çok sayıda anahtar mağazasının güncel TL fiyatlarını karşılaştırma.</li><li>Fiyat geçmişi, indirim takibi, favori ve liste oluşturma.</li><li>Oyun keşfi: türe göre öneriler, benzer oyunlar, çıkış tarihleri.</li></ul>
<h2>Fiyatlar nereden geliyor?</h2><p>Fiyatlar, mağazaların herkese açık sayfalarından ve katalog kaynaklarından düzenli olarak otomatik toplanır. Fiyat ve stok anlık değişebilir; satın almadan önce mağaza sayfasında doğrula. Her sayfada son kontrol tarihi gösterilir.</p>
<h2>Bağımsızlık</h2><p>Oyun Radarı hiçbir mağazanın resmî sitesi değildir ve onlarla bağlantılı değildir. Marka adları ilgili sahiplerine aittir. Site, reklam geliri elde edebilir; bu, gösterilen fiyatları etkilemez.</p>
<p><a href="/gizlilik/">Gizlilik Politikası</a></p>`,
    },
  ];
  if (mail) pages.push({ slug: 'iletisim', title: 'İletişim | Oyun Radarı', desc: 'Oyun Radarı ile iletişime geç.', body: `<h1>İletişim</h1><p>Öneri, hata bildirimi, fiyat düzeltmesi ve veri talepleri için:</p><p><a href="mailto:${esc(mail)}">${esc(mail)}</a></p>` });
  return pages;
}
