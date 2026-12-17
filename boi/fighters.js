/* ПОЗОВ — список бійців і налаштування гри.
   Найпростіше додавати бійців прямо в грі: клавіша B (або кнопка «Бійці») → «+ Новий боєць».
   Тут — бійці, які мають бути на будь-якому комп'ютері (лежать на сайті).
   Поля:
     id     — латиницею, без пробілів
     name   — ім'я на екрані (коротко, до ~12 літер)
     tag    — підпис під іменем на екрані вибору
     sup    — суперудар (предмет): konst | kodeks | papka | kava | moneta | molotok | kalk | zvit |
              godynnyk | snizh | terezy | bandura | gavel | telefon | ruchka
     supName— як суперудар називається на екрані
     supHit — напис, коли суперудар влучив (за замовч. «ПОСТАНОВЛЕНО!»)
     look   — одяг і кольори (#rrggbb): body ('f' = жіноче тіло), skin, hair, hairStyle (short|slick|bun|bob|long|curly|bald),
              suit (піджак; null = без піджака), shirt, tie (null = без краватки), pants, skirt (null = штани),
              shoes, glasses (true/false), beard (колір або null)
     photo  — (необов'язково) фото обличчя: 'boi/foto/імя.png' (краще PNG без фону) або jpg.
              crop: {x, y, s} — квадрат навколо голови в частках фото (0..1): x,y = лівий верхній кут, s = сторона.
              Без crop береться верхня середина фото.
     head   — (необов'язково) готова піксельна голова (png або data:image/png... з редактора).
     real   — (необов'язково) справжнє обличчя без фону (png) — показується в заставці суперудару.
*/
window.BOI_CONFIG = {
  title: 'ПОЗОВ',              // назва гри на першому екрані
  subtitle: 'НОВОРІЧНЕ ЗАСІДАННЯ',
  roundTime: 60,               // секунд на раунд
  winsNeeded: 2,               // скільки раундів треба виграти (2 = до двох перемог)
  hp: 100
};

window.BOI_FIGHTERS = [
  // Команда АО «Креденс» (імена, посади й фото — з credence.com.ua/team)
  {
    id: 'farynnyk', name: 'ФАРИННИК', tag: 'Засновник. Старший партнер',
    sup: 'konst', supName: 'КОНСТИТУЦІЯ УКРАЇНИ', supHit: 'ПОСТАНОВЛЕНО!',
    head: 'boi/foto/head/farynnyk.png?v=13', real: 'boi/foto/real/farynnyk.png?v=13', photo: 'boi/foto/farynnyk.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#e0a98a', hair: '#c9c6c0', hairStyle: 'short', suit: '#1f2740', shirt: '#f1eee8', tie: '#5a2a5e', pants: '#1a2136', shoes: '#120e0b', glasses: false, beard: null }
  },
  {
    id: 'trekke', name: 'ТРЕККЕ', tag: 'Керуючий партнер',
    sup: 'godynnyk', supName: 'ДЕДЛАЙН ДЛЯ ВСІХ', supHit: "ЧАС ВИЙШОВ!",
    head: 'boi/foto/head/trekke.png?v=13', real: 'boi/foto/real/trekke.png?v=13', photo: 'boi/foto/trekke.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#e0a582', hair: '#4a3324', hairStyle: 'short', suit: '#56709e', shirt: '#f1eee8', tie: null, pants: '#2e3b5a', shoes: '#120e0b', glasses: false, beard: '#5a4636' }
  },
  {
    id: 'hubskyi', name: 'ГУБСЬКИЙ', tag: 'Старший партнер',
    sup: 'gavel', supName: 'ОСТАТОЧНЕ РІШЕННЯ', supHit: "ОСТАТОЧНО!",
    head: 'boi/foto/head/hubskyi.png?v=13', real: 'boi/foto/real/hubskyi.png?v=13', photo: 'boi/foto/hubskyi.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#e6b08e', hair: '#1c1512', hairStyle: 'short', suit: '#23252c', shirt: '#f1eee8', tie: null, pants: '#1c1e24', shoes: '#120e0b', glasses: false, beard: null }
  },
  {
    id: 'pohoretskyi', name: 'ПОГОРЕЦЬКИЙ', tag: 'Радник. Адвокат',
    sup: 'terezy', supName: 'ТЕРЕЗИ ФЕМІДИ', supHit: "ЗВАЖЕНО!",
    head: 'boi/foto/head/pohoretskyi.png?v=13', real: 'boi/foto/real/pohoretskyi.png?v=13', photo: 'boi/foto/pohoretskyi.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#e0a98a', hair: '#b9a99a', hairStyle: 'bald', suit: '#1f2d55', shirt: '#f1eee8', tie: '#8a1f2a', pants: '#1a2444', shoes: '#120e0b', glasses: false, beard: null }
  },
  {
    id: 'humeniuk', name: 'ГУМЕНЮК', tag: 'Радник',
    sup: 'papka', supName: 'ПРАВОВИЙ ВИСНОВОК', supHit: "ОБҐРУНТОВАНО!",
    head: 'boi/foto/head/humeniuk.png?v=13', real: 'boi/foto/real/humeniuk.png?v=13', photo: 'boi/foto/humeniuk.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#e0a98a', hair: '#c9c6c0', hairStyle: 'bald', suit: '#1b1c22', shirt: '#f1eee8', tie: '#2c4c9a', pants: '#17181d', shoes: '#120e0b', glasses: false, beard: null }
  },
  {
    id: 'morozova', name: 'МОРОЗОВА', tag: 'Адвокат',
    sup: 'snizh', supName: 'МОРОЗНА ПОСТАНОВА', supHit: "ЗАМОРОЖЕНО!",
    head: 'boi/foto/head/morozova.png?v=13', real: 'boi/foto/real/morozova.png?v=13', photo: 'boi/foto/morozova.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0bf98', hair: '#d8b56a', hairStyle: 'bob', suit: '#3a3b40', shirt: '#3a3b40', tie: null, pants: '#2a2b30', skirt: '#3a3b40', shoes: '#141015', glasses: false, beard: null }
  },
  {
    id: 'bandurka', name: 'БАНДУРКА', tag: 'Адвокат',
    sup: 'bandura', supName: 'ДУМА ПРО ПЕРЕМОГУ', supHit: "ЗІГРАНО!",
    head: 'boi/foto/head/bandurka.png?v=13', real: 'boi/foto/real/bandurka.png?v=13', photo: 'boi/foto/bandurka.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#f0bf98', hair: '#4a3324', hairStyle: 'short', suit: '#22356e', shirt: '#c9d6ea', tie: '#2a3560', pants: '#1d2b55', shoes: '#120e0b', glasses: false, beard: null }
  },
  {
    id: 'naumenko', name: 'НАУМЕНКО', tag: 'Адвокат',
    sup: 'kodeks', supName: 'ЦИВІЛЬНИЙ КОДЕКС', supHit: "ЗА КОДЕКСОМ!",
    head: 'boi/foto/head/naumenko.png?v=13', real: 'boi/foto/real/naumenko.png?v=13', photo: 'boi/foto/naumenko.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0c4a4', hair: '#1c1512', hairStyle: 'long', suit: '#1b1b1f', shirt: '#f6f3ee', tie: '#141015', pants: '#1b1b1f', shoes: '#141015', glasses: false, beard: null }
  },
  {
    id: 'morhunova', name: 'МОРГУНОВА', tag: 'Адвокат',
    sup: 'kava', supName: 'КАВА ПЕРЕД ЗАСІДАННЯМ', supHit: "ПІДБАДЬОРЕНО!",
    head: 'boi/foto/head/morhunova.png?v=13', real: 'boi/foto/real/morhunova.png?v=13', photo: 'boi/foto/morhunova.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0c4a4', hair: '#6b4a32', hairStyle: 'long', suit: '#9fb7d6', shirt: '#dfe8f3', tie: null, pants: '#8ea7c8', shoes: '#d8d0c0', glasses: false, beard: null }
  },
  {
    id: 'kykot', name: 'КИКОТЬ', tag: 'Адвокат',
    sup: 'molotok', supName: 'ПЕЧАТКА «ЗАДОВОЛЕНО»', supHit: "ЗАДОВОЛЕНО!",
    head: 'boi/foto/head/kykot.png?v=13', real: 'boi/foto/real/kykot.png?v=13', photo: 'boi/foto/kykot.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0c4a4', hair: '#6a4a34', hairStyle: 'long', suit: '#8a8a86', shirt: '#2a2a2e', tie: null, pants: '#2a2a2e', shoes: '#141015', glasses: false, beard: null }
  },
  {
    id: 'karelina', name: 'КАРЕЛІНА', tag: 'Адвокат',
    sup: 'zvit', supName: 'ПОЗОВНА ЗАЯВА', supHit: "ПОЗОВ ПОДАНО!",
    head: 'boi/foto/head/karelina.png?v=13', real: 'boi/foto/real/karelina.png?v=13', photo: 'boi/foto/karelina.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0c4a4', hair: '#2a1c14', hairStyle: 'long', suit: '#ece9e2', shirt: '#2a2a2e', tie: null, pants: '#2a2a2e', shoes: '#141015', glasses: false, beard: null }
  },
  {
    id: 'fanshtein', name: 'ФАНШТЕЙН', tag: 'Адвокат',
    sup: 'kalk', supName: 'РОЗРАХУНОК ЗБИТКІВ', supHit: "ПОРАХОВАНО!",
    head: 'boi/foto/head/fanshtein.png?v=13', real: 'boi/foto/real/fanshtein.png?v=13', photo: 'boi/foto/fanshtein.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0bf98', hair: '#c9a46a', hairStyle: 'long', suit: null, shirt: '#f4f1ea', tie: null, pants: '#1b1b1f', shoes: '#141015', glasses: false, beard: null }
  },
  {
    id: 'osipova', name: 'ОСІПОВА', tag: 'Юрист',
    sup: 'telefon', supName: 'ТЕРМІНОВИЙ ДЗВІНОК', supHit: "НА ЗВ'ЯЗКУ!",
    head: 'boi/foto/head/osipova.png?v=13', real: 'boi/foto/real/osipova.png?v=13', photo: 'boi/foto/osipova.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0c4a4', hair: '#e3cfa0', hairStyle: 'long', suit: '#efe6d6', shirt: '#f6f1e6', tie: null, pants: '#e6dccb', shoes: '#d8d0c0', glasses: false, beard: null }
  },
  {
    id: 'horbatok', name: 'ГОРБАТОК', tag: 'Адвокат',
    sup: 'moneta', supName: 'СТЯГНЕННЯ БОРГУ', supHit: "СТЯГНУТО!",
    head: 'boi/foto/head/horbatok.png?v=13', real: 'boi/foto/real/horbatok.png?v=13', photo: 'boi/foto/horbatok.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { body: 'f', skin: '#f0c4a4', hair: '#d8b56a', hairStyle: 'long', suit: null, shirt: '#f6f3ee', tie: null, pants: '#2b3550', shoes: '#141015', glasses: false, beard: null }
  },
  {
    id: 'zaporozhchenko', name: 'ЗАПОРОЖЧЕНКО', tag: 'Юрист',
    sup: 'ruchka', supName: 'ПІДПИС ПІД ДОГОВОРОМ', supHit: "ПІДПИСАНО!",
    head: 'boi/foto/head/zaporozhchenko.png?v=13', real: 'boi/foto/real/zaporozhchenko.png?v=13', photo: 'boi/foto/zaporozhchenko.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#f0c4a4', hair: '#7a5a3a', hairStyle: 'short', suit: '#2b3552', shirt: '#f1eee8', tie: null, pants: '#232c45', shoes: '#120e0b', glasses: false, beard: null }
  }
];
