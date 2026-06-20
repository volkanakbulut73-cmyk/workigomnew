import { Header } from '../components/landing/Header';
import { Footer } from '../components/landing/Footer';

const PrivacyPolicy = () => {
    return (
        <div className="bg-background-light min-h-screen overflow-x-hidden text-white flex flex-col">
            <Header />
            <main className="max-w-4xl mx-auto px-6 py-24 mt-16 text-gray-300 font-body flex-grow">
                <h1 className="text-4xl font-display font-bold text-white mb-8">Gizlilik Politikası</h1>
                
                <div className="space-y-6 leading-relaxed">
                    <p>
                        Son Güncelleme: {new Date().toLocaleDateString('tr-TR')}
                    </p>
                    
                    <section>
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">1. Giriş</h2>
                        <p>
                            Workigom olarak gizliliğinize saygı duyuyor ve kişisel verilerinizin güvenliğini sağlamak için azami özeni gösteriyoruz. Bu Gizlilik Politikası, web sitemizi ve hizmetlerimizi kullandığınızda bilgilerinizin nasıl toplandığını, kullanıldığını ve korunduğunu açıklamaktadır.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">2. Toplanan Bilgiler</h2>
                        <p>
                            Hizmetlerimizi kullanırken aşağıdaki bilgileri toplayabiliriz:
                        </p>
                        <ul className="list-disc pl-6 mt-2 space-y-2">
                            <li><strong>Kişisel Tanımlayıcı Bilgiler:</strong> Adınız, e-posta adresiniz ve iletişim bilgileriniz.</li>
                            <li><strong>Hesap Bilgileri:</strong> Profil detaylarınız, oluşturduğunuz talepler ve takas işlemleriniz.</li>
                            <li><strong>Kullanım Verileri:</strong> IP adresiniz, tarayıcı türünüz, cihaz bilgileriniz ve sitemizdeki hareketleriniz.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">3. Bilgilerin Kullanımı</h2>
                        <p>
                            Topladığımız bilgileri aşağıdaki amaçlarla kullanmaktayız:
                        </p>
                        <ul className="list-disc pl-6 mt-2 space-y-2">
                            <li>Hizmetlerimizi sunmak ve sürdürmek.</li>
                            <li>Kullanıcı deneyiminizi kişiselleştirmek ve iyileştirmek.</li>
                            <li>Size hizmetlerimizle ilgili güncellemeler, güvenlik uyarıları ve destek mesajları göndermek.</li>
                            <li>Kötüye kullanım ve dolandırıcılığı önlemek.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">4. Bilgilerin Paylaşımı</h2>
                        <p>
                            Kişisel verilerinizi üçüncü şahıslara satmıyoruz veya kiralamıyoruz. Ancak, yasal zorunluluklar doğrultusunda veya hizmetlerimizi sunmamıza yardımcı olan güvenilir iş ortaklarımızla (örneğin hosting sağlayıcıları) gizlilik sözleşmeleri çerçevesinde bilgi paylaşabiliriz.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">5. Veri Güvenliği</h2>
                        <p>
                            Kişisel verilerinizi yetkisiz erişim, değiştirme, ifşa etme veya imha etmeye karşı korumak için endüstri standardı güvenlik önlemlerini uyguluyoruz. Ancak, internet üzerinden hiçbir veri aktarımının %100 güvenli olamayacağını unutmayın.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">6. Haklarınız</h2>
                        <p>
                            Kişisel verilerinizle ilgili olarak; verilerinize erişme, düzeltme, silme veya işlenmesini kısıtlama haklarına sahipsiniz. Bu haklarınızı kullanmak için bizimle iletişim bölümünden bize ulaşabilirsiniz.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">7. İletişim</h2>
                        <p>
                            Bu Gizlilik Politikası ile ilgili soru, görüş veya talepleriniz için lütfen destek ekibimizle iletişime geçmekten çekinmeyin.
                        </p>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PrivacyPolicy;
