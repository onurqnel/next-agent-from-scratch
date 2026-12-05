Bu kontroller için `bun run dev` açık olmalı. Komutları ayrı bir terminalde çalıştır.

- [ ] Geçerli bir istek 200 döndürüyor. Cevapta `t1` satırı kural tarafından sınıflanmış (`"source":"rule"`), `t2` satırı ise `queued` durumunda:

  ```bash
  curl -i -X POST http://127.0.0.1:3001/api/runs -H 'content-type: application/json' \
    -d '{"transactions":[{"id":"t1","date":"2026-09-01","description":"Transfer between our own accounts","amountMinor":-50000,"currency":"CAD"},{"id":"t2","date":"2026-09-02","description":"Bluebird Cafe","amountMinor":-1840,"currency":"CAD"}]}'
  ```

- [ ] Satıra fazladan bir alan eklenince 400 dönüyor:

  ```bash
  curl -i -X POST http://127.0.0.1:3001/api/runs -H 'content-type: application/json' \
    -d '{"transactions":[{"id":"t1","date":"2026-09-01","description":"Coffee","amountMinor":-450,"currency":"CAD","isAdmin":true}]}'
  ```

- [ ] Bozuk JSON 400 döndürüyor ve sunucu çökmüyor:

  ```bash
  curl -i -X POST http://127.0.0.1:3001/api/runs -H 'content-type: application/json' -d '{bozuk'
  ```

- [ ] Boş liste 400 döndürüyor:

  ```bash
  curl -i -X POST http://127.0.0.1:3001/api/runs -H 'content-type: application/json' -d '{"transactions":[]}'
  ```

- [ ] Hata cevaplarında stack trace ya da şemanın iç ayrıntıları yok.
