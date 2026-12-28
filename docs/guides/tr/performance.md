---
title: Performans
description: Nasıl ölçülür, karşılaştırılır ve paketler küçük tutulur.
---

Bu sitedeki Performans Laboratuvarı, tarayıcınızda gerçek bileşenlerle ölçüm yapar. `kaiwen benchmark` kayıt ve sunucuda çizim ölçümlerini terminalde çalıştırır.

Her raporda sürüm, ortam, mod, örnek sayısı, ısınma, ortanca, p75, p95 ve bilinen sınırlar bulunur. Yalnızca aynı makinede ve aynı modda alınan ölçümleri karşılaştırın:

```bash
kaiwen benchmark --out base.json
kaiwen benchmark --baseline base.json --threshold 0.25
```

Bir durum ancak ortanca eşiği aşarsa ve fark iki ölçümün oynamasından büyükse yavaşlamış sayılır.

## Paket boyutu

- İhtiyacınız olan girişten içe aktarın. `@kaiwen-ui/web` grafikleri, sözdizimi renklendirmeyi, formları ya da 3B'yi yanında getirmez.
- `BarChart` ve `XAxis` gibi grafik parçalarını `recharts` yerine `@kaiwen-ui/web/chart` girişinden alın. Kurulu ikinci bir `recharts` kopyası kutunun boyutunu öğrenemez ve grafik boş kalır.
- `@kaiwen-ui/web/orb`, `/highlight`, `/chart` ve `/response` girişlerini gerektiğinde yükleyin.
- `getTemplate(id).load` her seferinde tek bir sayfa ailesini yükler.
- Depodaki `pnpm bundle` her bileşenin ham, küçültülmüş ve sıkıştırılmış boyutunu ölçer.

## Uzun içerik

`virtualHeight` verilen `DataTable` ve `VirtualTree` yalnızca görünen satırları çizer. Birkaç yüz satırdan sonra bunları ya da bir liste kütüphanesini kullanın. Satırlara kalıcı bir kimlik verin, satır çizimini hafif tutun.
