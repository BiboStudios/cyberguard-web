# CyberGuard — Rəqəmsal Təhlükəsizlik və Şəxsi Müdafiə Platforması

**CyberGuard**, internetdə icazəsiz paylaşılan foto, video və saxta profilləri aşkarlayan, eyni zamanda öz daxilində korporativ səviyyəli (Enterprise-Grade) kiber-təhlükəsizlik mexanizmlərini tətbiq edən müasir, mobil-yönümlü (**Mobile-First**) veb tətbiqdir.

---

## 🇦🇿 Əsas Xüsusiyyətlər (Azərbaycanca)

### 1. Korporativ Təhlükəsizlik Təbəqəsi
- **Unikal Ad və E-Poçt Yoxlanışı:** Qeydiyyat və profil redaktəsi zamanı `localStorage`-dəki bütün istifadəçilər üzrə real-vaxt (case-insensitive, trimmed) unikal ad və e-poçt yoxlanışı.
- **Brute-Force Müdafiəsi (60 Saniyəlik Blok):** 5 ardıcıl uğursuz giriş cəhdindən sonra giriş forması 60 saniyəlik geri sayım taymeri ilə bloklanır və hadisə Təhlükəsizlik Jurnalına yazılır.
- **SHA-256 Kriptoqrafik Şifrələmə:** Bütün şifrələr `Web Crypto API (SHA-256)` vasitəsilə heşlənir, açıq mətn (plain-text) şəklində saxlanılmır.
- **2FA (OTP) və Sima İmza:** İki mərhələli 6 rəqəmli təsdiq kodu (simulyasiya edilmiş SMS/Authenticator bildirişi ilə) və biometrik Sima İmza girişi.
- **XSS Mühafizəsi və Məlumatların Maskalanması:** Zərərli `<script>` və HTML inyeksiyalarının qarşısı alınır; telefon nömrələri və bank kartları (`**** **** **** 4242`) maskalanır.
- **Luhn Alqoritmi ilə Ödəniş Yoxlanışı:** 256-bit SSL ödəniş pəncərəsində kart nömrələri Luhn alqoritmi ilə yoxlanılır.
- **Sessiya Avto-Kilidi və Təhlükəsizlik Jurnalı:** 2 dəqiqəlik hərəkətsizlikdə ekran kilidlənir; bütün hadisələr **Təhlükəsizlik Jurnalında** qeyd olunur.

### 2. Əsas Ekranlar
- **Daxil Ol & Qeydiyyat:** Demo hesab (`istifadeci123@gmail.com` / `Password123!`), şifrə gücü göstəricisi (`Zəif` / `Orta` / `Güclü`).
- **Əsas Ekran:** Canlı təhlükəsizlik statusu, təhlükəsizlik faizi və **CyberGuard AI** köməkçisi.
- **Onlayn Skan:** Şəkillərin, videoların və saxta hesabların skanı, animasiyalı radar və **ETX** müraciəti.
- **Premium Abunəlik:** Birdəfəlik Skan, Aylıq (`40%` endirim nişanı) və İllik (`★`) tariflər.
- **Hesabım:** Profil məlumatlarının redaktəsi, Sima İmza, 2FA və Giriş Tarixçəsi.
- **Ödəniş və Təhlükəsizlik Admin Paneli:** Canlı KPI-lar, tariflərin redaktəsi, ödənişlərin geri qaytarılması (Refund) və Brute-Force bloklarının açılması (Unlock).

---

## 🇬🇧 Security Architecture & Features (English)

**CyberGuard** is a production-ready React + Vite + Tailwind CSS mobile-first cybersecurity platform built with strict client-side enterprise security controls:
- **SHA-256 Password Hashing:** Uses `window.crypto.subtle.digest('SHA-256', ...)` before persisting credentials to `localStorage`.
- **Brute-Force Lockout:** Tracks failed attempts per email/device; locks authentication for 60 seconds after 5 consecutive failures and logs the event.
- **Luhn Card Validation:** Validates payment card numbers using the Luhn checksum algorithm and stores only masked digits (`**** **** **** 1234`).
- **XSS Input Sanitization:** Detects and blocks `<script>`, `javascript:`, and event-handler payloads across all forms and AI chat inputs.
- **2FA & Inactivity Auto-Lock:** Supports 6-digit OTP verification and automatic session locking after 2 minutes of inactivity.

---

## 🚀 Quraşdırma və İşə Salma (Installation)

```bash
# 1. Asılılıqları quraşdırın / Install dependencies
npm install

# 2. Tətbiqi işə salın / Start development server
npm run dev

# 3. Production build yaradın / Build for production
npm run build
```

---

## 📦 GitHub-a Yükləmə (GitHub Deployment)

```bash
git init
git add .
git commit -m "feat: initial CyberGuard enterprise cybersecurity web app"
git branch -M main
git remote add origin https://github.com/<your-username>/cyberguard-web.git
git push -u origin main
```
