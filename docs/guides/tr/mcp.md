---
title: MCP sunucusu
description: Kodlama asistanları kütüphaneyi okuyabilsin.
---

```bash
kaiwen mcp init --client claude
```

Bu komut sunucuyu `.mcp.json` dosyasına yazar. `cursor` ve `vscode` kendi dosyalarını kullanır. Elle:

```json
{ "mcpServers": { "kaiwen-ui": { "command": "npx", "args": ["-y", "@kaiwen-ui/mcp"] } } }
```

| Araç             | Döndürdüğü                                                      |
| ---------------- | --------------------------------------------------------------- |
| `search`, `list` | Bileşenler, bloklar, yerleşimler, şablonlar, hook'lar           |
| `get_item`       | Özellikler, çeşitler, örnek, erişilebilirlik, kurulum komutları |
| `get_guide`      | Bu rehberler                                                    |
| `get_tokens`     | Token değerleri                                                 |
| `validate_theme` | Tema sorunları ve dışa aktarma                                  |
| `list_starters`  | Hazır başlangıçlar ve komutlar                                  |
| `get_coverage`   | Kaynak projelerin kapsamı                                       |

Rehberler `kaiwen://guides/` altında kaynak olarak da bulunur.

Sunucu salt okunurdur. Kendi paketindeki veriden yanıt verir; dosya, ağ ya da kabuk erişimi yoktur. Uygulamanızı göremez; bunun için anlamsal arayüz rehberinde anlatılan ve her uygulamanın kendisinin kurması gereken çalışma zamanı köprüsü gerekir.
