---
title: Erişilebilirlik
description: Bileşenlerin yaptıkları ve uygulamaya düşenler.
---

Bileşenler rolleri, odak yönetimini, klavye kullanımını, görünür odağı, azaltılmış hareketi ve yüksek karşıtlığı sağlar. Otomatik kontroller her örnekte axe çalıştırır. Bunlar sorunların yalnızca bir kısmını bulur; kütüphane henüz ekran okuyucuyla elle denetlenmedi.

Uygulamanızın sağlaması gerekenler:

- Yalnızca simgeden oluşan denetimler için bir ad. `IconButton` bunun için `label` ister.
- Her alan için bir etiket: aynı `id` ile `FieldLabel` ya da `aria-label`.
- Her iletişim kutusu için bir başlık. Tasarımda başlık yoksa `sr-only` kullanın.
- Tek bir `main` öğesi, sıralı başlıklar ve sayfayla birlikte değişen bir sayfa başlığı.
- Gezinmeden sonra odak: yeni başlığa ya da ana alana taşıyın.
- Konuşma içeren sesler için altyazı ya da döküm.

Mobil bileşenler alanları klavyenin üstünde tutar, sistemin yazı boyutuna uyar ve büyük dokunma alanları kullanır. VoiceOver ve TalkBack ile gerçek cihazlarda deneyin.

Denetleyicinin `web` ayarı adsız düğmeleri, etiketsiz alanları, başlıksız iletişim kutularını, iç içe denetimleri ve klavye desteği olmayan tıklamaları yakalar. Denetçinin erişilebilirlik sekmesi benzer kontrolleri açık sayfada yapar.
