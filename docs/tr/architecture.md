Bir pnpm çalışma alanıdır. Paketler ayrı ayrı yayımlanır ve aynı sürümü paylaşır.

## Paketler

```text
tokens ── core ── web (@kaiwen-ui/web) ── desktop ── templates
   │        └──── native
   └── semantic ── inspector
manifest ── cli, mcp          design-lint
```

Tasarım değerleri yalnızca `tokens` içindedir. CSS değişkenleri, Tailwind teması, React Native teması ve TypeScript çıktısı ondan üretilir. `core` çeviriyi, saklama arayüzünü ve ortak tipleri içerir; DOM ya da React Native kodu içermez. `web` ve `native` aynı kavramları aynı ad ve çeşitlerle uygular, ama bileşen kodu paylaşmaz: bir yanda Radix ve CSS, diğer yanda RN Primitives ve Uniwind vardır.

`desktop` pencere çerçevesini, yan panelleri, ağaçları ve kısayolları ekler. Pencereyle bir `WindowAdapter` üzerinden konuşur; bu yüzden Tauri ve Electron isteğe bağlıdır ve tarayıcıda taklit bir pencere kullanılır.

`semantic` ve `inspector` isteğe bağlıdır. Bileşenler yalnızca bir `SemanticUIProvider` altındayken anlam kaydına bilgi verir, yoksa hook'lar hemen döner.

## Üretilen dosyalar

| Dosya                                | Kaynak                                | Komut           |
| ------------------------------------ | ------------------------------------- | --------------- |
| `tokens.generated.css`, mobil tema   | `packages/tokens/src/tokens.ts`       | `pnpm generate` |
| `packages/manifest/src/generated/*`  | Paket kaynakları, örnekler, rehberler | `pnpm generate` |
| `packages/examples/src/generated.ts` | Örnek dışa aktarımları                | `pnpm generate` |
| `registry/*.json`                    | Paket kaynakları ve katalog           | `pnpm registry` |

Katalog TypeScript kaynaklarından okunur: dışa aktarımlar, özellikler, çeşitler, bağımlılıklar ve tokenlar. Site, CLI, MCP sunucusu ve kaynak kaydı hep bu kataloğu okur, bu yüzden kodla çelişemezler. Katalog güncel değilse `pnpm generate:check` hata verir.

## Kaynaklar ve derlemeler

Çalışma alanında paketler, `source` dışa aktarma koşuluyla TypeScript kaynaklarına çözümlenir. Yayımlanan paketlerde düz `tsc` çıktısı olan `dist` bulunur: her modül ayrı dosyadır, böylece paketleyiciler kullanılmayanı atabilir.

## Örnekler

Her bileşenin `packages/examples` içinde bir örneği vardır. Site, Storybook, erişilebilirlik testleri ve katalog aynı dosyayı kullanır. Bir örneğin ne kadar yer kaplayacağını `stage.tsx` söyler.

Bir bileşenin diğer örnekleri `variants.tsx` içinde `Button_Sizes` gibi dışa aktarımlardır. Üstlerindeki yorum, İngilizce ve Türkçe başlıklarıdır.

## Kararlar

[docs/decisions](https://github.com/kaiwen-technologies/kaiwen-ui/tree/main/docs/decisions) klasörüne bakın.
