// Külək enerjisi bölməsi: turbin xüsusiyyətlərinin genişləndirilməsi
//
// İşə salmaq (əvvəlcə bazanın yedəyini alın):
//   mongosh "<MONGO_URI>" db/migrations/2026-12-wind-turbines.mongosh.js
//
// İdempotentdir: təkrar işə salınsa, mövcud qeydlər yenidən yaradılmır.
//
// 1) "Çıxış gərginliyi" seçimdən (12/24/48/220 V) mətn sahəsinə keçir:
//    istehsalçılar 240 V DC, 3×400 V AC kimi dəyərlər verir. Bölmədə bu
//    sahəni işlədən məhsul varsa, dəyişiklik edilmir.
// 2) Yeni xüsusiyyətlər əlavə olunur (bölmənin bütün kateqoriyalarına bağlanır).

const SECTION = "wind-energy";
const n = (az, en, ru) => ({ az, en, ru });
const number = (suffix, extra = {}) => ({ name: "input", attrs: { type: "number", ...(suffix ? { suffix } : {}), ...extra } });
const text = (suffix, extra = {}) => ({ name: "input", attrs: { type: "text", translatable: false, ...(suffix ? { suffix } : {}), ...extra } });
const select = (extra = {}) => ({ name: "select", attrs: { multiple: false, ...extra } });
const filter = { showOnFilter: true };
const onCard = { showOnItem: true };

const groupId = (en) => {
  const g = db.characteristic_groups.findOne({ section: SECTION, "name.en": en });
  if (!g) throw new Error(`group not found: ${en}`);
  return g._id;
};
const G_MAIN = groupId("Key specifications");
const G_TECH = groupId("Technical specifications");
const categoryIds = db.categories.find({ section: SECTION }).toArray().map((c) => c._id);

// 1) Çıxış gərginliyi -> mətn
const voltage = db.characteristics.findOne({ section: SECTION, key: "output-voltage" });
if (voltage && voltage.component.name === "select") {
  const used = db.products.countDocuments({ section: SECTION, "characteristicGroups.characteristics.item": voltage._id, "characteristicGroups.characteristics.value": { $nin: [null, "", []] } });
  if (used) {
    print(`output-voltage: ${used} products use it, left as select`);
  } else {
    db.characteristics.updateOne({ _id: voltage._id }, { $set: { component: text() } });
    const removed = db.characteristic_options.deleteMany({ characteristic: voltage._id }).deletedCount;
    print(`output-voltage: select -> text, options removed: ${removed}`);
  }
}

// 2) Yeni xüsusiyyətlər
const ITEMS = [
  {
    group: G_MAIN, key: "power-control", name: n("Güc tənzimlənməsi", "Power control", "Регулирование мощности"),
    component: select({ ...filter, ...onCard }),
    options: [
      n("Dəyişkən pər bucağı (pitch)", "Variable pitch", "Изменяемый угол лопастей (pitch)"),
      n("Stall tənzimləmə", "Stall control", "Срывное регулирование (stall)"),
      n("Quyruq qanadı ilə yayınma", "Tail-vane furling", "Увод хвостовым флюгером"),
    ],
  },
  {
    group: G_MAIN, key: "rotor-position", name: n("Rotorun yerləşməsi", "Rotor position", "Расположение ротора"),
    component: select(filter),
    options: [
      n("Küləyə qarşı (upwind)", "Upwind", "Наветренный (upwind)"),
      n("Külək arxasında (downwind)", "Downwind", "Подветренный (downwind)"),
    ],
  },
  { group: G_TECH, key: "cut-out-wind-speed", name: n("Dayanma külək sürəti", "Cut-out wind speed", "Скорость ветра отключения"), component: number("m/s") },
  { group: G_TECH, key: "survival-wind-speed", name: n("Maksimal dözümlülük küləyi", "Survival wind speed", "Максимальная выдерживаемая скорость ветра"), component: number("m/s") },
  { group: G_TECH, key: "rated-rpm", name: n("Nominal fırlanma sürəti", "Rated rotation speed", "Номинальная частота вращения"), component: number("rpm") },
  {
    group: G_TECH, key: "generator", name: n("Generator", "Generator", "Генератор"), component: select(),
    options: [n("3 fazalı, daimi maqnitli", "3-phase permanent magnet", "3-фазный на постоянных магнитах")],
  },
  { group: G_TECH, key: "annual-energy-5ms", name: n("İllik istehsal (orta külək 5 m/s)", "Annual energy (5 m/s mean wind)", "Годовая выработка (средний ветер 5 м/с)"), component: number("kWh") },
  { group: G_TECH, key: "noise", name: n("Səs-küy", "Noise", "Уровень шума"), component: text() },
  { group: G_TECH, key: "tower-height", name: n("Qüllə hündürlüyü", "Tower height", "Высота мачты"), component: text("m") },
  { group: G_TECH, key: "operating-temperature", name: n("İş temperaturu", "Operating temperature", "Рабочая температура"), component: text("°C") },
  { group: G_TECH, key: "ip-rating", name: n("Qoruma dərəcəsi", "Protection rating", "Степень защиты"), component: text() },
  { group: G_TECH, key: "design-life", name: n("Layihə xidmət müddəti (il)", "Design life (years)", "Расчётный срок службы (лет)"), component: number("") },
];

ITEMS.forEach((item) => {
  let charDoc = db.characteristics.findOne({ section: SECTION, key: item.key });
  if (!charDoc) {
    const res = db.characteristics.insertOne({
      name: item.name, key: item.key, section: SECTION, categories: categoryIds, group: item.group, component: item.component,
    });
    charDoc = { _id: res.insertedId };
    print(`+ char ${item.key}`);
  }
  (item.options || []).forEach((option) => {
    if (!db.characteristic_options.findOne({ characteristic: charDoc._id, "name.en": option.en })) {
      db.characteristic_options.insertOne({ name: option, section: SECTION, group: item.group, characteristic: charDoc._id });
    }
  });
});

print("Hazırdır.");
