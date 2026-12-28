---
title: Komut satırı
description: Bileşen bulun, proje oluşturun ve kontrol edin.
---

```bash
npx kaiwen-ui --help
```

Projeye `kaiwen-ui` kurduktan sonra komutun adı `kaiwen` olur.

| Komut                                       | Sonuç                                |
| ------------------------------------------- | ------------------------------------ |
| `kaiwen search components "audio recorder"` | Sıralı eşleşmeler                    |
| `kaiwen info button`                        | Özellikler, örnek, kurulum komutları |
| `kaiwen list templates --category audio`    | Kütüphanenin içeriği                 |
| `kaiwen create my-app`                      | Yeni proje                           |
| `kaiwen lint --fix`                         | Tasarım kuralları                    |
| `kaiwen theme validate theme.json`          | Hatalar ve karşıtlık                 |
| `kaiwen semantic inspect tree.json`         | Anlık görüntü, ağaç olarak           |
| `kaiwen benchmark --baseline base.json`     | Süreler ve yavaşlamalar              |
| `kaiwen doctor`                             | Kurulum sorunları                    |
| `kaiwen mcp init`                           | Düzenleyici için MCP kaydı           |

`--format json` her yerde çalışır. Çıkış kodları: 0 başarılı, 1 bulgu var, 2 yanlış kullanım.

CLI yalnızca dosyalarla çalışır, çalışan bir uygulamaya asla bağlanmaz. Bileşenler shadcn CLI ile kopyalanır, kaynak kaydı rehberine bakın.
