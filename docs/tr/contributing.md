Yardımınız için teşekkürler. Büyük bir değişiklikten önce bir konu açın, yön üzerinde baştan anlaşalım.

## Kurulum

Node 22.12 ya da üstü ve pnpm 11 gerekir.

```bash
pnpm install
pnpm generate
pnpm --filter @kaiwen-ui/docs dev
```

Site http://localhost:5180 adresinde çalışır ve paket kaynaklarını okur, değişiklikler hemen görünür.

## Kontroller

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

Mobil bileşenlerin kendi testleri vardır: `pnpm --filter @kaiwen-ui/native test`. CI bunların hepsini çalıştırır.

## Bileşen ekleme ya da değiştirme

1. Bileşeni platformunun paketinde yazın ve index dosyasından dışa aktarın.
2. Açıklamasını `packages/manifest/meta.ts` dosyasına, Türkçesini `packages/manifest/descriptions.tr.json` dosyasına ekleyin.
3. `packages/examples` (ya da `apps/mobile/src/examples`) içine bir örnek ekleyin. Testler, site ve Storybook aynı örneği kullanır.
4. Kullanıcının gördüğü metni İngilizce ve Türkçe olarak metin kataloğuna koyun.
5. `pnpm generate` çalıştırın ve üretilen dosyaları da gönderin.

Elle yazılmış renk ve boyut yerine tokenları, `ml-2` yerine `ms-2` gibi mantıksal özellikleri kullanın ve sayfayı klavyeyle deneyin. Hataların çoğunu `pnpm lint` bildirir. Görünümü [tasarım ilkeleri](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/DESIGN_PRINCIPLES.md) anlatır.

## Uyarlanan kod

Yalnızca lisansı uyumlu kod eklenebilir. İlk satırdaki kaynak yorumunu koruyun ve kararı `scripts/upstream/decisions.json` dosyasına yazın. Kaynak projelerde nelerin değiştiğini `pnpm upstream:check` listeler.

## Değişiklik istekleri

Her istekte tek bir konu olsun. Yayımlanan bir paket değiştiyse [değişiklik günlüğünde](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) "Unreleased" altına bir satır ekleyin. Neyi denediğinizi yazın, görsel değişikliklere ekran görüntüsü ekleyin.

Katkıda bulunarak çalışmanızın MIT lisansıyla yayımlanmasını kabul edersiniz.
