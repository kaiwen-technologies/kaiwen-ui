---
title: Ses ve konuşma
description: Belirli bir servise bağlı olmayan kaydediciler, dalga biçimleri ve konuşma.
---

Ses bileşenleri hiçbir servisi çağırmaz. Bağdaştırıcıları siz verirsiniz:

```ts
import type { SpeechToTextAdapter, TextToSpeechAdapter } from "@kaiwen-ui/core"
```

Bağdaştırıcı bir oturum başlatır, ara ve kesin metni bildirir, istendiğinde durur. Böylece ElevenLabs, yerel bir model ya da kendi sunucunuz aynı şekilde çalışır.

- Mikrofon izni sayfa açılınca değil, biri kayda basınca istenir.
- Akışlar, ses bağlamları ve animasyon kareleri durunca ve bileşen kaldırılınca bırakılır.
- Kayıt değişince eski nesne adresleri geçersiz kılınır.
- Dalga biçimleri React çiziminin dışında, canvas üzerinde çizilir; ses düzeyi sayfayı yeniden çizdirmez.
- `Orb` için `three` ve `@react-three/fiber` gerekir. İsteğe bağlıdırlar ve yalnızca `@kaiwen-ui/web/orb` ile yüklenirler.

Servis anahtarlarını sunucunuzda tutun, tarayıcıya kısa ömürlü bir belirteç verin.
