// Ağıllı suvarma bölməsi: icazələr, kateqoriyalar, xüsusiyyətlər
//
// İşə salmaq (əvvəlcə bazanın yedəyini alın):
//   mongosh "<MONGO_URI>" db/migrations/2026-12-smart-irrigation.mongosh.js
//
// İdempotentdir: təkrar işə salınsa, mövcud qeydlər yenidən yaradılmır.

const SECTION = "smart-irrigation";
const n = (az, en, ru) => ({ az, en, ru });
const number = (suffix, extra = {}) => ({ name: "input", attrs: { type: "number", ...(suffix ? { suffix } : {}), ...extra } });
const text = (suffix) => ({ name: "input", attrs: { type: "text", translatable: false, ...(suffix ? { suffix } : {}) } });
const select = (extra = {}) => ({ name: "select", attrs: { multiple: false, ...extra } });
const filter = { showOnFilter: true };
const onCard = { showOnItem: true };

// 1) Rol icazələri: izolyasiya təmizləmə bölməsindəki hüquqlar kopyalanır
db.module_permissions.find({ "sections.key": "insulation-cleaning" }).forEach((doc) => {
  if (doc.sections.some((s) => s.key === SECTION)) return;
  const template = doc.sections.find((s) => s.key === "insulation-cleaning");
  db.module_permissions.updateOne({ _id: doc._id }, { $push: { sections: { ...template, key: SECTION } } });
  print(`module_permissions ${doc._id}: +${SECTION}`);
});

// 2) Kateqoriyalar
const CATEGORIES = [
  [n("Klapan kontrollerləri", "Valve controllers", "Контроллеры клапанов"), n("klapan-kontrollerleri", "valve-controllers", "kontrollery-klapanov")],
  [n("LoRaWAN şlüzləri", "LoRaWAN gateways", "LoRaWAN-шлюзы"), n("lorawan-sluzleri", "lorawan-gateways", "lorawan-shlyuzy")],
];
const categoryIds = CATEGORIES.map(([name, slug]) => {
  db.categories.updateOne({ section: SECTION, "slug.en": slug.en }, { $setOnInsert: { section: SECTION, name, slug } }, { upsert: true });
  return db.categories.findOne({ section: SECTION, "slug.en": slug.en })._id;
});

// 3) Qruplar və xüsusiyyətlər (bölmənin bütün kateqoriyalarına bağlanır)
const GROUPS = [
  {
    name: n("Əsas göstəricilər", "Key specifications", "Основные характеристики"),
    items: [
      {
        key: "device-type", name: n("Cihaz növü", "Device type", "Тип устройства"), component: select({ ...filter, ...onCard }),
        options: [n("Klapan kontrolleri", "Valve controller", "Контроллер клапанов"), n("LoRaWAN şlüzü", "LoRaWAN gateway", "LoRaWAN-шлюз")],
      },
      {
        key: "connectivity", name: n("Rabitə", "Connectivity", "Связь"), component: select({ multiple: true, ...filter, ...onCard }),
        options: ["LoRaWAN", "4G LTE", "Wi-Fi", "Bluetooth"].map((x) => n(x, x, x)),
      },
      { key: "frequency-plan", name: n("Tezlik planı", "Frequency plan", "Частотный план"), component: text() },
      { key: "valve-outputs", name: n("Klapan çıxışları", "Valve outputs", "Выходы на клапаны"), component: number(null, onCard) },
      {
        key: "power-source", name: n("Qidalanma", "Power supply", "Питание"), component: select({ multiple: true, ...filter }),
        options: [
          n("Batareya", "Battery", "Батарея"),
          n("Günəş paneli + batareya", "Solar panel + battery", "Солнечная панель + батарея"),
          n("Xarici DC", "External DC", "Внешнее DC"),
        ],
      },
    ],
  },
  {
    name: n("Texniki göstəricilər", "Technical specifications", "Технические характеристики"),
    items: [
      { key: "valve-voltage", name: n("Klapan impuls gərginliyi", "Valve pulse voltage", "Напряжение импульса клапана"), component: text("V") },
      { key: "lorawan-version", name: n("LoRaWAN versiyası", "LoRaWAN version", "Версия LoRaWAN"), component: text() },
      { key: "lorawan-class", name: n("LoRaWAN sinfi", "LoRaWAN class", "Класс LoRaWAN"), component: text() },
      { key: "tx-power", name: n("Ötürmə gücü", "Transmit power", "Мощность передачи"), component: text("dBm") },
      { key: "rx-sensitivity", name: n("Qəbul həssaslığı (SF12)", "Receive sensitivity (SF12)", "Чувствительность приёма (SF12)"), component: text("dBm") },
      { key: "range", name: n("Məsafə (açıq ərazi)", "Range (open area)", "Дальность (открытая местность)"), component: text("km") },
      { key: "lte-bands", name: n("4G LTE diapazonları", "4G LTE bands", "Диапазоны 4G LTE"), component: text() },
      { key: "battery", name: n("Batareya", "Battery", "Батарея"), component: text() },
      { key: "external-power", name: n("Xarici qidalanma", "External power", "Внешнее питание"), component: text("V DC") },
      { key: "operating-temperature", name: n("İş temperaturu", "Operating temperature", "Рабочая температура"), component: text("°C") },
      { key: "ip-rating", name: n("Qoruma dərəcəsi", "Protection rating", "Степень защиты"), component: text() },
    ],
  },
  {
    name: n("Ölçü və çəki", "Dimensions and weight", "Размеры и вес"),
    items: [
      { key: "dimensions", name: n("Ölçülər (U×E×H)", "Dimensions (L×W×H)", "Размеры (Д×Ш×В)"), component: text("mm") },
      { key: "weight", name: n("Çəki", "Weight", "Вес"), component: number("g") },
    ],
  },
];

GROUPS.forEach((group) => {
  let groupDoc = db.characteristic_groups.findOne({ section: SECTION, "name.en": group.name.en });
  if (!groupDoc) {
    const res = db.characteristic_groups.insertOne({
      name: group.name, section: SECTION,
      photo: { display: false, multiple: false, background: false }, hasDescription: false,
    });
    groupDoc = { _id: res.insertedId };
    print(`+ group ${group.name.az}`);
  }
  group.items.forEach((item) => {
    let charDoc = db.characteristics.findOne({ section: SECTION, key: item.key });
    if (!charDoc) {
      const res = db.characteristics.insertOne({
        name: item.name, key: item.key, section: SECTION, categories: categoryIds, group: groupDoc._id, component: item.component,
      });
      charDoc = { _id: res.insertedId };
      print(`+ char ${item.key}`);
    }
    (item.options || []).forEach((option) => {
      if (!db.characteristic_options.findOne({ characteristic: charDoc._id, "name.en": option.en })) {
        db.characteristic_options.insertOne({ name: option, section: SECTION, group: groupDoc._id, characteristic: charDoc._id });
      }
    });
  });
});

print("Hazırdır.");
