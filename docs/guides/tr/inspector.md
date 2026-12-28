---
title: Denetçi
description: Geliştirirken sayfalara, bileşenlere, tokenlara ve olaylara bakın.
---

```tsx
const Inspector = React.lazy(() => import("@kaiwen-ui/inspector").then((m) => ({ default: m.Inspector })))
```

Üretim paketlerine girmemesi için onu yalnızca geliştirme sırasında ve gerektiğinde yükleyin. Sekmeler uygulama ağacını, ekrandaki bileşenleri, eylemleri, olayları, tokenları, erişilebilirlik ve tasarım bulgularını, çizim sürelerini gösterir. İlk dördü için anlam sağlayıcısı gerekir.

Denetçiden eylem çalıştırmak kapalıdır. `allowActions` bunu açar; deponun izin ve onay kontrolleri yine geçerlidir.

Dışa aktarma düğmesi bir anlık görüntü kaydeder. Terminalde `kaiwen semantic inspect kaiwen-snapshot.json` ile okuyun.
