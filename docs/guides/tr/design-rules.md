---
title: Tasarım kuralları
description: Kaiwen arayüzleri nasıl görünür, nasıl davranır ve neden.
---

Kaiwen UI, insanların bütün gün açık tuttuğu araçlar içindir. İçerik görünsün diye arayüz sessiz kalır.

## Yapı

- Alanları bir yüzey tonu ya da bir piksellik kenarlıkla ayırın. Her şeyi karta koymayın, kartın içine asla kart koymayın.
- Her alanda tek bir ana eylem olsun. Geri kalanı çerçeveli düğme, silik düğme ya da menü öğesidir.
- Gezinme sıkıdır, içeriğin yeri boldur. Okuma genişliği 70 karakter civarında kalır.
- Tekrar eden şeyler satır ya da tablodur. Kartı yalnızca öğelerin görseli varsa ya da biçimleri farklıysa kullanın.

## Renk

- Arayüzü nötr yüzeyler taşır. Marka rengi süs için değil, odak, bağlantı ve seçim içindir.
- Durum renklerinin yanında her zaman yazı ya da simge olur.
- `bg-surface`, `text-muted-foreground` ve `border-border` gibi tokenları kullanın. Elle yazılan renkler temaya uymaz.

## Yazı ve simgeler

- Arayüz yazısı sıkı yoğunlukta 13 px, içerik 14 ile 16 px arasıdır. Üç kalınlık vardır: 400, 500 ve 600.
- Simgeler Lucide'dır; 14 ya da 16 px, çizgi kalınlığı 1,6. 12 px bir durumu gösterir, 18 px etkinlik çubukları içindir.
- Yalnızca cümlenin ilk harfi büyük yazılır. Düğmeler ne olacağını söyler: "Tamam" değil, "Dosyayı sil".

## Biçim ve derinlik

- Köşe yuvarlaklığı 3 ile 10 px arasıdır. Tam yuvarlak yalnızca profil resimleri ve durum noktaları içindir.
- Yalnızca yüzen öğelerin gölgesi olur: menülerde `shadow-floating`, iletişim kutularında `shadow-dialog`.
- Renk geçişi, cam ya da parlama yoktur.

## Hareket

- Hareket, bir şeyin nereden geldiğini anlatır. 70 ile 190 ms neredeyse her şeye yeter, en fazlası 240 ms'dir.
- İlerleme ve canlı ses dışında hiçbir şey kendiliğinden hareket etmez.
- Azaltılmış hareket ayarı hareketi kaldırır, durum değişikliğini korur.

## Yoğunluk

`compact` masaüstü, `comfortable` web, `touch` telefon içindir. Boyutlar `--k-*` değişkenlerinden gelir. Bu yüzden sabit yükseklik yerine `size` özelliğini ya da `h-(--k-control)` sınıfını kullanın.

## Kontrol listesi

1. Yalnızca klavyeyle, odak görünür biçimde çalışır.
2. Açık, koyu ve yüksek karşıtlıkta çalışır.
3. Kelimeleri daha uzun olan Türkçede çalışır, Arapçada aynalanır.
4. Yükleniyor, boş ve hata durumları vardır.
5. 320 px genişlikte çalışır ya da en küçük boyutunu belirtir.
