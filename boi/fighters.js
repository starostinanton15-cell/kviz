/* ПОЗОВ — список бійців і налаштування гри.
   Найпростіше додавати бійців прямо в грі: клавіша B (або кнопка «Бійці») → «+ Новий боєць».
   Тут — бійці, які мають бути на будь-якому комп'ютері (лежать на сайті).
   Поля:
     id     — латиницею, без пробілів
     name   — ім'я на екрані (коротко, до ~12 літер)
     tag    — підпис під іменем на екрані вибору
     sup    — суперудар: papka | kava | moneta | molotok | kalk | zvit
     supName— як суперудар називається на екрані
     look   — одяг і кольори (#rrggbb): skin, hair, hairStyle (short|slick|bun|bob|long|curly|bald),
              suit (піджак; null = без піджака), shirt, tie (null = без краватки), pants, skirt (null = штани),
              shoes, glasses (true/false), beard (колір або null)
     photo  — (необов'язково) фото обличчя: 'boi/foto/імя.png' (краще PNG без фону) або jpg.
              crop: {x, y, s} — квадрат навколо голови в частках фото (0..1): x,y = лівий верхній кут, s = сторона.
              Без crop береться верхня середина фото.
     head   — (необов'язково) готова піксельна голова з редактора (data:image/png...).
*/
window.BOI_CONFIG = {
  title: 'ПОЗОВ',              // назва гри на першому екрані
  subtitle: 'НОВОРІЧНЕ ЗАСІДАННЯ',
  roundTime: 60,               // секунд на раунд
  winsNeeded: 2,               // скільки раундів треба виграти (2 = до двох перемог)
  hp: 100
};

window.BOI_FIGHTERS = [
  {
    id: 'farynnyk', name: 'ФАРИННИК', tag: 'Засновник. Старший партнер',
    sup: 'konst', supName: 'КОНСТИТУЦІЯ УКРАЇНИ',
    photo: 'boi/foto/farynnyk.jpg', crop: { x: 0, y: 0, s: 1 },
    look: { skin: '#e0a98a', hair: '#c9c6c0', hairStyle: 'short', suit: '#1f2740', shirt: '#f1eee8', tie: '#5a2a5e', pants: '#1a2136', shoes: '#120e0b', glasses: false, beard: null }
  },
  {
    id: 'advokat', name: 'АДВОКАТ', tag: 'Захист без права на помилку',
    sup: 'papka', supName: 'КЛОПОТАННЯ',
    look: { skin: '#e2a982', hair: '#2a1c14', hairStyle: 'slick', suit: '#26324f', shirt: '#ebe6da', tie: '#a3302a', pants: '#1d2438', shoes: '#16100d', glasses: false, beard: null }
  },
  {
    id: 'buhgalterka', name: 'БУХГАЛТЕРКА', tag: 'Сальдо завжди на її боці',
    sup: 'kalk', supName: 'КВАРТАЛЬНИЙ ЗВІТ',
    look: { skin: '#f0bf98', hair: '#7a3a1e', hairStyle: 'bun', suit: '#6b2338', shirt: '#f3ece2', tie: null, pants: '#2b2230', skirt: '#2b2230', shoes: '#1c1214', glasses: true, beard: null }
  },
  {
    id: 'partner', name: 'ПАРТНЕР', tag: 'Тридцять років практики',
    sup: 'moneta', supName: 'ГОНОРАР',
    look: { skin: '#d99c78', hair: '#b9b4ad', hairStyle: 'short', suit: '#34363b', shirt: '#e9e4d8', tie: '#c9a046', pants: '#26282c', shoes: '#120e0b', glasses: false, beard: '#a7a29a' }
  },
  {
    id: 'stazher', name: 'СТАЖЕР', tag: 'Кава, копії, перемога',
    sup: 'kava', supName: 'ПОДВІЙНЕ ЕСПРЕСО',
    look: { skin: '#e8b38c', hair: '#3b2a1a', hairStyle: 'curly', suit: null, shirt: '#9fc0d8', tie: '#2c4566', pants: '#3a3f4a', shoes: '#4a2f1f', glasses: false, beard: null }
  },
  {
    id: 'suddia', name: 'ПОМІЧНИЦЯ', tag: 'Знає, де кожен документ',
    sup: 'zvit', supName: 'ВХІДНА КОРЕСПОНДЕНЦІЯ',
    look: { skin: '#e9b48f', hair: '#1c1512', hairStyle: 'long', suit: '#2f4a44', shirt: '#efe8dc', tie: null, pants: '#22302d', shoes: '#14100e', glasses: false, beard: null }
  },
  {
    id: 'notarius', name: 'НОТАРІУС', tag: 'Печатка ставиться один раз',
    sup: 'molotok', supName: 'ПЕЧАТКА',
    look: { skin: '#d7a07c', hair: '#4a3324', hairStyle: 'bald', suit: '#4a3a2c', shirt: '#e6dfcf', tie: '#2b4a33', pants: '#2c241d', shoes: '#140f0b', glasses: true, beard: null }
  }
];
