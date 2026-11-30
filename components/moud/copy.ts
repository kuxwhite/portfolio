type Highlight = {
  icon: string;
  text: string;
  desktop?: string;
};

type SectionCopy = {
  id: string;
  title: string;
  body: string;
  desktopTitle?: string;
  desktopBody?: string;
  highlights: [Highlight, Highlight];
};

const ru: SectionCopy[] = [
  {
    id: "loan",
    title: "Объединил три сценария погашения кредита в один экран.",
    body: "Раньше досрочное погашение пряталось в меню, а теперь любой платёж вводится в одном поле.",
    desktopBody: "Раньше досрочное погашение пряталось в меню,\nа теперь любой платёж вводится в одном поле.",
    highlights: [
      {
        icon: "bolt",
        text: "Быстрые суммы «Ближайший» и «Весь долг» подставляются в один тап",
        desktop: "Быстрые суммы «Ближайший»\nи «Весь долг» подставляются\nв один тап",
      },
      { icon: "percent", text: "Экономия на процентах и новый срок видны ещё до оплаты" },
    ],
  },
  {
    id: "transfer",
    title: "Сократил перевод по номеру телефона с трёх действий до одного.",
    desktopTitle: "Сократил перевод по номеру телефона с трёх действий\nдо одного.",
    body: "Клавиатура открывается сразу, а подтверждение встроено в кнопку с суммой.",
    desktopBody: "Клавиатура открывается сразу,\nа подтверждение встроено в кнопку с суммой.",
    highlights: [
      { icon: "plane", text: "Форма сократилась с пяти блоков до одного поля суммы" },
      {
        icon: "receipt",
        text: "Условия комиссии видны до ввода суммы, а не после",
        desktop: "Условия комиссии видны\nдо ввода суммы, а не после",
      },
    ],
  },
  {
    id: "home",
    title: "Сфокусировал главную на ежедневных действиях с собственными продуктами.",
    desktopTitle: "Сфокусировал главную на ежедневных действиях\nс собственными продуктами.",
    body: "Баннер встроил в слой с картами, чтобы предложение банка не отвлекало от задач пользователя.",
    desktopBody: "Баннер встроил в слой\nс картами, чтобы предложение банка не отвлекало\nот задач пользователя.",
    highlights: [
      { icon: "eye", text: "Баланс и карты считываются с первого взгляда" },
      { icon: "navigation", text: "Ближайший банкомат и маршрут к нему прямо на главной" },
    ],
  },
  {
    id: "products",
    title: "Привёл экраны карты, счёта и кредита к единой структуре.",
    body: "Сверху баланс и главное действие, ниже управление и история операций.",
    desktopBody: "Сверху баланс и главное действие, ниже управление\nи история операций.",
    highlights: [
      { icon: "link", text: "Карта и счёт связаны с обеих сторон: сразу видно, откуда списываются деньги" },
      {
        icon: "shield",
        text: "Блокировка и закрытие отделены от остальных настроек, чтобы их не нажали случайно",
        desktop: "Блокировка и закрытие отделены от остальных настроек,\nчтобы их не нажали случайно",
      },
    ],
  },
  {
    id: "qr",
    title: "Добавил оплату по QR-коду, которой не было в исходной версии.",
    body: "QR стал самой большой плиткой на главном экране платежей, а после сканирования сразу видны магазин, сумма и условия.",
    highlights: [
      {
        icon: "qr",
        text: "После сканирования оплата проходит в одно нажатие",
        desktop: "Оплата после сканирования проходит в одно нажатие",
      },
      {
        icon: "layers",
        text: "Три карточки счетов на оплату собраны в одну плитку с общей суммой",
        desktop: "Счета на оплату сжаты из трёх карточек в одну плитку с общей суммой",
      },
    ],
  },
];

const en: SectionCopy[] = [
  {
    id: "loan",
    title: "I brought three repayment scenarios together on one screen.",
    body: "Early repayment used to be tucked away in a menu. Now every payment starts in the same amount field.",
    highlights: [
      { icon: "bolt", text: "Fill in the next payment or the full balance with one tap" },
      { icon: "percent", text: "See the interest savings and the new end date before paying" },
    ],
  },
  {
    id: "transfer",
    title: "I cut phone number transfers from three steps to one.",
    body: "The keypad opens right away, and the confirmation button shows the amount.",
    highlights: [
      { icon: "plane", text: "The five-part form became one amount field" },
      { icon: "receipt", text: "See the fee terms before entering an amount" },
    ],
  },
  {
    id: "home",
    title: "I centred the home screen on everyday actions with existing products.",
    body: "I put the offer alongside the cards so it stays out of the way of the customer's main tasks.",
    highlights: [
      { icon: "eye", text: "See your balance and cards at a glance" },
      { icon: "navigation", text: "Find the nearest ATM and get directions from the home screen" },
    ],
  },
  {
    id: "products",
    title: "I gave cards, accounts and loans a consistent structure.",
    body: "The balance and primary action sit at the top, followed by management options and transaction history.",
    highlights: [
      { icon: "link", text: "The card and account link both ways so you can see where payments come from" },
      { icon: "shield", text: "Freeze and close actions sit apart from other settings to prevent accidental taps" },
    ],
  },
  {
    id: "qr",
    title: "I added QR payments to the app.",
    body: "QR payments are the largest tile on the payments screen. Scanning shows the merchant, amount and payment terms right away.",
    highlights: [
      { icon: "qr", text: "Complete the payment with one tap after scanning" },
      { icon: "layers", text: "Three bill cards became one tile with a combined total" },
    ],
  },
];

export const caseSections = { ru, en };
