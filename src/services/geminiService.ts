/**
 * Gemini API Frontend Service
 * Ported from working version in copy-of-workigom1
 */

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export const generateSwapDescription = async (title: string, amount: number): Promise<string> => {
    if (!API_KEY) {
        console.error("VITE_GEMINI_API_KEY is missing in .env");
        return "API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.";
    }

    const prompt = `
        "Workigom" adlı yemek kartı takas platformunda listelenecek bir ürün için satış açıklaması yaz.
        
        Ürün Bilgileri:
        Başlık: ${title}
        Fiyat: ${amount} TL (Yemek Kartı Bakiyesi Karşılığı)
        
        GÖREV:
        Kısa, samimi, satış odaklı ve Türkçe bir açıklama oluştur.
        Özellikle alıcıların Sodexo, Multinet, Ticket gibi yemek kartı bakiyeleriyle ödeme yapabileceğini cazip bir şekilde vurgula.
        Emojiler kullan.
        Maksimum 400 karakter olsun.
    `;

    try {
        const response = await fetch(`${API_URL}?key=${API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API Error Response:", data);
            throw new Error(data.error?.message || "Gemini API error");
        }

        return data.candidates?.[0]?.content?.parts?.[0]?.text || "Açıklama üretilemedi.";
    } catch (error) {
        console.error("Gemini Service Error:", error);
        return "Yapay zeka şu an meşgul, lütfen daha sonra tekrar deneyin veya açıklamayı manuel yazın.";
    }
};
