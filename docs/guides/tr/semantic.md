---
title: Anlamsal arayüz
description: Araçlara çalışan arayüzün okunabilir bir tanımını verin.
---

Anlam kaydı; sayfaların, denetimlerin ve eylemlerin bellekte tutulan, isteğe bağlı bir tanımıdır. Test araçları, sesle kontrol, asistanlar ve denetçi, DOM'a bakıp tahmin etmek yerine bunu kullanabilir. Sağlayıcıyı ekleyene kadar kapalıdır.

```tsx
import { SemanticUIProvider, SemanticPage, useSemanticAction } from "@kaiwen-ui/semantic"

;<SemanticUIProvider enabled={import.meta.env.DEV}>
  <SemanticPage id="page.document" title="Document">
    <Editor />
  </SemanticPage>
</SemanticUIProvider>
```

```tsx
useSemanticAction({
  id: "document.save",
  label: "Save document",
  effect: "write",
  exposed: true,
  execute: () => save(),
})
```

## Kurallar

- Kimlikler kalıcıdır ve size aittir: üretilmiş bir değer değil, `document.save`. Aynı anda açık birkaç kopya aynı kimliği paylaşabilir, `instanceId` onları ayırır.
- Birden çok React kökü tek bir depoyu paylaşabilir. React örnekleri her kökte ayrı numaraladığı için her `createRoot` çağrısına kendi `identifierPrefix` değerini verin.
- Ek bilgiler düz JSON'dur. `password`, `token` ya da `value` gibi özel görünen anahtarlar atılır. Alan içerikleri, mesaj metinleri ve ses asla toplanmaz.
- `getApplicationTree()` kapalı olsalar bile kayıtlı sayfaları içerir. `getRuntimeTree()` o anda ekranda olanları içerir.

## Eylemler

`store.execute(id, params, { source })` sırayla şunları kontrol eder: eylem var mı, kullanılabilir mi, izinler, parametreler, `authorize` ve onay. Otomasyon ve dış istemciler yalnızca `exposed: true` olan eylemleri görür. Geri alınamayan eylemler `confirm` ile sorar; `confirm` işlevi yoksa reddedilir.

## Çalışma zamanı köprüsü

`createRuntimeBridge(store, options)`, dışarıdan tek bir istemcinin sizin seçtiğiniz bir bağlantı üzerinden çalışan uygulamayla konuşmasını sağlar. Varsayılan olarak hiçbir yetki verilmez:

```ts
const bridge = createRuntimeBridge(store, {
  capabilities: ["application-tree", "actions", "execute"],
  authorize: (credentials) => credentials === sessionToken,
  scope: { actionIds: ["document.save"] },
  rateLimit: 30,
  onAudit: (entry) => log(entry),
})
socket.onmessage = async (e) => socket.send(JSON.stringify(await bridge.handle(JSON.parse(e.data), token)))
```

İstemci `hello` ile başlar ve verilen yetkileri öğrenir. Bunların dışındaki istekler reddedilir. `close()` süren eylemleri iptal eder. Köprünün dosyaya, kabuğa ya da DOM'a erişimi yoktur ve yukarıdaki kontrolleri atlayamaz. Kaiwen MCP sunucusu bu köprüye bağlanmaz.

## Maliyeti

Sağlayıcı yoksa bileşenler kayıt yapmaz. Performans Laboratuvarı iki durumu da ölçer.
