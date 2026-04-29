export const metadata = {
  title: "Yayın İlkeleri | Bolu Haber",
};

export default function YayinIlkeleriPage() {
  return (
    <>
      <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase border-b pb-4">YAYIN İLKELERİ</h1>
      
      <p className="text-lg text-gray-700 font-medium mb-8">
        Bolu Haber olarak, dijital gazetecilik meslek ilkelerine ve evrensel basın ahlak kurallarına tam uyum sağlamayı taahhüt ediyoruz. Habercilik anlayışımızın temel taşları şunlardır:
      </p>

      <div className="space-y-6">
        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Tarafsızlık ve Doğruluk</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Haberlerimiz, hiçbir siyasi, ticari veya kişisel çıkar gözetilmeksizin, nesnel gerçekliğe uygun olarak hazırlanır. Teyit edilmemiş hiçbir bilgi yayına alınmaz.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Kamu Yararı</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Yayın politikamızın merkezinde Bolu halkının ve tüm vatandaşların haber alma hakkı ile kamu yararı bulunur.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Özel Hayata Saygı</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Kişilerin özel hayatının gizliliğine saygı duyulur; kamu yararı gerektirmedikçe kişisel haklara saldırı niteliği taşıyan içeriklere yer verilmez.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Masumiyet Karinesi</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Yargı kararıyla kesinleşmedikçe hiç kimse suçlu ilan edilemez ve haberlerde peşin hükümlü ifadeler kullanılamaz.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Cevap ve Düzeltme Hakkı</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Maddi hata içeren haberlerde, ilgili kişi ve kurumların cevap ve düzeltme hakkına saygı gösterilir ve gerekli düzeltmeler hızla yapılır.
          </p>
        </div>
      </div>
    </>
  );
}
