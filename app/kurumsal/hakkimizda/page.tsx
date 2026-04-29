export const metadata = {
  title: "Hakkımızda | Bolu Haber",
};

export default function HakkimizdaPage() {
  return (
    <>
      <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase border-b pb-4">HAKKIMIZDA</h1>
      
      <p className="text-lg text-gray-700 font-medium mb-8">
        Bolu'nun Dijital Hafızası: Bolu Haber
      </p>

      <div className="space-y-6 text-gray-700 leading-relaxed">
        <p>
          Bolu Haber, Bolu merkezi ve tüm ilçelerindeki gelişmeleri en hızlı, tarafsız ve doğru şekilde kamuoyuna ulaştırmak amacıyla kurulmuş bağımsız bir dijital medya platformudur.
        </p>
        <p>
          Yerel haberciliğin evrensel standartlarda yapılabileceğine inanan kadromuzla; ekonomiden siyasete, spordan kültür-sanata kadar geniş bir yelpazede içerik üretiyoruz. İlkeli gazetecilik anlayışımız gereği, teyit edilmemiş hiçbir bilgiyi okuyucularımıza sunmuyor, Bolu halkının haber alma hakkını her şeyin üstünde tutuyoruz. Gücünü sadece okuyucusundan alan Bolu Haber, şehrin en güvenilir haber kaynağı olma vizyonuyla yayın hayatına devam etmektedir.
        </p>
      </div>
    </>
  );
}
