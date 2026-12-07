/* Страна знаний: a 100-day story that plays behind the map.
   One short looping scene per day; the days add up to one journey of the cat
   (Byte or Giga) and its friends against the Muddle, then home, then round again.
   Story.text(lang, girl) gives the day's line; the game voices it.            */
(function () {
  'use strict';
  const OL = '#3a2a55';
  const NAMES = { ru: ['Байт', 'Гига'], kk: ['Байт', 'Гига'], en: ['Byte', 'Giga'], zh: ['拜特', '吉加'] };

  /* ---------- the 100 days: biome | event | prop | friends | flags ---------- */
  const DAYS = `home|window|||
home|intro|||
home|find|crystal||
meadow|walk|||
meadow|solve|water||
meadow|find|book||
forest|walk|||
forest|meet||h|
forest|solve|log|h|
forest|rest||h|night
forest|find|crystal|h|
forest|solve|rock|h|
snow|walk|||wave
snow|walk|||
blizzard|walk|||
snow|solve|ice||
snow|find|abacus||cave
snow|rest|||night aurora
snow|solve|water||
blizzard|walk|||glow
snow|find|crystal||
snow|slide|||
beach|walk|||
beach|solve|order||
sea|sail|||
seastorm|sail|||
island|walk|||
island|find|bottle||
island|meet||t|
island|find|scroll|t|
island|solve|order|t|
island|rest||t|night
island|solve|order||
island|meet||b|
island|find|crystal|tb|
sea|sail||b|
rain|walk||b|
rain|solve|water|b|
rain|solve|tornado|b|
rain|solve|tornado|b|
meadow|walk||b|rainbow
meadow|find|crystal|b|rainbow
rain|solve|water|b|
rain|rest||b|night
rain|solve|tornado|b|
meadow|walk||b|
jungle|walk|||
jungle|solve|vines||
jungle|walk|||
jungle|solve|water||
jungle|walk|||temple
ruins|solve|gate||
ruins|find|tablet||
jungle|rest|||night
jungle|solve|order||
jungle|find|crystal||waterfall
jungle|walk|||
desert|walk|||
desert|solve|dune||
sandstorm|walk|||
desert|walk|||oasis
desert|rest|||night
desert|walk|||pyramids
desert|solve|gate||pyramids
desert|find|scroll||pyramids
desert|walk|||
desert|solve|order||
desert|find|crystal||
city|walk|||
city|meet||r|
city|find|chip|r|
city|solve|gate|r|
city|find|panel|r|
city|solve|order|r|
city|rest||r|night
city|solve|order|r|
city|fly||r|
space|fly||r|
meadow|walk||r|
forest|meet||rh|
beach|meet||rht|
meadow|meet||rhtb|
muddle|walk||rhtb|
muddle|solve|gate|rhtb|
muddle|solve|tornado|rhtb|
muddle|solve|order|rhtb|
muddle|rest||rhtb|night
muddle|solve|ice|rhtb|
muddle|solve|vines|rhtb|
muddle|walk||rhtb|shield
muddle|find|crystals|rhtb|
muddle|walk||rhtb|tower
muddle|boss||rhtb|b1
muddle|boss||rhtb|b2
muddle|boss|||b3
muddle|boss||rhtb|b4
muddle|boss||rhtb|b5
meadow|win||rhtb|rainbow
home|find|star|rhtb|
home|home||rhtb|`.split('\n').map(l => { const [b, e, p, f, fl] = l.split('|'); return { b, e, p, f: f || '', fl: (fl || '').split(' ').filter(Boolean) }; });

  /* ---------- the day's line, {n} is the cat's name ---------- */
  const T = {
    ru: [
      'Это Страна знаний. Здесь живёт {n}. Сегодня начинается большое путешествие!',
      'Ой! Прилетела серая туча Путаница. Она перепутала все числа!',
      '{n} находит первый кристалл знаний. Чем больше знаешь, тем ты сильнее!',
      '{n} собирает рюкзак и отправляется в путь. До свидания, домик!',
      'На пути ручей. {n} считает камушки: один, два, три — и переходит!',
      'В траве лежит старая книга. {n} читает её и узнаёт много нового.',
      '{n} входит в лес. Деревья такие высокие!',
      'В лесу живёт ёжик Колючка. Теперь они друзья!',
      'Большое бревно на дороге. {n} и Колючка сдвигают его вместе.',
      'Ночь. Друзья сидят у костра и считают звёзды.',
      'За кустами светится кристалл знаний. Ещё один!',
      'Камень загородил тропинку. Знания помогают найти дорогу.',
      'Впереди горы. Колючка машет лапкой, а {n} идёт дальше без друзей.',
      'Становится холодно. Падает первый снег.',
      'Началась метель! {n} идёт вперёд шаг за шагом.',
      'Ледяная стена! {n} вспоминает знания, и лёд тает от тёплого света.',
      'В ледяной пещере — древние счёты. Это древнее знание!',
      'Ночью в небе северное сияние. {n} отдыхает и мечтает.',
      'Над пропастью нет моста. {n} строит мост из чисел.',
      'Метель всё сильнее. Но знания греют лучше шарфа!',
      'На вершине горы сверкает кристалл знаний.',
      '{n} катится с горы на санках. Ух, как весело!',
      'Внизу море. Волны шумят: ш-ш-ш.',
      '{n} строит плот. Нужно ровно пять брёвен.',
      'Плот плывёт по морю. Вокруг только вода.',
      'Буря на море! {n} крепко держится.',
      'Волна выносит плот на необитаемый остров.',
      'На песке лежит бутылка с запиской. В ней загадка!',
      'На острове живёт мудрая Черепаха. Она знает древние тайны.',
      'Черепаха дарит старинный свиток со знаниями.',
      '{n} считает кокосы, чтобы хватило всем.',
      'Ночью Черепаха рассказывает про звёзды.',
      'Из ракушек {n} выкладывает на песке большие числа.',
      'Прилетела птичка Чирик. Она видела Путаницу!',
      'Под пальмой спрятан кристалл знаний.',
      'Чирик показывает дорогу, и плот плывёт дальше.',
      'Небо темнеет. Начинается дождь.',
      'Лужи повсюду! {n} прыгает по камушкам: один, два, три.',
      'Ой, смерч! Он крутится и гудит.',
      '{n} считает вслух, и смерч становится всё меньше.',
      'Дождь закончился. На небе радуга!',
      'Там, где кончается радуга, — кристалл знаний.',
      'Речка разлилась. {n} строит мостик.',
      'Под большим листом сухо и тепло. Спокойной ночи!',
      'Ещё смерч! Чирик и {n} считают вместе.',
      'Тучи уходят. Чирик улетает на разведку.',
      'Начинаются джунгли. Здесь жарко и шумно.',
      'Лианы перепутались. {n} распутывает их одну за другой.',
      '{n} идёт по джунглям без друзей. Но знания всегда рядом.',
      'Через реку можно перейти по камням. Только по порядку!',
      'В джунглях стоит древний храм.',
      'На двери храма загадка из чисел. {n} её решает!',
      'Внутри — каменная табличка. Древние люди тоже умели считать!',
      'Ночь в джунглях. Светлячки танцуют.',
      'Обезьянки перепутали бананы. {n} раскладывает их по порядку.',
      'Водопад, а за ним — кристалл знаний.',
      '{n} выходит из джунглей. Впереди песок.',
      'Пустыня. Солнце жаркое, песок горячий.',
      'Огромная дюна. {n} поднимается шаг за шагом.',
      'Песчаная буря! {n} закрывает глаза и считает до десяти.',
      'Оазис! Здесь вода и тень.',
      'Ночью {n} находит дорогу по звёздам.',
      'Пирамиды! Их построили древние мастера.',
      'Чтобы открыть пирамиду, нужно сложить фигуры.',
      'В пирамиде — древняя карта к замку Путаницы.',
      '{n} идёт по карте. Путь далёкий, но {n} не сдаётся.',
      'Мираж! Знания помогают понять, что правда, а что нет.',
      'Под песком спрятан кристалл знаний.',
      'Вдали огни. Это Город технологий!',
      'Здесь живёт робот Бип. Бип-бип, привет!',
      'Бип показывает компьютер. Он тоже умеет считать!',
      'Дверь с кодом. {n} набирает правильные цифры.',
      'Солнечные батареи дают свет. Это современное знание.',
      'Роботы-помощники запутались. {n} и Бип их чинят.',
      'Ночной город светится, как ёлка.',
      'Бип строит ракету. Нужно десять деталей.',
      'Три, два, один — пуск! Ракета взлетает!',
      'Из космоса видно: Путаница прячется в замке.',
      'Ракета приземляется. Пора собирать друзей!',
      'Колючка снова с нами! Ура!',
      'Черепаха приплывает на помощь.',
      'Чирик прилетает последней. Вся команда вместе!',
      'Друзья идут к замку Путаницы.',
      'Ворота замка заперты. Друзья вместе подбирают код.',
      'Путаница посылает смерчи. Друзья держатся вместе.',
      'Мост из перепутанных чисел. Друзья ставят их по порядку.',
      'Последняя ночь перед битвой. Друзья не боятся.',
      'Ледяная стена. Её растопит тёплый свет знаний.',
      'Колючие кусты. Колючка знает, как пройти!',
      'Песчаная буря в замке! Бип включает защитный купол.',
      'Все кристаллы собраны! Они светятся ярко-ярко.',
      'Друзья поднимаются на самую высокую башню.',
      'Вот она — Путаница! Огромная серая туча.',
      'Путаница бросает перепутанные числа. Друзья возвращают их на место.',
      'Путаница очень сильная. Одному с ней не справиться!',
      'Все вместе! Колючка, Чирик, Черепаха, Бип и {n}!',
      'Сила знаний и дружбы! Путаница тает!',
      'Путаница исчезла! Все числа снова стоят по порядку.',
      '{n} получает самое главное знание — Звезду знаний!',
      '{n} возвращается домой и машет из окошка. До новых приключений!'],
    kk: [
      'Бұл — Білім елі. Мұнда {n} тұрады. Бүгін үлкен саяхат басталады!',
      'Ой! Сұр бұлт Шатастырғыш ұшып келді. Ол барлық сандарды шатастырды!',
      '{n} алғашқы білім кристалын табады. Көп білсең, күшті боласың!',
      '{n} сөмкесін жинап, жолға шығады. Сау бол, үйшік!',
      'Жолда бұлақ бар. {n} тастарды санайды: бір, екі, үш — және өтіп кетеді!',
      'Шөптің арасында ескі кітап жатыр. {n} оны оқып, көп жаңа нәрсе біледі.',
      '{n} орманға кіреді. Ағаштар қандай биік!',
      'Орманда Тікен деген кірпі тұрады. Енді олар дос!',
      'Жолда үлкен бөрене жатыр. {n} мен Тікен оны бірге жылжытады.',
      'Түн. Достар от басында отырып, жұлдыздарды санайды.',
      'Бұталардың артында білім кристалы жарқырайды. Тағы біреуі!',
      'Тас соқпақты жауып тұр. Білім жол табуға көмектеседі.',
      'Алда таулар. Тікен қол бұлғайды, ал {n} әрі қарай жалғыз барады.',
      'Күн суып барады. Алғашқы қар жауады.',
      'Боран басталды! {n} алға қадам басып барады.',
      'Мұз қабырға! {n} білімін еске алады, мұз жылы жарықтан ериді.',
      'Мұз үңгірде ежелгі есепшот тұр. Бұл — ежелгі білім!',
      'Түнде аспанда солтүстік шұғыласы. {n} демалып, армандайды.',
      'Құздың үстінде көпір жоқ. {n} сандардан көпір салады.',
      'Боран күшейіп барады. Бірақ білім шарфтан да жақсы жылытады!',
      'Таудың басында білім кристалы жарқырайды.',
      '{n} таудан шанамен сырғанайды. Қандай қызық!',
      'Төменде теңіз. Толқындар шуылдайды: ш-ш-ш.',
      '{n} сал жасайды. Дәл бес бөрене керек.',
      'Сал теңізде жүзіп келеді. Айнала тек су.',
      'Теңізде дауыл! {n} мықтап ұстап тұр.',
      'Толқын салды елсіз аралға шығарады.',
      'Құмда хаты бар бөтелке жатыр. Ішінде жұмбақ бар!',
      'Аралда дана Тасбақа тұрады. Ол ежелгі құпияларды біледі.',
      'Тасбақа білімі бар көне орама сыйлайды.',
      '{n} бәріне жетсін деп кокостарды санайды.',
      'Түнде Тасбақа жұлдыздар туралы әңгімелейді.',
      '{n} құмға қабыршақтардан үлкен сандар салады.',
      'Шиқ деген торғай ұшып келді. Ол Шатастырғышты көрген!',
      'Пальманың астында білім кристалы жасырылған.',
      'Шиқ жол көрсетеді, сал әрі қарай жүзеді.',
      'Аспан қараяды. Жаңбыр басталады.',
      'Барлық жерде шалшық! {n} тастардан секіреді: бір, екі, үш.',
      'Ой, құйын! Ол айналып, гуілдейді.',
      '{n} дауыстап санайды, құйын кішірейіп барады.',
      'Жаңбыр тоқтады. Аспанда кемпірқосақ!',
      'Кемпірқосақтың соңында білім кристалы жатыр.',
      'Өзен тасыды. {n} кішкентай көпір салады.',
      'Үлкен жапырақтың астында құрғақ әрі жылы. Тыныш түн!',
      'Тағы құйын! Шиқ пен {n} бірге санайды.',
      'Бұлттар кетеді. Шиқ барлауға ұшады.',
      'Джунгли басталады. Мұнда ыстық әрі шулы.',
      'Лианалар шатасып қалды. {n} оларды бірінен соң бірін шешеді.',
      '{n} джунглиде жалғыз келеді. Бірақ білім әрдайым қасында.',
      'Өзеннен тастармен өтуге болады. Тек ретімен!',
      'Джунглиде ежелгі ғибадатхана тұр.',
      'Ғибадатхана есігінде сан жұмбағы бар. {n} оны шешеді!',
      'Ішінде тас тақта бар. Ежелгі адамдар да санай білген!',
      'Джунглидегі түн. Жарқырауық қоңыздар билейді.',
      'Маймылдар банандарды шатастырды. {n} оларды ретімен қояды.',
      'Сарқырама, ал оның артында — білім кристалы.',
      '{n} джунглиден шығады. Алда құм.',
      'Шөл дала. Күн ыстық, құм қызу.',
      'Үлкен бархан. {n} қадам басып көтеріледі.',
      'Құмды дауыл! {n} көзін жұмып, онға дейін санайды.',
      'Оазис! Мұнда су мен көлеңке бар.',
      'Түнде {n} жолды жұлдыздар арқылы табады.',
      'Пирамидалар! Оларды ежелгі шеберлер салған.',
      'Пирамиданы ашу үшін пішіндерді құрастыру керек.',
      'Пирамидада Шатастырғыштың қамалына апаратын көне карта бар.',
      '{n} карта бойынша жүреді. Жол алыс, бірақ {n} берілмейді.',
      'Сағым! Білім не шын, не жалған екенін түсінуге көмектеседі.',
      'Құмның астында білім кристалы жасырылған.',
      'Алыста оттар. Бұл — Технологиялар қаласы!',
      'Мұнда Бип деген робот тұрады. Бип-бип, сәлем!',
      'Бип компьютерді көрсетеді. Ол да санай алады!',
      'Кодты есік. {n} дұрыс цифрларды тереді.',
      'Күн батареялары жарық береді. Бұл — заманауи білім.',
      'Көмекші роботтар шатасып қалды. {n} мен Бип оларды жөндейді.',
      'Түнгі қала шыршадай жарқырайды.',
      'Бип зымыран жасайды. Он бөлшек керек.',
      'Үш, екі, бір — ұш! Зымыран көтеріледі!',
      'Ғарыштан көрінеді: Шатастырғыш қамалда жасырынып жатыр.',
      'Зымыран жерге қонады. Достарды жинайтын уақыт!',
      'Тікен қайтадан бізбен! Жасасын!',
      'Тасбақа көмекке жүзіп келеді.',
      'Шиқ ең соңында ұшып келеді. Бүкіл команда бірге!',
      'Достар Шатастырғыштың қамалына барады.',
      'Қамал қақпасы жабық. Достар бірге кодты табады.',
      'Шатастырғыш құйындар жібереді. Достар бірге ұстасады.',
      'Шатасқан сандардан жасалған көпір. Достар оларды ретімен қояды.',
      'Шайқас алдындағы соңғы түн. Достар қорықпайды.',
      'Мұз қабырға. Оны білімнің жылы жарығы ерітеді.',
      'Тікенді бұталар. Тікен қалай өтуді біледі!',
      'Қамалда құмды дауыл! Бип қорғаныш күмбезін қосады.',
      'Барлық кристалдар жиналды! Олар жарқырап тұр.',
      'Достар ең биік мұнараға көтеріледі.',
      'Міне, Шатастырғыш! Үлкен сұр бұлт.',
      'Шатастырғыш шатасқан сандарды лақтырады. Достар оларды орнына қояды.',
      'Шатастырғыш өте күшті. Жалғыз оны жеңу мүмкін емес!',
      'Бәрі бірге! Тікен, Шиқ, Тасбақа, Бип және {n}!',
      'Білім мен достықтың күші! Шатастырғыш еріп барады!',
      'Шатастырғыш жоғалды! Барлық сандар қайтадан ретімен тұр.',
      '{n} ең басты білімді — Білім жұлдызын алады!',
      '{n} үйге оралып, терезеден қол бұлғайды. Жаңа шытырман оқиғаларға дейін!'],
    en: [
      'This is the Land of Knowledge. {n} lives here. Today a big journey begins!',
      'Oh no! A grey cloud called the Muddle flew in. It mixed up all the numbers!',
      '{n} finds the first knowledge crystal. The more you know, the stronger you are!',
      '{n} packs a backpack and sets off. Goodbye, little house!',
      'A stream is in the way. {n} counts the stones: one, two, three — and crosses!',
      'An old book lies in the grass. {n} reads it and learns lots of new things.',
      '{n} walks into the forest. The trees are so tall!',
      'Prickle the hedgehog lives in the forest. Now they are friends!',
      'A big log blocks the road. {n} and Prickle push it away together.',
      'Night. The friends sit by the fire and count the stars.',
      'A knowledge crystal glows behind the bushes. One more!',
      'A rock blocks the path. Knowledge helps to find the way.',
      'Mountains ahead. Prickle waves goodbye, and {n} goes on alone.',
      'It is getting cold. The first snow is falling.',
      'A blizzard! {n} walks on, step by step.',
      'An ice wall! {n} remembers everything learned, and the ice melts in a warm light.',
      'In an ice cave there is an ancient abacus. This is ancient knowledge!',
      'At night the northern lights shine. {n} rests and dreams.',
      'There is no bridge over the gap. {n} builds a bridge of numbers.',
      'The blizzard gets stronger. But knowledge keeps you warmer than a scarf!',
      'A knowledge crystal sparkles on the mountain top.',
      '{n} slides down the mountain on a sled. Wheee!',
      'Below is the sea. The waves go shhh.',
      '{n} builds a raft. It needs exactly five logs.',
      'The raft sails on the sea. There is only water all around.',
      'A storm at sea! {n} holds on tight.',
      'A wave carries the raft to a desert island.',
      'A bottle with a note lies on the sand. There is a riddle inside!',
      'A wise Turtle lives on the island. She knows ancient secrets.',
      'The Turtle gives an old scroll full of knowledge.',
      '{n} counts the coconuts so there are enough for everyone.',
      'At night the Turtle tells stories about the stars.',
      '{n} makes big numbers out of shells on the sand.',
      'Chirp the bird flies in. She has seen the Muddle!',
      'A knowledge crystal is hidden under a palm tree.',
      'Chirp shows the way, and the raft sails on.',
      'The sky gets dark. The rain begins.',
      'Puddles everywhere! {n} hops on the stones: one, two, three.',
      'Oh, a tornado! It spins and roars.',
      '{n} counts out loud, and the tornado gets smaller and smaller.',
      'The rain has stopped. There is a rainbow!',
      'At the end of the rainbow there is a knowledge crystal.',
      'The river has flooded. {n} builds a little bridge.',
      'Under a big leaf it is dry and warm. Good night!',
      'Another tornado! Chirp and {n} count together.',
      'The clouds go away. Chirp flies off to scout.',
      'The jungle begins. It is hot and noisy here.',
      'The vines are tangled. {n} untangles them one by one.',
      '{n} walks through the jungle alone. But knowledge is always there.',
      'You can cross the river on the stones. But only in order!',
      'An ancient temple stands in the jungle.',
      'There is a number riddle on the temple door. {n} solves it!',
      'Inside is a stone tablet. People long ago could count too!',
      'Night in the jungle. The fireflies dance.',
      'The monkeys mixed up the bananas. {n} puts them in order.',
      'A waterfall, and behind it a knowledge crystal.',
      '{n} comes out of the jungle. Sand is ahead.',
      'The desert. The sun is hot, and so is the sand.',
      'A huge dune. {n} climbs it step by step.',
      'A sandstorm! {n} closes both eyes and counts to ten.',
      'An oasis! There is water and shade here.',
      'At night {n} finds the way by the stars.',
      'Pyramids! Ancient builders made them.',
      'To open the pyramid, the shapes must fit together.',
      'Inside the pyramid is an old map to the Muddle\'s castle.',
      '{n} follows the map. The road is long, but {n} never gives up.',
      'A mirage! Knowledge helps to tell what is real.',
      'A knowledge crystal is hidden under the sand.',
      'Lights in the distance. It is the City of Technology!',
      'Beep the robot lives here. Beep-beep, hello!',
      'Beep shows a computer. It can count too!',
      'A door with a code. {n} types the right digits.',
      'Solar panels make light. This is modern knowledge.',
      'The helper robots got muddled. {n} and Beep fix them.',
      'The city shines at night like a holiday tree.',
      'Beep builds a rocket. It needs ten parts.',
      'Three, two, one — lift off! The rocket flies up!',
      'From space you can see it: the Muddle hides in a castle.',
      'The rocket lands. Time to gather the friends!',
      'Prickle is back with us! Hooray!',
      'The Turtle swims over to help.',
      'Chirp arrives last. The whole team is together!',
      'The friends walk to the Muddle\'s castle.',
      'The castle gate is locked. The friends find the code together.',
      'The Muddle sends tornadoes. The friends hold together.',
      'A bridge of mixed-up numbers. The friends put them in order.',
      'The last night before the big battle. The friends are not afraid.',
      'An ice wall. The warm light of knowledge melts it.',
      'Thorny bushes. Prickle knows the way through!',
      'A sandstorm in the castle! Beep turns on a shield.',
      'All the crystals are collected! They shine so bright.',
      'The friends climb the highest tower.',
      'There it is — the Muddle! A huge grey cloud.',
      'The Muddle throws mixed-up numbers. The friends put them back in place.',
      'The Muddle is very strong. Nobody can beat it alone!',
      'All together! Prickle, Chirp, Turtle, Beep and {n}!',
      'The power of knowledge and friendship! The Muddle is melting!',
      'The Muddle is gone! All the numbers are in order again.',
      '{n} receives the greatest knowledge of all — the Star of Knowledge!',
      '{n} comes home and waves from the window. See you on the next adventure!'],
    zh: [
      '这里是知识王国。{n}住在这里。今天，一场大冒险开始了！',
      '哎呀！一朵灰色的乱乱云飞来了。它把所有的数字都弄乱了！',
      '{n}找到了第一颗知识水晶。知道得越多，就越强大！',
      '{n}背上小书包出发了。再见，小房子！',
      '路上有一条小溪。{n}数着石头：一，二，三，走过去了！',
      '草地上有一本旧书。{n}读了它，学到了很多新东西。',
      '{n}走进了森林。树好高啊！',
      '森林里住着小刺猬刺刺。现在他们是好朋友了！',
      '一根大木头挡住了路。{n}和刺刺一起把它推开。',
      '晚上。好朋友们坐在火堆旁数星星。',
      '灌木丛后面有一颗知识水晶在发光。又一颗！',
      '一块大石头挡住了小路。知识帮助我们找到路。',
      '前面是大山。刺刺挥手说再见，{n}一个人继续往前走。',
      '天气变冷了。第一场雪下起来了。',
      '暴风雪来了！{n}一步一步往前走。',
      '一堵冰墙！{n}想起学过的知识，冰在温暖的光里融化了。',
      '冰洞里有一个古老的算盘。这是古老的知识！',
      '晚上，天空中出现了北极光。{n}一边休息一边做美梦。',
      '悬崖上没有桥。{n}用数字搭了一座桥。',
      '暴风雪越来越大。可是知识比围巾还要温暖！',
      '山顶上有一颗知识水晶在闪闪发光。',
      '{n}坐着雪橇从山上滑下来。哇，真好玩！',
      '山下是大海。海浪哗哗地响。',
      '{n}做了一个木筏。正好需要五根木头。',
      '木筏在海上漂。四周只有水。',
      '海上起风暴了！{n}紧紧抓住木筏。',
      '海浪把木筏冲到了一座荒岛上。',
      '沙滩上有一个装着纸条的瓶子。里面有一个谜语！',
      '岛上住着智慧的乌龟奶奶。她知道古老的秘密。',
      '乌龟奶奶送来一卷古老的知识卷轴。',
      '{n}数一数椰子，让每个人都有。',
      '晚上，乌龟奶奶讲星星的故事。',
      '{n}用贝壳在沙滩上摆出大大的数字。',
      '小鸟啾啾飞来了。她见过乱乱云！',
      '棕榈树下藏着一颗知识水晶。',
      '啾啾带路，木筏继续往前漂。',
      '天变暗了。开始下雨了。',
      '到处都是水坑！{n}在石头上跳：一，二，三。',
      '哎呀，龙卷风！它转啊转，呼呼地响。',
      '{n}大声数数，龙卷风变得越来越小。',
      '雨停了。天上出现了彩虹！',
      '彩虹的尽头有一颗知识水晶。',
      '河水涨起来了。{n}搭了一座小桥。',
      '大叶子下面又干又暖和。晚安！',
      '又一个龙卷风！啾啾和{n}一起数数。',
      '乌云散了。啾啾飞去探路了。',
      '丛林到了。这里又热又热闹。',
      '藤蔓缠在一起了。{n}一根一根地解开它们。',
      '{n}一个人走在丛林里。可是知识一直陪着。',
      '可以踩着石头过河。但是要按顺序！',
      '丛林里有一座古老的神庙。',
      '神庙的门上有一个数字谜语。{n}把它解开了！',
      '里面有一块石板。很久以前的人们也会数数！',
      '丛林的夜晚。萤火虫在跳舞。',
      '小猴子把香蕉弄乱了。{n}把它们按顺序摆好。',
      '一条瀑布，瀑布后面有一颗知识水晶。',
      '{n}走出了丛林。前面是沙子。',
      '沙漠。太阳很热，沙子也很热。',
      '一座大沙丘。{n}一步一步往上爬。',
      '沙尘暴！{n}闭上眼睛，数到十。',
      '绿洲！这里有水，也有阴凉。',
      '晚上，{n}看着星星找到了路。',
      '金字塔！是古代的工匠建造的。',
      '要打开金字塔，得把图形拼在一起。',
      '金字塔里有一张去乱乱云城堡的古老地图。',
      '{n}跟着地图走。路很远，可是{n}从不放弃。',
      '海市蜃楼！知识帮助我们分辨什么是真的。',
      '沙子下面藏着一颗知识水晶。',
      '远处有灯光。那是科技城！',
      '这里住着机器人哔哔。哔哔，你好！',
      '哔哔给大家看电脑。电脑也会数数！',
      '一扇有密码的门。{n}输入了正确的数字。',
      '太阳能板能发电。这是现代的知识。',
      '小帮手机器人们乱套了。{n}和哔哔把它们修好了。',
      '晚上的城市像一棵亮闪闪的节日树。',
      '哔哔在造火箭。需要十个零件。',
      '三，二，一，发射！火箭飞上天了！',
      '从太空能看到：乱乱云躲在城堡里。',
      '火箭降落了。该去找朋友们了！',
      '刺刺又回来了！太好了！',
      '乌龟奶奶游过来帮忙。',
      '啾啾最后一个飞来。整个队伍到齐了！',
      '好朋友们向乱乱云的城堡走去。',
      '城堡的大门锁住了。好朋友们一起找出密码。',
      '乱乱云放出了龙卷风。好朋友们紧紧在一起。',
      '一座用乱七八糟的数字做成的桥。好朋友们把数字按顺序排好。',
      '大战前的最后一个晚上。好朋友们一点也不害怕。',
      '一堵冰墙。知识的温暖光芒会把它融化。',
      '带刺的灌木丛。刺刺知道怎么过去！',
      '城堡里刮起了沙尘暴！哔哔打开了保护罩。',
      '所有的水晶都找齐了！它们闪闪发光。',
      '好朋友们爬上了最高的塔楼。',
      '它在那里！乱乱云！一朵巨大的灰色云。',
      '乱乱云扔出乱七八糟的数字。好朋友们把它们放回原位。',
      '乱乱云非常强大。一个人可打不过它！',
      '大家一起来！刺刺，啾啾，乌龟奶奶，哔哔，还有{n}！',
      '知识和友谊的力量！乱乱云融化了！',
      '乱乱云不见了！所有的数字又排好了顺序。',
      '{n}得到了最了不起的知识：知识之星！',
      '{n}回到家，从小窗户里挥手。下次冒险再见！']
  };

  /* ---------- how each place looks ---------- */
  const BI = {
    home: { sky: ['#7fc9ff', '#c9ecff', '#eafaff'], g: ['#9ad96f', '#78c357'], far: 'hills', fc: ['#c2ecaa', '#a5de8a'], tree: 'round', sun: 1 },
    meadow: { sky: ['#7fc9ff', '#c9ecff', '#eafaff'], g: ['#9ad96f', '#78c357'], far: 'hills', fc: ['#c2ecaa', '#a5de8a'], tree: 'round', wx: 'petals', sun: 1 },
    forest: { sky: ['#8fd0ff', '#cdeeff', '#e8fbff'], g: ['#6fbf5a', '#56a747'], far: 'pines', fc: ['#8fcfa5', '#6fb98a'], tree: 'pine', wx: 'leaves', sun: 1 },
    snow: { sky: ['#9db7ec', '#d4e3ff', '#f3f7ff'], g: ['#f6faff', '#dfe9fb'], far: 'peaks', fc: ['#c6d5f4', '#aabfe9'], tree: 'snowpine', wx: 'snow', sun: 1 },
    blizzard: { sky: ['#8a9cc4', '#b9c7e2', '#dfe7f5'], g: ['#eef3fc', '#d4def2'], far: 'peaks', fc: ['#b3c1de', '#9aaacd'], tree: 'snowpine', wx: 'blizzard' },
    beach: { sky: ['#6fc8ff', '#bfeaff', '#eafaff'], g: ['#ffe2a6', '#f5cf88'], far: 'sea', fc: ['#3fb1e8', '#2f9bd6'], tree: 'palm', sun: 1 },
    sea: { sky: ['#6fc8ff', '#bfeaff', '#eafaff'], g: ['#3fb1e8', '#2f9bd6'], far: 'sea', fc: ['#5cc0ee', '#3fb1e8'], water: 1, sun: 1 },
    seastorm: { sky: ['#4f5a78', '#7f8aa8', '#aab4cc'], g: ['#2f7fb0', '#26699a'], far: 'sea', fc: ['#3d86b5', '#2f78a8'], water: 1, wx: 'rain', bolt: 1 },
    island: { sky: ['#5cc6ff', '#b5e8ff', '#f0fbff'], g: ['#ffe2a6', '#f5cf88'], far: 'sea', fc: ['#3fb1e8', '#2f9bd6'], tree: 'palm', sun: 1 },
    rain: { sky: ['#66708e', '#97a1bb', '#c3cada'], g: ['#7cb46a', '#64a056'], far: 'hills', fc: ['#8aa58f', '#77957e'], tree: 'round', wx: 'rain', bolt: 1 },
    jungle: { sky: ['#79d7c4', '#bdf0e2', '#e9fff7'], g: ['#4fae5a', '#3f9a4c'], far: 'jungle', fc: ['#5bb487', '#43a06f'], tree: 'jungle', wx: 'leaves', sun: 1 },
    ruins: { sky: ['#79d7c4', '#bdf0e2', '#e9fff7'], g: ['#8fb86a', '#77a356'], far: 'temple', fc: ['#a9b494', '#8e9c78'], tree: 'jungle', sun: 1 },
    desert: { sky: ['#ffb36b', '#ffd9a0', '#fff1d0'], g: ['#f6cc7f', '#e9b866'], far: 'dunes', fc: ['#f0c27a', '#e3ad62'], tree: 'cactus', sun: 1 },
    sandstorm: { sky: ['#d9a35e', '#e9c48a', '#f3dcb0'], g: ['#e9b866', '#d9a552'], far: 'dunes', fc: ['#dcae6e', '#cc9b5a'], tree: 'cactus', wx: 'sand' },
    city: { sky: ['#4a4aa8', '#8a7fe0', '#ffb0d8'], g: ['#a3abd0', '#8890b8'], far: 'city', fc: ['#5a5aa8', '#4a4a96'], wx: 'sparks' },
    space: { sky: ['#0d0b2e', '#2a1f63', '#4a3a8f'], g: null, far: 'planet', wx: 'stars' },
    muddle: { sky: ['#4b3a6e', '#7a5f98', '#b59ac4'], g: ['#9a8fb6', '#857aa2'], far: 'castle', fc: ['#5d4f7e', '#4c4070'], wx: 'swirl', tree: 'dead' }
  };
  const DIG = ['#ff5c8a', '#3d8bff', '#3fc56b', '#ff8a00', '#a45cff', '#ffd23f', '#18b5c9'];

  /* ---------- state ---------- */
  const KEY = 'schitalochka_story';
  let st = { d: 1, last: '' };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  let forced = (() => { try { const m = /[?&]day=(\d+)/.exec(location.search); return m ? Math.max(1, Math.min(100, +m[1])) : 0; } catch (e) { return 0; } })();
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  /* a new story day for every calendar day the child plays: nothing is missed */
  function advance() {
    if (forced) return false;
    const t = today(); if (st.last === t) return false;
    if (st.last) st.d = st.d % 100 + 1;
    st.last = t; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    return true;
  }
  const day = () => forced || st.d;

  let cv = null, c = null, W = 0, H = 0, u = 1, GY = 0, raf = 0, on = false, dim = false, last = 0;
  let catImg = null, catGirl = false, parts = [], partKind = '';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  function mount(canvas) {
    cv = canvas; c = cv.getContext('2d');
    addEventListener('resize', size); size();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && on) loop(); });
  }
  function size() {
    if (!cv) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); u = Math.min(W, H) / 100; GY = H * .84; parts = []; partKind = '';
  }
  function setCat(url, girl) { catGirl = !!girl; if (!url) return; const im = new Image(); im.onload = () => { catImg = im; }; im.src = url; }
  function run(v, d) { on = v; dim = !!d; if (cv) cv.style.opacity = v ? (d ? .45 : 1) : 0; if (v) loop(); }
  function loop() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  function frame(now) {
    if (!on || document.hidden) return;
    raf = requestAnimationFrame(frame);
    if (now - last < (dim ? 66 : 33)) return; /* 30 fps on the map, 15 behind a game */
    last = now; draw(now / 1000);
  }

  /* ---------- small drawing helpers ---------- */
  function line(w, col) { c.lineWidth = w; c.strokeStyle = col || OL; c.lineJoin = c.lineCap = 'round'; }
  function blob(x, y, rx, ry, fill, w) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, 7); c.fillStyle = fill; c.fill(); if (w) { line(w); c.stroke(); } }
  function glow(x, y, r, col, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  }
  function star(x, y, r, fill, w) {
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = fill; c.fill(); if (w) { line(w); c.stroke(); }
  }
  function digit(n, x, y, s, col, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.font = `900 ${s}px "Arial Rounded MT Bold",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    line(s * .16); c.strokeText(n, 0, 0); c.fillStyle = col; c.fillText(n, 0, 0); c.restore();
  }
  function sparkles(x, y, r, t, n) { for (let i = 0; i < (n || 6); i++) { const a = i * 2.4 + t * 1.5, d = r * (.6 + .4 * Math.sin(t * 3 + i)); star(x + Math.cos(a) * d, y + Math.sin(a) * d, u * (1 + .6 * Math.sin(t * 6 + i)), '#fff6b0'); } }

  /* ---------- sky, far layer, ground ---------- */
  function sky(b, night, t) {
    const g = c.createLinearGradient(0, 0, 0, GY);
    const s = night ? ['#1c1a4a', '#3b3378', '#6a5aa8'] : b.sky;
    g.addColorStop(0, s[0]); g.addColorStop(.6, s[1]); g.addColorStop(1, s[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (night || b === BI.space) for (let i = 0; i < 60; i++) {
      const x = (i * 137.5 % 100) / 100 * W, y = (i * 61.7 % 70) / 100 * H, tw = .5 + .5 * Math.sin(t * 2 + i);
      c.globalAlpha = .4 + .6 * tw; star(x, y, u * (.35 + .35 * (i % 3)), '#fff8d6'); c.globalAlpha = 1;
    }
    if (night && b !== BI.space) { blob(W * .82, H * .16, u * 6, u * 6, '#fff6c8'); blob(W * .82 + u * 2.5, H * .16 - u * 1.5, u * 5.4, u * 5.4, s[0]); }
    else if (b.sun) { glow(W * .84, H * .15, u * 18, 'rgba(255,240,170,.9)'); blob(W * .84, H * .15, u * 6, u * 6, '#ffe066'); }
  }
  function far(b, f, t) {
    const y0 = GY - u * 2, [c1, c2] = b.fc || ['#000', '#000'];
    c.save();
    switch (b.far) {
      case 'hills':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; c.beginPath(); c.moveTo(0, H);
          for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, y0 - u * (k ? 8 : 14) - Math.sin(x / W * 6 + k * 2) * u * (k ? 4 : 6)); c.lineTo(W, H); c.fill(); }
        break;
      case 'pines':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; for (let x = -20; x < W + 40; x += u * (k ? 7 : 9)) { const h = u * (k ? 16 : 22) * (.8 + .3 * Math.sin(x * 7.1)); c.beginPath(); c.moveTo(x, y0 - h); c.lineTo(x + u * 5, y0 + 2); c.lineTo(x - u * 5, y0 + 2); c.fill(); } }
        break;
      case 'peaks':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; c.beginPath(); c.moveTo(-10, y0);
          const n = k ? 7 : 5; for (let i = 0; i <= n; i++) { const x = i / n * W * 1.1 - W * .05 + (k ? W * .07 : 0), h = u * (k ? 22 : 34) * (.75 + .35 * Math.sin(i * 2.3 + k)); c.lineTo(x - W / n / 2, y0); c.lineTo(x, y0 - h); }
          c.lineTo(W + 10, y0); c.fill();
          if (!k) { c.fillStyle = '#ffffff'; for (let i = 0; i <= n; i++) { const x = i / n * W * 1.1 - W * .05, h = u * 34 * (.75 + .35 * Math.sin(i * 2.3)); c.beginPath(); c.moveTo(x, y0 - h); c.lineTo(x + h * .22, y0 - h * .72); c.lineTo(x - h * .22, y0 - h * .72); c.fill(); } } }
        break;
      case 'sea': {
        c.fillStyle = c1; c.fillRect(0, y0 - u * 10, W, u * 12);
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = u * .5;
        for (let i = 0; i < 12; i++) { const x = (i * 97 % 100) / 100 * W + Math.sin(t + i) * u * 2, y = y0 - u * (2 + (i % 4) * 2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * 2, y - u, x + u * 4, y); c.stroke(); }
        break; }
      case 'jungle':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; for (let x = -20; x < W + 40; x += u * 8) { const h = u * (k ? 18 : 26) * (.8 + .3 * Math.sin(x * 3.3 + k)); blob(x, y0 - h, u * 7, u * 6, c.fillStyle); c.fillRect(x - u * .8, y0 - h, u * 1.6, h); } }
        break;
      case 'temple':
        far({ far: 'jungle', fc: ['#5bb487', '#43a06f'] }, f, t);
        c.fillStyle = c1; for (let i = 0; i < 4; i++) c.fillRect(W * .55 + i * u * 3, y0 - u * (24 - i * 6), W * .3 - i * u * 6, u * 6);
        c.fillStyle = c2; c.fillRect(W * .55 + W * .15 - u * 2, y0 - u * 6, u * 4, u * 6);
        break;
      case 'dunes':
        for (let k = 0; k < 2; k++) { c.fillStyle = k ? c2 : c1; c.beginPath(); c.moveTo(0, H);
          for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, y0 - u * (k ? 5 : 10) - Math.sin(x / W * 4 + k * 1.7) * u * (k ? 3 : 6)); c.lineTo(W, H); c.fill(); }
        break;
      case 'city':
        for (let k = 0; k < 2; k++) { for (let x = -10, i = 0; x < W + 20; x += u * (k ? 8 : 10), i++) {
          const h = u * (k ? 14 : 26) * (.6 + .5 * Math.abs(Math.sin(i * 1.7 + k))); c.fillStyle = k ? c2 : c1; c.fillRect(x, y0 - h, u * (k ? 7 : 8.5), h + 4);
          c.fillStyle = '#ffe98a'; for (let wy = y0 - h + u * 2; wy < y0 - u * 2; wy += u * 3) for (let wx = x + u; wx < x + u * (k ? 6 : 7.5); wx += u * 2.4) if (Math.sin(wx * 3.1 + wy * 1.7 + Math.floor(t * .5 + i)) > .2) c.fillRect(wx, wy, u, u * 1.3); } }
        break;
      case 'planet':
        blob(W * .7, H * 1.05, W * .55, H * .45, '#5fa8ff'); blob(W * .55, H * .9, W * .1, H * .06, '#8fd46a'); blob(W * .82, H * .8, W * .08, H * .05, '#8fd46a');
        glow(W * .7, H * 1.05, W * .62, 'rgba(140,200,255,.25)');
        break;
      case 'castle': {
        c.fillStyle = c1; const cx = W * .72;
        c.fillRect(cx - u * 18, y0 - u * 22, u * 36, u * 24);
        for (const dx of [-18, -6, 6, 18]) { c.fillRect(cx + dx * u - u * 4, y0 - u * (dx === -6 || dx === 6 ? 36 : 30), u * 8, u * 40); c.beginPath(); c.moveTo(cx + dx * u - u * 5, y0 - u * (dx === -6 || dx === 6 ? 36 : 30)); c.lineTo(cx + dx * u, y0 - u * (dx === -6 || dx === 6 ? 44 : 37)); c.lineTo(cx + dx * u + u * 5, y0 - u * (dx === -6 || dx === 6 ? 36 : 30)); c.fill(); }
        c.fillStyle = '#ffd36b'; for (const dx of [-18, -6, 6, 18]) c.fillRect(cx + dx * u - u, y0 - u * 26, u * 2, u * 3);
        break; }
    }
    c.restore();
  }
  function extras(b, d, t, p) {
    const f = d.fl;
    if (f.includes('rainbow')) { c.save(); c.globalAlpha = .7; ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((col, i) => { c.beginPath(); c.arc(W * .5, GY, W * .42 - i * u * 2.2, Math.PI, 0); c.strokeStyle = col; c.lineWidth = u * 2.3; c.stroke(); }); c.restore(); }
    if (f.includes('aurora')) { for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = .35; c.fillStyle = ['#6fffd2', '#8ab4ff', '#d28aff'][i]; c.beginPath(); c.moveTo(0, H * .2 + i * u * 4);
      for (let x = 0; x <= W; x += 20) c.lineTo(x, H * (.18 + .05 * Math.sin(x / W * 5 + t * .6 + i)) + i * u * 4); for (let x = W; x >= 0; x -= 20) c.lineTo(x, H * (.3 + .04 * Math.sin(x / W * 4 + t * .5 + i)) + i * u * 4); c.fill(); c.restore(); } }
    if (f.includes('pyramids')) { [[.62, 30], [.84, 22]].forEach(([x, h]) => { c.beginPath(); c.moveTo(W * x - u * h * .9, GY - u * 2); c.lineTo(W * x, GY - u * h); c.lineTo(W * x + u * h * .9, GY - u * 2); c.closePath(); c.fillStyle = '#e8b25e'; c.fill(); line(u * .6); c.stroke();
      c.beginPath(); c.moveTo(W * x, GY - u * h); c.lineTo(W * x + u * h * .9, GY - u * 2); c.lineTo(W * x + u * h * .25, GY - u * 2); c.closePath(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill(); }); }
    if (f.includes('oasis')) { blob(W * .68, GY + u * 3, u * 16, u * 3.5, '#4dc3f0', u * .6); palm(W * .6, GY + u, 1, t); palm(W * .78, GY + u, -1, t); }
    if (f.includes('waterfall')) { c.fillStyle = '#7fd8ff'; c.fillRect(W * .62, GY - u * 40, u * 12, u * 40); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = u * .6;
      for (let i = 0; i < 6; i++) { const yy = (t * 40 + i * 30) % (u * 40); c.beginPath(); c.moveTo(W * .62 + i * u * 2, GY - u * 40 + yy); c.lineTo(W * .62 + i * u * 2, GY - u * 36 + yy); c.stroke(); } blob(W * .62 + u * 6, GY, u * 12, u * 2.5, '#bff0ff'); }
    if (f.includes('temple')) { c.fillStyle = '#a9b494'; for (let i = 0; i < 4; i++) c.fillRect(W * .62 + i * u * 2.5, GY - u * (22 - i * 5), u * 26 - i * u * 5, u * 5); }
    if (f.includes('cave')) { c.save(); c.fillStyle = '#9fb3dd'; c.beginPath(); c.ellipse(W * .66, GY, u * 20, u * 22, 0, Math.PI, 0); c.fill(); c.fillStyle = '#5b6a9a'; c.beginPath(); c.ellipse(W * .66, GY, u * 13, u * 15, 0, Math.PI, 0); c.fill(); c.restore(); }
    if (f.includes('tower')) { c.fillStyle = '#5d4f7e'; c.fillRect(W * .5, GY - u * 50, u * 14, u * 50); for (let i = 0; i < 5; i++) { c.fillStyle = '#ffd36b'; c.fillRect(W * .5 + u * 5, GY - u * (44 - i * 9), u * 4, u * 4); } }
  }
  function ground(b, t) {
    if (!b.g) return;
    const g = c.createLinearGradient(0, GY, 0, H); g.addColorStop(0, b.g[0]); g.addColorStop(1, b.g[1]);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, H); c.lineTo(0, GY);
    for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, GY + Math.sin(x / W * 3) * u * (b.water ? Math.sin(t * 2 + x / 50) * .8 : 1)); c.lineTo(W, H); c.fill();
    if (b.water) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = u * .5; for (let i = 0; i < 14; i++) { const x = ((i * 89 % 100) / 100 * W + t * u * 4) % (W + u * 6) - u * 3, y = GY + u * (3 + (i % 5) * 3); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * 2, y - u, x + u * 4, y); c.stroke(); } }
  }
  function palm(x, y, dir, t) {
    c.save(); line(u * 2.4, '#a8693f'); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dir * u * 4, y - u * 12, x + dir * u * 2, y - u * 22); c.stroke();
    const tx = x + dir * u * 2, ty = y - u * 22; c.fillStyle = '#3fae5c';
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .7 + Math.sin(t + i) * .05; c.beginPath(); c.ellipse(tx + Math.cos(a) * u * 6, ty + Math.sin(a) * u * 4 + u * 2, u * 7, u * 1.8, a, 0, 7); c.fill(); }
    blob(tx, ty + u, u * 1.4, u * 1.4, '#8a5a3c'); blob(tx + u * 1.8, ty + u * 1.2, u * 1.4, u * 1.4, '#8a5a3c'); c.restore();
  }
  function trees(b, t) {
    const ty = b.tree; if (!ty) return;
    const spots = [W * .04, W * .96];
    spots.forEach((x, i) => {
      const y = GY + u * 2, dir = i ? -1 : 1;
      if (ty === 'palm') return palm(x, y, dir, t);
      c.save();
      if (ty === 'round') { line(u * 2.4, '#8a5a3c'); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - u * 14); c.stroke(); blob(x, y - u * 20, u * 9, u * 8, '#5cbf5a', u * .6); blob(x - u * 3, y - u * 22, u * 3, u * 2.5, '#7fd67a'); }
      if (ty === 'pine' || ty === 'snowpine') { line(u * 2, '#8a5a3c'); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - u * 8); c.stroke();
        for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - u * (30 - k * 7)); c.lineTo(x + u * (6 + k * 2), y - u * (14 - k * 4)); c.lineTo(x - u * (6 + k * 2), y - u * (14 - k * 4)); c.closePath(); c.fillStyle = '#3f9e5a'; c.fill(); line(u * .5); c.stroke();
          if (ty === 'snowpine') { c.beginPath(); c.moveTo(x, y - u * (30 - k * 7)); c.lineTo(x + u * 3, y - u * (25 - k * 7)); c.lineTo(x - u * 3, y - u * (25 - k * 7)); c.fillStyle = '#fff'; c.fill(); } } }
      if (ty === 'jungle') { for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * .6; c.fillStyle = k % 2 ? '#2f8a4a' : '#43a65c'; c.beginPath(); c.ellipse(x + Math.cos(a) * u * 6 * dir, y - u * 12 + Math.sin(a) * u * 6, u * 9, u * 3, a, 0, 7); c.fill(); } }
      if (ty === 'cactus') { c.fillStyle = '#5bb36a'; line(u * .5); const r = (xx, yy, w, h) => { c.beginPath(); c.roundRect(xx, yy, w, h, w / 2); c.fill(); c.stroke(); };
        r(x - u * 2, y - u * 16, u * 4, u * 16); r(x + dir * u * 2 - (dir < 0 ? u * 3 : 0), y - u * 11, u * 3, u * 6); r(x + dir * u * 4 - u * 1.5, y - u * 15, u * 3, u * 6); }
      if (ty === 'dead') { line(u * 1.6, '#4a3d63'); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - u * 16); c.moveTo(x, y - u * 10); c.lineTo(x + dir * u * 5, y - u * 16); c.moveTo(x, y - u * 13); c.lineTo(x - dir * u * 4, y - u * 19); c.stroke(); }
      c.restore();
    });
  }

  /* ---------- weather ---------- */
  function weather(kind, t, dt) {
    if (!kind) return;
    if (partKind !== kind) { partKind = kind; parts = []; }
    const max = { snow: 60, blizzard: 140, rain: 120, sand: 110, leaves: 14, petals: 16, sparks: 24, stars: 0, swirl: 18, fireflies: 20 }[kind] || 0;
    while (parts.length < max) parts.push({ x: rnd(0, W), y: rnd(-H, H), v: rnd(.6, 1.4), r: rnd(0, 6.28), k: parts.length });
    c.save();
    parts.forEach(q => {
      if (kind === 'snow') { q.y += dt * u * 6 * q.v; q.x += Math.sin(t + q.k) * dt * u * 2; blob(q.x, q.y, u * .5 * q.v, u * .5 * q.v, '#fff'); }
      if (kind === 'blizzard') { q.y += dt * u * 12 * q.v; q.x -= dt * u * 30 * q.v; c.globalAlpha = .85; blob(q.x, q.y, u * .45 * q.v, u * .45 * q.v, '#fff'); }
      if (kind === 'rain') { q.y += dt * u * 70 * q.v; q.x -= dt * u * 10; line(u * .25, 'rgba(220,235,255,.75)'); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + u * .5, q.y - u * 3); c.stroke(); }
      if (kind === 'sand') { q.x += dt * u * 40 * q.v; q.y += Math.sin(t * 2 + q.k) * dt * u * 3; c.globalAlpha = .6; blob(q.x, q.y, u * .35, u * .25, '#c98a3a'); }
      if (kind === 'leaves' || kind === 'petals') { q.y += dt * u * 4 * q.v; q.x += Math.sin(t * .8 + q.k) * dt * u * 6; q.r += dt;
        c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = kind === 'leaves' ? (q.k % 2 ? '#6fcf5a' : '#f0b03f') : (q.k % 2 ? '#ffb3d1' : '#fff'); c.beginPath(); c.ellipse(0, 0, u * .9, u * .45, 0, 0, 7); c.fill(); c.restore(); }
      if (kind === 'sparks' || kind === 'fireflies') { q.y -= dt * u * 2 * q.v; q.x += Math.sin(t + q.k) * dt * u * 3; c.globalAlpha = .5 + .5 * Math.sin(t * 4 + q.k); blob(q.x, q.y, u * .45, u * .45, kind === 'sparks' ? '#9ff3ff' : '#fff59a'); }
      if (kind === 'swirl') { q.r += dt * .6; const x = W * .72 + Math.cos(q.r + q.k) * u * (22 + q.k % 5 * 5), y = H * .3 + Math.sin(q.r * 1.3 + q.k) * u * 10; c.globalAlpha = .55; digit(String(q.k % 9 + 1), x, y, u * 3.4, DIG[q.k % DIG.length], q.r * 2); }
      c.globalAlpha = 1;
      if (q.y > H + 10) { q.y = -10; q.x = rnd(0, W); } if (q.y < -H - 10) q.y = H; if (q.x < -20) q.x = W + 10; if (q.x > W + 20) q.x = -10;
    });
    c.restore();
  }

  /* ---------- the cat and the friends ---------- */
  function cat(x, y, h, o) {
    o = o || {};
    if (!catImg) { blob(x, y - h * .45, h * .35, h * .45, catGirl ? '#fff6ea' : '#ffa552', u * .6); return; }
    const w = h * catImg.width / catImg.height;
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); if (o.rot) c.rotate(o.rot);
    c.scale(1 + (o.sq || 0), 1 - (o.sq || 0));
    c.globalAlpha = o.a == null ? 1 : o.a;
    c.drawImage(catImg, -w / 2, -h, w, h); c.restore();
  }
  function shadow(x, y, r) { c.save(); c.globalAlpha = .18; blob(x, y, r, r * .25, '#000'); c.restore(); }
  function hedgehog(x, y, s, t, k) {
    c.save(); c.translate(x, y); c.scale(s * u, s * u); line(.7);
    c.fillStyle = '#6b4430'; c.beginPath();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.05 + i * .09), r = i % 2 ? 7.5 : 10.5; c.lineTo(-1 + Math.cos(a) * r * 1.05, -5 + Math.sin(a) * r * .95); }
    c.lineTo(4, -1); c.closePath(); c.fill(); c.stroke();
    blob(0, -4.5, 8, 5.2, '#a8714c', .7);
    blob(6.5, -5, 4.2, 3.8, '#f3d2a6', .7); blob(10.6, -4.6, 1.2, 1.1, '#2b2340'); blob(7.6, -6.4, .9, 1.1, '#2b2340');
    blob(5.4, -3.4, 1.2, .7, '#ff9fbe'); blob(-4, -.2, 1.8, 1, '#5a3a28'); blob(3, -.2, 1.8, 1, '#5a3a28');
    if (k === 'wave') { c.save(); c.translate(7, -9); c.rotate(-.6 + Math.sin(t * 8) * .4); blob(0, -2.5, 1.2, 2.8, '#f3d2a6', .6); c.restore(); }
    c.restore();
  }
  function bird(x, y, s, t) {
    c.save(); c.translate(x, y - (14 + Math.sin(t * 3) * 2) * s * u); c.scale(s * u, s * u); line(.6);
    c.fillStyle = '#4dabf7'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-8, -2); c.lineTo(-8, 2); c.closePath(); c.fill(); c.stroke();
    blob(0, 0, 4.5, 4, '#ffd23f', .6); blob(1, 1.4, 2.8, 2.2, '#fff3c0');
    c.save(); c.scale(1, .3 + .7 * Math.abs(Math.sin(t * 12))); blob(-1, -3, 3.2, 2.2, '#4dabf7', .6); c.restore();
    c.fillStyle = '#ff8a00'; c.beginPath(); c.moveTo(4, -.6); c.lineTo(6.6, .2); c.lineTo(4, 1); c.closePath(); c.fill(); c.stroke();
    blob(2.2, -1.2, .7, .8, '#2b2340'); c.restore();
  }
  function turtle(x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s * u, s * u); line(.7);
    blob(-6, -1, 2, 1.4, '#9fd47e', .6); blob(5, -1, 2, 1.4, '#9fd47e', .6);
    const hy = -4 + Math.sin(t * 1.5) * .5; blob(10, hy, 3.2, 2.8, '#9fd47e', .7);
    blob(11, hy - .8, .7, .8, '#2b2340'); line(.4); c.beginPath(); c.arc(11, hy - .8, 1.3, 0, 7); c.stroke(); c.beginPath(); c.arc(8.6, hy - .8, 1.2, 0, 7); c.stroke();
    line(.7); c.beginPath(); c.ellipse(0, -1, 9, 7.5, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#4fae6a'; c.fill(); c.stroke();
    c.fillStyle = '#7fcf8a'; [[-4, -3.5], [0, -5.5], [4, -3.5]].forEach(([a, b2]) => { c.beginPath(); for (let i = 0; i < 6; i++) { const ang = i * Math.PI / 3; c.lineTo(a + Math.cos(ang) * 2.1, b2 + Math.sin(ang) * 1.8); } c.closePath(); c.fill(); });
    c.restore();
  }
  function robot(x, y, s, t) {
    c.save(); c.translate(x, y - Math.abs(Math.sin(t * 4)) * .6 * s * u); c.scale(s * u, s * u); line(.7);
    c.fillStyle = '#7d86b8'; c.beginPath(); c.roundRect(-5, -2.4, 10, 2.6, 1.3); c.fill(); c.stroke();
    c.fillStyle = '#c9d6ee'; c.beginPath(); c.roundRect(-4, -10, 8, 8, 2); c.fill(); c.stroke();
    c.fillStyle = '#e3ebfb'; c.beginPath(); c.roundRect(-5.5, -19, 11, 9, 3); c.fill(); c.stroke();
    c.fillStyle = '#2b2f55'; c.beginPath(); c.roundRect(-4, -17.5, 8, 6, 2); c.fill();
    const bl = Math.sin(t * 3) > .95 ? .2 : 1; c.fillStyle = '#5ff3ff'; c.beginPath(); c.ellipse(-1.8, -14.5, .9, 1.2 * bl, 0, 0, 7); c.ellipse(1.8, -14.5, .9, 1.2 * bl, 0, 0, 7); c.fill();
    line(.5); c.beginPath(); c.moveTo(0, -19); c.lineTo(0, -21.5); c.stroke(); blob(0, -22.3, 1, 1, Math.sin(t * 5) > 0 ? '#ff5c8a' : '#ffd23f', .5);
    c.save(); c.translate(-4.5, -8); c.rotate(.3 + Math.sin(t * 2) * .2); c.fillStyle = '#c9d6ee'; c.beginPath(); c.roundRect(-1, 0, 2, 5, 1); c.fill(); c.stroke(); c.restore();
    c.save(); c.translate(4.5, -8); c.rotate(-.3 - Math.sin(t * 2) * .2); c.fillStyle = '#c9d6ee'; c.beginPath(); c.roundRect(-1, 0, 2, 5, 1); c.fill(); c.stroke(); c.restore();
    c.restore();
  }
  const FR = { h: hedgehog, b: bird, t: turtle, r: robot };
  /* friends stand in a little crowd behind the cat */
  function team(f, cx, t, o) {
    o = o || {};
    [...f].forEach((k, i) => {
      const x = cx - u * (13 + i * 11) * (o.dir || 1), j = o.jump ? Math.abs(Math.sin(t * 6 + i)) * u * 3 : 0;
      if (k !== 'b') shadow(x, GY + u * .5, u * 5);
      FR[k](x, GY - j, k === 'r' ? .95 : 1, t + i, o.wave && i === 0 ? 'wave' : '');
    });
  }

  /* ---------- props: things that block the way ---------- */
  function obstacle(kind, x, r, t, b) {
    c.save(); const y = GY;
    if (kind === 'water') {
      blob(x, y + u * 3, u * 16, u * 3.6, b.water ? '#3fb1e8' : '#4dc3f0', u * .6);
      for (let i = 0; i < 5; i++) { const q = sm(i * .16, i * .16 + .2, r); if (q <= 0) continue; const sx = x - u * 12 + i * u * 6;
        c.globalAlpha = q; blob(sx, y + u * 2.4 - (1 - q) * u * 4, u * 2.6, u * 1.4, '#c9c3d6', u * .5); digit(String(i + 1), sx, y + u * 2.1 - (1 - q) * u * 4, u * 2.2, DIG[i]); c.globalAlpha = 1; }
    }
    if (kind === 'log') { c.translate(x + r * u * 30, 0); c.globalAlpha = 1 - sm(.6, 1, r);
      c.fillStyle = '#a8693f'; line(u * .6); c.beginPath(); c.roundRect(-u * 12, y - u * 6, u * 24, u * 6, u * 3); c.fill(); c.stroke(); blob(u * 12, y - u * 3, u * 2, u * 3, '#e3b07a', u * .5); }
    if (kind === 'rock' || kind === 'dune') { const s = 1 - .7 * sm(0, 1, r);
      c.translate(x + r * u * 20, 0); c.rotate(r * 2); blob(0, y - u * 7 * s, u * 11 * s, u * 8 * s, kind === 'dune' ? '#e3ad62' : '#9a98b0', u * .6);
      blob(-u * 3 * s, y - u * 10 * s, u * 3 * s, u * 2 * s, 'rgba(255,255,255,.35)'); }
    if (kind === 'ice') { const h = u * 30 * (1 - sm(0, 1, r));
      c.fillStyle = '#bfe6ff'; line(u * .6); c.beginPath(); c.roundRect(x - u * 8, y - h, u * 16, h + 1, u * 2); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(x - u * 4, y - h + u * 3); c.lineTo(x - u * 1, y - h * .6); c.lineTo(x - u * 3, y - h * .3); c.stroke();
      for (let i = 0; i < 4; i++) { const dy = ((t * 30 + i * 13) % 20) * u * .3; blob(x - u * 6 + i * u * 4, y - h + dy, u * .5, u * .8, '#8fd0ff'); } }
    if (kind === 'gate') { const op = sm(0, 1, r) * u * 9, col = b === BI.city ? '#9aa6c8' : b === BI.muddle ? '#6a5a92' : b === BI.desert ? '#d9a35e' : '#9ca38a';
      c.fillStyle = '#3a2a55'; c.fillRect(x - u * 9, y - u * 26, u * 18, u * 26);
      glow(x, y - u * 12, u * 14, 'rgba(255,240,170,' + .9 * sm(0, 1, r) + ')');
      line(u * .6); c.fillStyle = col; c.fillRect(x - u * 9 - op, y - u * 26, u * 9, u * 26); c.strokeRect(x - u * 9 - op, y - u * 26, u * 9, u * 26);
      c.fillRect(x + op, y - u * 26, u * 9, u * 26); c.strokeRect(x + op, y - u * 26, u * 9, u * 26);
      c.fillStyle = col; c.fillRect(x - u * 12, y - u * 30, u * 24, u * 4); c.strokeRect(x - u * 12, y - u * 30, u * 24, u * 4);
      if (r < .5) [3, 7, 1].forEach((n, i) => digit(String(n), x - u * 4 + i * u * 4, y - u * 15, u * 3, DIG[i])); }
    if (kind === 'tornado') { const s = 1 - .85 * sm(0, 1, r);
      for (let i = 0; i < 9; i++) { const k = i / 8, w = u * (3 + 13 * k) * s, yy = y - u * 34 * s * k, ox = Math.sin(t * 4 + i * .8) * u * 2 * s;
        c.globalAlpha = .75; c.beginPath(); c.ellipse(x + ox, yy, w, w * .28, 0, 0, 7); c.fillStyle = i % 2 ? '#a9b2c8' : '#c3cada'; c.fill(); line(u * .4, '#6d7690'); c.stroke(); }
      c.globalAlpha = 1; }
    if (kind === 'vines') { const q = sm(0, 1, r);
      for (let i = 0; i < 6; i++) { const x0 = x - u * 12 + i * u * 4.8; line(u * 1.2, '#2f8a4a'); c.beginPath(); c.moveTo(x0, -10);
        for (let k = 1; k <= 8; k++) c.lineTo(x0 + (1 - q) * Math.sin(k * 1.3 + i * 2 + t) * u * 5, lerp(GY * .1, GY - u * 2, k / 8) - q * (k / 8) * GY * .55); c.stroke();
        blob(x0, lerp(GY - u * 2, GY * .45, q), u * 1.6, u * 1, '#5cbf5a'); } }
    if (kind === 'order') { for (let i = 0; i < 5; i++) { const q = sm(.1 + i * .05, .6 + i * .05, r),
        mx = x + Math.sin(i * 7.3) * u * 12, my = y - u * (14 + Math.cos(i * 4.1) * 7), ox = x - u * 12 + i * u * 6, oy = y - u * 12;
        digit(String(i + 1), lerp(mx, ox, q), lerp(my, oy, q) + (q < 1 ? Math.sin(t * 3 + i) * u : 0), u * 4.4, DIG[i], (1 - q) * Math.sin(i * 3) * .9); }
      if (r > .7) sparkles(x, y - u * 12, u * 16, t, 5); }
    c.restore();
  }
  /* ---------- things to find ---------- */
  function item(kind, x, y, t, s) {
    c.save(); c.translate(x, y); c.scale(s || 1, s || 1); line(u * .5);
    glow(0, 0, u * 11, 'rgba(255,248,190,.9)', .8 + .2 * Math.sin(t * 4));
    if (kind === 'crystal' || kind === 'crystals') {
      const one = (dx, col) => { c.beginPath(); c.moveTo(dx, -u * 6); c.lineTo(dx + u * 3.5, -u * 1.5); c.lineTo(dx, u * 5); c.lineTo(dx - u * 3.5, -u * 1.5); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.beginPath(); c.moveTo(dx, -u * 6); c.lineTo(dx, u * 5); c.moveTo(dx - u * 3.5, -u * 1.5); c.lineTo(dx + u * 3.5, -u * 1.5); c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); line(u * .5); };
      if (kind === 'crystals') ['#ff8ad8', '#8ad8ff', '#a8ff9a', '#ffe28a', '#c29aff'].forEach((col, i) => one((i - 2) * u * 6.5, col)); else one(0, '#7fe3ff');
    }
    if (kind === 'book') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-u * 6, u * 3); c.lineTo(-u * 6, -u * 3); c.quadraticCurveTo(-u * 3, -u * 4.5, 0, -u * 3); c.quadraticCurveTo(u * 3, -u * 4.5, u * 6, -u * 3); c.lineTo(u * 6, u * 3); c.quadraticCurveTo(u * 3, u * 1.5, 0, u * 3); c.quadraticCurveTo(-u * 3, u * 1.5, -u * 6, u * 3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -u * 3); c.lineTo(0, u * 3); c.stroke(); }
    if (kind === 'abacus') { c.strokeRect(-u * 6, -u * 5, u * 12, u * 10); c.fillStyle = '#a8693f'; c.fillRect(-u * 6, -u * 5, u * 12, u * 1.2); c.fillRect(-u * 6, u * 3.8, u * 12, u * 1.2);
      for (let r = 0; r < 3; r++) { c.beginPath(); c.moveTo(-u * 6, -u * 2 + r * u * 2.4); c.lineTo(u * 6, -u * 2 + r * u * 2.4); c.stroke(); for (let k = 0; k < 4; k++) blob(-u * 4 + k * u * 1.6 + (k > 1 ? u * 3 : 0), -u * 2 + r * u * 2.4, u * .8, u * .8, DIG[r + k]); } }
    if (kind === 'scroll') { c.fillStyle = '#ffe9b8'; c.fillRect(-u * 5, -u * 4, u * 10, u * 8); c.strokeRect(-u * 5, -u * 4, u * 10, u * 8); blob(-u * 5, 0, u * 1.2, u * 4.4, '#d9a35e', u * .5); blob(u * 5, 0, u * 1.2, u * 4.4, '#d9a35e', u * .5);
      line(u * .3, '#a07a4a'); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-u * 3, -u * 2 + i * u * 2); c.lineTo(u * 3, -u * 2 + i * u * 2); c.stroke(); } }
    if (kind === 'bottle') { c.rotate(-.5); c.fillStyle = 'rgba(160,230,200,.85)'; c.beginPath(); c.roundRect(-u * 3, -u * 3, u * 8, u * 6, u * 2.5); c.fill(); c.stroke(); c.fillStyle = '#a8693f'; c.fillRect(-u * 6, -u * 1.2, u * 3, u * 2.4); c.fillStyle = '#fff6d6'; c.fillRect(-u * 1, -u * 1.5, u * 4, u * 3); }
    if (kind === 'tablet') { c.fillStyle = '#b8b2a0'; c.beginPath(); c.roundRect(-u * 5, -u * 6, u * 10, u * 12, u * 2); c.fill(); c.stroke(); line(u * .35, '#6d6655'); for (let i = 0; i < 3; i++) { c.beginPath(); for (let k = 0; k <= i; k++) c.rect(-u * 3 + k * u * 2, -u * 3.5 + i * u * 3, u * .6, u * 1.6); c.stroke(); } }
    if (kind === 'chip') { c.fillStyle = '#2b2f55'; c.fillRect(-u * 5, -u * 4, u * 10, u * 8); c.strokeRect(-u * 5, -u * 4, u * 10, u * 8); c.fillStyle = '#5ff3ff'; c.font = `900 ${u * 3}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1+2', 0, 0);
      line(u * .4, '#ffd23f'); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-u * 3.5 + i * u * 2.3, -u * 4); c.lineTo(-u * 3.5 + i * u * 2.3, -u * 6); c.moveTo(-u * 3.5 + i * u * 2.3, u * 4); c.lineTo(-u * 3.5 + i * u * 2.3, u * 6); c.stroke(); } }
    if (kind === 'panel') { c.rotate(-.25); c.fillStyle = '#2f5fbf'; c.fillRect(-u * 7, -u * 4, u * 14, u * 8); c.strokeRect(-u * 7, -u * 4, u * 14, u * 8); line(u * .3, '#9fc2ff'); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-u * 7 + i * u * 3.5, -u * 4); c.lineTo(-u * 7 + i * u * 3.5, u * 4); c.stroke(); } c.beginPath(); c.moveTo(-u * 7, 0); c.lineTo(u * 7, 0); c.stroke(); }
    if (kind === 'star') { c.rotate(Math.sin(t) * .15); star(0, 0, u * 7, '#ffe066', u * .6); blob(-u * 1.6, -u * .6, u * .8, u * 1, '#2b2340'); blob(u * 1.6, -u * .6, u * .8, u * 1, '#2b2340'); c.beginPath(); c.arc(0, u * .6, u * 1.4, .2, Math.PI - .2); line(u * .4); c.stroke(); }
    c.restore();
  }
  function muddle(x, y, s, t, mood) {
    c.save(); c.translate(x + Math.sin(t * 1.3) * u * 2, y + Math.sin(t * 2) * u); c.scale(s, s);
    const puffs = [[-14, 2, 10], [-5, -6, 12], [7, -5, 11], [15, 3, 9], [0, 5, 12]];
    puffs.forEach(([a, b2, r]) => blob(a * u, b2 * u, r * u, r * u * .9, '#3a2a55'));
    puffs.forEach(([a, b2, r]) => blob(a * u, b2 * u, (r - .8) * u, (r - .8) * u * .9, '#8c84a8'));
    blob(-6 * u, -9 * u, 5 * u, 3 * u, 'rgba(255,255,255,.2)');
    if (mood !== 'gone') {
      blob(-5 * u, -1 * u, 3.2 * u, 3.6 * u, '#fff', u * .5); blob(5 * u, -1 * u, 3.2 * u, 3.6 * u, '#fff', u * .5);
      const lx = Math.sin(t * 2) * u; blob(-5 * u + lx, 0, 1.5 * u, 1.8 * u, '#2b2340'); blob(5 * u + lx, 0, 1.5 * u, 1.8 * u, '#2b2340');
      line(u * .8); c.beginPath(); c.moveTo(-9 * u, -6 * u); c.lineTo(-2 * u, -4 * u); c.moveTo(9 * u, -6 * u); c.lineTo(2 * u, -4 * u); c.stroke();
      c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-5 * u + i * 1.25 * u, 6 * u + (i % 2 ? -1 : 1) * u * .8); c.stroke();
    }
    c.restore();
  }
  function bolt(x, y, t) { if (Math.sin(t * 1.7) < .985) return false; c.save(); line(u * .8, '#3a2a55'); c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - u * 3, y + u * 9); c.lineTo(x + u, y + u * 9); c.lineTo(x - u * 2, y + u * 18); c.lineTo(x + u * 5, y + u * 6); c.lineTo(x + u, y + u * 6); c.lineTo(x + u * 3, y); c.closePath(); c.fill(); c.stroke(); c.restore(); return true; }
  /* digits of knowledge flying from the cat to what it solves */
  function beam(x1, y1, x2, y2, q, n) {
    for (let k = 0; k < (n || 6); k++) { const s = clamp(q * 1.6 - k * .12, 0, 1); if (s <= 0 || s >= 1) continue;
      const x = lerp(x1, x2, s), y = lerp(y1, y2, s) - Math.sin(s * Math.PI) * u * 10;
      glow(x, y, u * 4, 'rgba(255,250,200,.9)'); digit(String(k % 9 + 1), x, y, u * 3.6, DIG[k % DIG.length], s * 6); }
  }
  function house(x, y, t, inWin) {
    c.save(); line(u * .7);
    c.fillStyle = '#ffb27a'; c.fillRect(x - u * 15, y - u * 22, u * 30, u * 22); c.strokeRect(x - u * 15, y - u * 22, u * 30, u * 22);
    c.fillStyle = '#e85d5d'; c.beginPath(); c.moveTo(x - u * 19, y - u * 21); c.lineTo(x, y - u * 36); c.lineTo(x + u * 19, y - u * 21); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.roundRect(x - u * 8, y - u * 19, u * 16, u * 13, [u * 8, u * 8, 0, 0]); c.fill(); c.stroke();
    if (inWin) { c.save(); c.beginPath(); c.roundRect(x - u * 8, y - u * 19, u * 16, u * 13, [u * 8, u * 8, 0, 0]); c.clip(); cat(x, y - u * 1 + Math.sin(t * 2) * u * .5, u * 20, {}); c.restore(); line(u * .7); c.beginPath(); c.roundRect(x - u * 8, y - u * 19, u * 16, u * 13, [u * 8, u * 8, 0, 0]); c.stroke(); }
    c.fillStyle = '#a8693f'; c.fillRect(x - u * 10, y - u * 7, u * 20, u * 2.4); c.strokeRect(x - u * 10, y - u * 7, u * 20, u * 2.4);
    c.restore();
  }

  /* ---------- one frame ---------- */
  let prevT = 0;
  function draw(t) {
    const dt = clamp(t - prevT, 0, .1); prevT = t;
    const D = DAYS[day() - 1], b = BI[D.b], night = D.fl.includes('night');
    const L = 9, p = (t % L) / L, cy = GY + u * .5, ch = u * 24;
    c.clearRect(0, 0, W, H);
    sky(b, night, t); far(b, D, t); extras(b, D, t, p); ground(b, t); trees(b, t);
    let flash = false;
    switch (D.e) {
      case 'window': { house(W * .62, GY, t, true); const wv = Math.sin(t * 6); star(W * .62 + u * 12, GY - u * 24 + wv * u, u * 2, '#ffe066'); break; }
      case 'home': { const q = sm(.05, .55, p);
        house(W * .62, GY, t, p > .6);
        if (p <= .6) { const x = lerp(W * .15, W * .6, q); shadow(x, cy, u * 7); cat(x, cy - Math.abs(Math.sin(t * 8)) * u * 1.5, ch); }
        team(D.f, W * .45 - (p > .6 ? 0 : (1 - q) * W * .2), t, { jump: p > .6 });
        if (p > .6) sparkles(W * .62, GY - u * 14, u * 14, t, 6); break; }
      case 'intro': { const q = sm(0, .4, p), mx = lerp(W * 1.25, W * .68, q);
        house(W * .25, GY, t, false); muddle(mx, H * .3, 1, t);
        for (let i = 0; i < 7; i++) { const s = sm(.4 + i * .04, .9, p); if (s > 0) digit(String(i + 1), mx + Math.cos(i * 2.1) * u * 30 * s, H * .3 + Math.sin(i * 1.7) * u * 18 * s + s * u * 20, u * 4, DIG[i], s * 8 + i); }
        const j = p > .4 && p < .55 ? Math.sin((p - .4) / .15 * Math.PI) * u * 5 : 0; shadow(W * .4, cy, u * 7); cat(W * .4, cy - j, ch); break; }
      case 'walk': case 'slide': {
        const q = (p * 1.15) % 1, x = lerp(-W * .05, W * 1.05, q), hop = Math.abs(Math.sin(t * 8)) * u * 1.6;
        if (D.e === 'slide') { const yy = GY - u * 30 + q * u * 30; c.save(); line(u * .7); c.fillStyle = '#ff6b6b'; c.fillRect(x - u * 9, yy - u * 1, u * 18, u * 2); c.strokeRect(x - u * 9, yy - u * 1, u * 18, u * 2); c.restore(); cat(x, yy - u, ch, { rot: .25 }); for (let i = 0; i < 6; i++) blob(x - u * (10 + i * 3), yy + Math.sin(i + t * 9) * u, u * .8, u * .8, '#fff'); break; }
        if (D.fl.includes('shield')) { c.save(); c.globalAlpha = .25 + .1 * Math.sin(t * 4); blob(x - u * 20, GY, u * 40, u * 30, '#7fe3ff'); c.restore(); }
        team(D.f, x, t);
        if (D.fl.includes('glow')) glow(x, cy - ch * .5, u * 20, 'rgba(255,230,150,.8)');
        shadow(x, cy, u * 7); cat(x, cy - hop, ch, { sq: Math.sin(t * 16) * .02 });
        if (D.fl.includes('wave')) hedgehog(W * .2, GY, 1, t, 'wave');
        break; }
      case 'solve': {
        const cx = W * .3, tx = W * .66, r = sm(.55, .8, p) * (1 - sm(.94, 1, p)), j = p > .8 && p < .94 ? Math.abs(Math.sin((p - .8) * 22)) * u * 4 : 0;
        obstacle(D.p, tx, r, t, b);
        team(D.f, cx, t, { jump: p > .8 && p < .94 });
        if (p > .25 && p < .62) { glow(cx, cy - ch * .55, u * 16, 'rgba(255,240,170,.9)'); beam(cx, cy - ch * .7, tx, GY - u * 12, (p - .25) / .37); }
        shadow(cx, cy, u * 7); cat(cx, cy - j, ch);
        if (p > .78 && p < .94) sparkles(tx, GY - u * 12, u * 14, t, 7);
        break; }
      case 'find': {
        const ix = W * .66, iy = GY - u * 16 + Math.sin(t * 2) * u, q = sm(.08, .45, p), cx = lerp(W * .22, W * .52, q), take = sm(.5, .66, p), back = sm(.92, 1, p);
        if (take < 1 || back > 0) { const a = back > 0 ? back : 1; c.save(); c.globalAlpha = a; item(D.p, lerp(ix, cx, take * (1 - back)), lerp(iy, cy - ch * .6, take * (1 - back)), t, 1 - take * .6 * (1 - back)); c.restore(); }
        team(D.f, cx, t, { jump: p > .66 && p < .92 });
        if (p > .62 && p < .92) { glow(cx, cy - ch * .55, u * 22 * (1 - sm(.62, .92, p) * .5), 'rgba(255,240,170,.95)'); sparkles(cx, cy - ch * .55, u * 16, t, 8); }
        const j = p > .66 && p < .92 ? Math.abs(Math.sin((p - .66) * 24)) * u * 4 : Math.abs(Math.sin(t * 8)) * u * (q > 0 && q < 1 ? 1.5 : 0);
        shadow(cx, cy, u * 7); cat(cx, cy - j, ch);
        break; }
      case 'meet': {
        const cx = W * .32, newb = D.f.slice(-1), old = D.f.slice(0, -1), q = sm(.08, .45, p), fx = lerp(W * 1.1, W * .56, q), happy = p > .48 && p < .95;
        team(old, cx, t, { jump: happy });
        shadow(cx, cy, u * 7); cat(cx, cy - (happy ? Math.abs(Math.sin(t * 7)) * u * 4 : 0), ch);
        if (newb !== 'b') shadow(fx, GY + u * .5, u * 5);
        c.save(); c.translate(fx, 0); c.scale(-1, 1); FR[newb](0, GY - (happy ? Math.abs(Math.sin(t * 7 + 1)) * u * 3 : 0), newb === 'r' ? .95 : 1, t, ''); c.restore();
        if (happy) for (let i = 0; i < 3; i++) { const hy = GY - u * (30 + ((t * 10 + i * 7) % 20)); c.globalAlpha = .9; digit('❤', (cx + fx) / 2 + (i - 1) * u * 6, hy, u * 4, '#ff5c8a'); c.globalAlpha = 1; }
        break; }
      case 'rest': {
        const fx = W * .5;
        glow(fx, GY - u * 4, u * 30, 'rgba(255,170,80,.55)');
        c.save(); line(u * .6); c.fillStyle = '#8a5a3c'; c.fillRect(fx - u * 6, GY - u * 1.5, u * 12, u * 2); c.strokeRect(fx - u * 6, GY - u * 1.5, u * 12, u * 2); c.restore();
        for (let i = 0; i < 3; i++) { const f = 1 + .15 * Math.sin(t * 9 + i * 2); c.beginPath(); c.moveTo(fx - u * 3 + i * u * 3 - u * 2, GY - u * 1.5); c.quadraticCurveTo(fx - u * 3 + i * u * 3, GY - u * 9 * f, fx - u * 3 + i * u * 3 + u * 2, GY - u * 1.5); c.fillStyle = ['#ff8a00', '#ffd23f', '#ff5c5c'][i]; c.fill(); }
        team(D.f, W * .36, t * .3);
        shadow(W * .36, cy, u * 7); cat(W * .36, cy, ch * .95, { sq: Math.sin(t * 1.5) * .02 });
        for (let i = 0; i < 3; i++) { const z = (t * .4 + i / 3) % 1; c.globalAlpha = 1 - z; digit('z', W * .36 + u * 6 + z * u * 8, cy - ch - z * u * 10, u * (2 + z * 2), '#cfe3ff'); c.globalAlpha = 1; }
        break; }
      case 'sail': {
        const x = W * .46 + Math.sin(t * .5) * u * 4, bob = Math.sin(t * 2) * u * 1.2, tilt = Math.sin(t * 1.6) * (b.bolt ? .12 : .05);
        c.save(); c.translate(x, GY + u * 2 + bob); c.rotate(tilt); line(u * .6);
        c.fillStyle = '#a8693f'; for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(-u * 15 + i * u * 6, -u * 2, u * 6, u * 4, u * 2); c.fill(); c.stroke(); }
        line(u * 1); c.beginPath(); c.moveTo(u * 8, -u * 2); c.lineTo(u * 8, -u * 30); c.stroke(); line(u * .6);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(u * 8.5, -u * 29); c.quadraticCurveTo(u * 20, -u * 18, u * 8.5, -u * 6); c.closePath(); c.fill(); c.stroke();
        digit('5', u * 12, -u * 17, u * 4, '#3d8bff');
        cat(-u * 3, -u * 1.5, ch, {}); c.restore();
        if (D.f.includes('b')) bird(x + u * 14, GY - u * 18, 1, t);
        if (b.bolt) flash = bolt(W * .72, H * .08, t);
        break; }
      case 'fly': {
        const space = D.b === 'space', q = space ? 0 : (p * 1.2) % 1, rx = space ? lerp(-W * .1, W * 1.1, p) : W * .6, ry = space ? H * .45 + Math.sin(t) * u * 4 : GY - q * q * H * 1.2;
        if (!space && q < .2) for (let i = 0; i < 8; i++) blob(rx + (i - 4) * u * 3, GY - u, u * (3 + Math.sin(t * 9 + i)), u * 2, 'rgba(255,255,255,.8)');
        if (!space) { team(D.f, W * .4, t, { jump: true }); }
        c.save(); c.translate(rx, ry); if (space) c.rotate(Math.PI / 2 - .2); line(u * .7);
        for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-u * 3 + i * u * 3, u * 10); c.lineTo(-u * 1.5 + i * u * 1.5 - u * 1.5 + u * 1.5, u * (14 + 3 * Math.abs(Math.sin(t * 20 + i)))); c.lineTo(-u * 1.5 + i * u * 3 + u * 1.5 - u * 1.5, u * 10); c.fillStyle = i === 1 ? '#ffd23f' : '#ff8a00'; c.fill(); }
        c.fillStyle = '#ff5c5c'; c.beginPath(); c.moveTo(-u * 5, u * 4); c.lineTo(-u * 9, u * 11); c.lineTo(-u * 5, u * 10); c.fill(); c.stroke(); c.beginPath(); c.moveTo(u * 5, u * 4); c.lineTo(u * 9, u * 11); c.lineTo(u * 5, u * 10); c.fill(); c.stroke();
        c.fillStyle = '#eef2ff'; c.beginPath(); c.moveTo(0, -u * 16); c.quadraticCurveTo(u * 7, -u * 6, u * 5, u * 10); c.lineTo(-u * 5, u * 10); c.quadraticCurveTo(-u * 7, -u * 6, 0, -u * 16); c.fill(); c.stroke();
        c.fillStyle = '#ff5c5c'; c.beginPath(); c.moveTo(0, -u * 16); c.quadraticCurveTo(u * 4, -u * 12, u * 5.6, -u * 9); c.lineTo(-u * 5.6, -u * 9); c.quadraticCurveTo(-u * 4, -u * 12, 0, -u * 16); c.fill(); c.stroke();
        c.save(); c.beginPath(); c.arc(0, -u * 2, u * 3.6, 0, 7); c.fillStyle = '#bfe6ff'; c.fill(); c.clip(); if (space) c.rotate(-(Math.PI / 2 - .2)); cat(0, u * 3.4, u * 10, {}); c.restore();
        c.beginPath(); c.arc(0, -u * 2, u * 3.6, 0, 7); c.stroke(); c.restore();
        break; }
      case 'boss': {
        const k = +(D.fl.find(f => /^b\d/.test(f)) || 'b1').slice(1), mx = W * .7, my = H * .32;
        const melt = k === 5 ? sm(.3, .9, p) : 0, s = (k === 4 ? .95 : 1.1) * (1 - melt * .8);
        flash = bolt(mx - u * 8, my + u * 8, t * 1.3) && k < 5;
        c.save(); c.globalAlpha = 1 - melt * .9; muddle(mx, my, s, t); c.restore();
        const cx = W * .34;
        team(D.f, cx, t, { jump: k >= 4 && p > .5 });
        if (k === 2) for (let i = 0; i < 6; i++) { const q = clamp(p * 1.4 - i * .1, 0, 1); digit(String(i + 1), lerp(mx, cx + u * (i - 3) * 6, q), lerp(my, GY - u * 34, q) + (q >= 1 ? 0 : Math.sin(q * 9) * u * 3), u * 4, DIG[i], (1 - q) * 6); }
        if (k === 3 && p > .2 && p < .7) { const q = (p - .2) / .5; beam(cx, cy - ch * .7, lerp(cx, mx, Math.min(q, .6) * 1.6 > 1 ? 1 : Math.min(q, .6) * 1.6), my, q, 3); }
        if (k >= 4 && p > .15) { glow(cx, cy - ch * .5, u * 30, 'rgba(255,240,170,.9)'); line(u * (2 + Math.sin(t * 20)), 'rgba(255,240,170,.9)'); c.beginPath(); c.moveTo(cx, cy - ch * .7); c.quadraticCurveTo((cx + mx) / 2, my - u * 20, mx, my); c.stroke(); beam(cx, cy - ch * .7, mx, my, ((p - .15) * 2) % 1, 8); }
        shadow(cx, cy, u * 7); cat(cx, cy - (k >= 4 ? Math.abs(Math.sin(t * 6)) * u * 2 : 0), ch);
        if (k === 5 && melt > .6) sparkles(mx, my, u * 26, t, 10);
        break; }
      case 'win': {
        c.save(); c.translate(W * .5, H * .2); c.rotate(t * .2); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,240,170,.25)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-u * 6, -H); c.lineTo(u * 6, -H); c.fill(); } c.restore();
        const cx = W * .55; team(D.f, cx, t, { jump: true }); shadow(cx, cy, u * 7); cat(cx, cy - Math.abs(Math.sin(t * 6)) * u * 5, ch);
        for (let i = 0; i < 9; i++) { const y = ((t * 30 + i * 37) % (H * .8)); c.save(); c.translate((i * 113 % 100) / 100 * W, y); c.rotate(t * 3 + i); c.fillStyle = DIG[i % DIG.length]; c.fillRect(-u, -u * .5, u * 2, u); c.restore(); }
        break; }
    }
    weather(b.wx || (D.b === 'jungle' && night ? 'fireflies' : ''), t, dt);
    if (night) { c.fillStyle = 'rgba(20,16,60,.18)'; c.fillRect(0, 0, W, H); }
    if (flash) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, W, H); }
  }

  function text(lang, girl) {
    const L = T[lang] || T.ru, nm = (NAMES[lang] || NAMES.ru)[girl ? 1 : 0];
    return L[day() - 1].replace(/\{n\}/g, nm);
  }
  /* every line for both cats, for recording the voice */
  function allTexts(lang) { const L = T[lang] || T.ru, out = []; [0, 1].forEach(g => L.forEach(s => out.push(s.replace(/\{n\}/g, (NAMES[lang] || NAMES.ru)[g])))); return out; }

  window.Story = { peek: n => { forced = n; }, mount, run, setCat, advance, day, text, allTexts, DAYS: DAYS.length };
})();
