// The demo world of the promo video: one trainee (Мария Иванова) at West Gym, Пловдив, on
// Thursday 14 January 2027 at 20:45 (Sofia), shaped like theindex-api's responses. Everything here
// is invented; the faces are the portraits in assets/people.
//
// `createApi()` returns a handler for every /api request the trainee's pages make, with the little
// state the video changes (a booking, a claimed badge, a reaction, a logged result).

/** The moment the video happens: Thursday 14 Jan 2027, 20:45 in Sofia (UTC+2 in winter). */
export const NOW = '2027-01-14T18:45:00.000Z';

/** Images are served by the recorder from assets/ under this made-up host. */
export const MEDIA = 'https://media.promo.local';

const at = (day, time) => `${day}T${time}+02:00`;
const iso = (day, time) => new Date(at(day, time)).toISOString();

// ---------------------------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------------------------

const photo = (file) => (file ? `${MEDIA}/people/${file}` : null);

export const ME = {
  accountId: 'acc-maria',
  traineeId: 'tr-maria',
  name: 'Мария Иванова',
  email: 'maria.ivanova@example.com',
  photo: 'maria.webp',
};

const people = {
  maria: ['acc-maria', 'Мария Иванова', 'maria.webp', 'TRAINEE'],
  elena: ['acc-elena', 'Елена Петкова', 'elena.webp', 'TRAINEE'],
  kaloyan: ['acc-kaloyan', 'Калоян Тодоров', 'kaloyan.webp', 'TRAINEE'],
  viktoria: ['acc-viktoria', 'Виктория Николова', 'viktoria.webp', 'TRAINEE'],
  desislava: ['acc-desislava', 'Десислава Георгиева', 'desislava.webp', 'TRAINEE'],
  ivan: ['acc-ivan', 'Иван Колев', 'ivan.webp', 'TRAINEE'],
  petar: ['acc-petar', 'Петър Василев', null, 'TRAINEE'],
  ani: ['acc-ani', 'Ани Христова', null, 'TRAINEE'],
  stefan: ['acc-stefan', 'Стефан Ангелов', null, 'TRAINEE'],
  nikolay: ['acc-nikolay', 'Николай Стоянов', 'trainer-nikolay.webp', 'TRAINER'],
  georgi: ['acc-georgi', 'Георги Димитров', 'trainer-georgi.webp', 'TRAINER'],
};

const member = (key) => {
  const [accountId, name, file, profileType] = people[key];
  return { accountId, name, photoUrl: photo(file), profileType };
};

const TRAINERS = {
  nikolay: { id: 'trn-nikolay', name: 'Николай Стоянов', nickname: null },
  georgi: { id: 'trn-georgi', name: 'Георги Димитров', nickname: null },
};

// ---------------------------------------------------------------------------------------------
// Gyms, plans, subscriptions, attendance
// ---------------------------------------------------------------------------------------------

const WEST = { id: 'gym-west', name: 'West Gym' };
const CENTER = { id: 'gym-center', name: 'Център' };

const PLANS = [
  { id: 'plan-8', type: 'PUNCH', title: '8 тренировки', priceCents: 7000, credits: 8, durationDays: null, durationMonths: null, isActive: true },
  { id: 'plan-12', type: 'PUNCH', title: '12 тренировки', priceCents: 9500, credits: 12, durationDays: null, durationMonths: null, isActive: true },
  { id: 'plan-month', type: 'TIME', title: 'Месечна карта', priceCents: 11000, credits: null, durationDays: null, durationMonths: 1, isActive: true },
];

const SUBSCRIPTIONS = [
  { id: 'sub-3', traineeId: ME.traineeId, planId: 'plan-12', type: 'PUNCH', status: 'ACTIVE', paidCents: 9500, startsAt: iso('2027-01-04', '00:00'), endsAt: null, initialCredits: 12, remainingCredits: 5, createdAt: iso('2027-01-04', '18:10') },
  { id: 'sub-2', traineeId: ME.traineeId, planId: 'plan-month', type: 'TIME', status: 'EXPIRED', paidCents: 11000, startsAt: iso('2026-11-24', '00:00'), endsAt: iso('2026-12-24', '00:00'), initialCredits: null, remainingCredits: null, createdAt: iso('2026-11-24', '18:05') },
  { id: 'sub-1', traineeId: ME.traineeId, planId: 'plan-8', type: 'PUNCH', status: 'EXHAUSTED', paidCents: 7000, startsAt: iso('2026-10-06', '00:00'), endsAt: null, initialCredits: 8, remainingCredits: 0, createdAt: iso('2026-10-06', '18:00') },
];

/** Мария's trainings since October: 23, the last 8 weeks in a row (Unbroken, level 4); a few early ones at Център. */
const TRAINING_DAYS = [
  ['2026-10-06', '18:30', 'nikolay', 'sub-1'],
  ['2026-10-09', '18:30', 'georgi', 'sub-1'],
  ['2026-10-14', '07:00', 'georgi', 'sub-1'],
  ['2026-10-21', '18:30', 'nikolay', 'sub-1'],
  ['2026-10-23', '18:30', 'georgi', 'sub-1'],
  ['2026-11-03', '18:30', 'nikolay', 'sub-1'],
  ['2026-11-05', '18:30', 'nikolay', 'sub-1'],
  ['2026-11-11', '07:00', 'georgi', 'sub-1', 'center'],
  ['2026-11-24', '18:30', 'nikolay', 'sub-2'],
  ['2026-11-27', '18:30', 'georgi', 'sub-2'],
  ['2026-11-30', '18:30', 'nikolay', 'sub-2'],
  ['2026-12-03', '18:30', 'nikolay', 'sub-2'],
  ['2026-12-08', '07:00', 'georgi', 'sub-2', 'center'],
  ['2026-12-16', '18:30', 'nikolay', 'sub-2'],
  ['2026-12-17', '18:30', 'georgi', 'sub-2'],
  ['2026-12-22', '18:30', 'nikolay', 'sub-2'],
  ['2026-12-30', '18:30', 'georgi', 'sub-3'],
  ['2027-01-04', '18:30', 'nikolay', 'sub-3'],
  ['2027-01-05', '18:30', 'georgi', 'sub-3'],
  ['2027-01-07', '07:00', 'georgi', 'sub-3', 'center'],
  ['2027-01-09', '10:00', 'nikolay', 'sub-3'],
  ['2027-01-11', '18:30', 'nikolay', 'sub-3'],
  ['2027-01-14', '18:30', 'nikolay', 'sub-3'],
];

const gymOf = ([, , , , gym]) => (gym === 'center' ? CENTER : WEST);

const ATTENDANCE = TRAINING_DAYS.map((training, index) => {
  const [day, time, coach, subscriptionId] = training;
  const trainer = TRAINERS[coach];
  const gym = gymOf(training);
  const trainedAt = iso(day, time);
  return {
    id: `att-${index + 1}`,
    traineeId: ME.traineeId,
    trainerId: trainer.id,
    trainer,
    locationId: gym.id,
    location: gym,
    trainedAt,
    subscriptionId,
    gymSubscriptionId: null,
    paymentStatus: 'PAID',
    createdAt: trainedAt,
  };
}).reverse();

/** The Stats page (`GET /api/trainees/me/training-insights`), worked out from her trainings. */
function trainingInsights() {
  const count = (key) => {
    const counts = new Map();
    for (const day of TRAINING_DAYS) counts.set(key(day), (counts.get(key(day)) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  };
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weekdayOf = ([day]) => new Date(`${day}T12:00:00Z`).getUTCDay();
  const partner = (key, together) => {
    const [, name, file] = people[key];
    return { traineeId: `tr-${key}`, traineeName: name, trainingsTogether: together, photoUrl: photo(file) };
  };
  return {
    traineeId: ME.traineeId,
    totalAttendances: TRAINING_DAYS.length,
    topTrainingPartners: [partner('elena', 15), partner('kaloyan', 12), partner('viktoria', 9), partner('ivan', 6), partner('desislava', 4)],
    topTrainers: count(([, , coach]) => coach).map(([coach, n]) => ({ trainerId: TRAINERS[coach].id, trainerName: TRAINERS[coach].name, trainingsCount: n })),
    topGyms: count((training) => gymOf(training).id).map(([id, n]) => {
      const gym = id === CENTER.id ? CENTER : WEST;
      return { gymId: gym.id, gymName: gym.name, trainingsCount: n };
    }),
    topWeekdays: count(weekdayOf).map(([d, n]) => ({ weekday: DAY_NAMES[d], weekdayNumber: d === 0 ? 7 : d, trainingsCount: n })),
    topTimeSlots: count(([, time]) => time).map(([time, n]) => ({ timeSlot: time, trainingsCount: n })),
  };
}

// ---------------------------------------------------------------------------------------------
// The schedule: West Gym's week of 11–17 January (and Център's, for the gym switch)
// ---------------------------------------------------------------------------------------------

const WEEK_DAYS = ['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15', '2027-01-16'];
const WEEKDAY_TIMES = [
  ['07:00', '08:00', 'georgi'],
  ['12:30', '13:30', 'georgi'],
  ['17:30', '18:30', 'nikolay'],
  ['18:30', '19:30', 'nikolay'],
  ['19:30', '20:30', 'georgi'],
];
const SATURDAY_TIMES = [
  ['10:00', '11:00', 'nikolay'],
  ['11:00', '12:00', 'georgi'],
];

/** The day's workout, as trainees see its title once it is out (20:00 the day before). */
const WORKOUT_TITLES = {
  '2027-01-11': 'Monday Engine',
  '2027-01-12': 'Squat Day',
  '2027-01-13': 'Gymnastics EMOM',
  '2027-01-14': 'Thursday Burner',
  '2027-01-15': 'Friday Grind',
  '2027-01-16': 'Partner WOD',
};

const BOOKED_COUNTS = [4, 3, 9, 12, 8, 2, 5, 10, 14, 7, 5, 4, 8, 11, 6, 3, 2, 9, 13, 10, 6, 4, 7, 9, 8, 11, 9];

/** The training the video books: Friday 15 Jan, 18:30, West Gym, with Георги. */
export const FRIDAY_SLOT = 'slot-west-2027-01-15-1830';

function previousDay(day) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function makeSlots(gym) {
  const slots = [];
  let n = gym.id === WEST.id ? 0 : 5;
  WEEK_DAYS.forEach((day, index) => {
    const times = index === 5 ? SATURDAY_TIMES : WEEKDAY_TIMES;
    for (const [start, end, coach] of gym.id === WEST.id ? times : times.slice(0, 3)) {
      const startsAt = iso(day, start);
      const releasesAt = iso(previousDay(day), '20:00');
      const out = new Date(releasesAt) <= new Date(NOW);
      const id = `slot-${gym.id === WEST.id ? 'west' : 'center'}-${day}-${start.replace(':', '')}`;
      const start_ = new Date(startsAt).getTime();
      const now = new Date(NOW).getTime();
      slots.push({
        id,
        date: day,
        weekday: index + 1,
        trainingTime: { startTime: `${start}:00`, endTime: `${end}:00` },
        trainer: { name: TRAINERS[coach].name, nickname: null },
        workout: out ? { title: WORKOUT_TITLES[day] } : null,
        workoutReleasesAt: releasesAt,
        startsAt,
        bookedCount: BOOKED_COUNTS[n++ % BOOKED_COUNTS.length],
        bookedByMe: false,
        bookingClosesAt: new Date(start_ - 30 * 60_000).toISOString(),
        cancelUntil: new Date(start_ - 60 * 60_000).toISOString(),
        canBook: start_ - 30 * 60_000 > now,
        canCancel: false,
        gym,
        endsAt: iso(day, end),
      });
    }
  });
  return slots;
}

/** Friday's 18:30, as its page shows it: the whole workout with its exercises. */
const FRIDAY_WORKOUT = {
  title: 'Friday Grind',
  summary: [
    'Загрявка – 2 рунда:',
    '200 m Run',
    '10 Air Squats',
    '10 Ring Rows',
    '',
    'AMRAP 16 min:',
    '12 Kettlebell Swings (24/16 kg)',
    '9 Box Jumps (60/50 cm)',
    '6 Pull-ups',
    '',
    'Разпускане: 5 min разтягане',
  ].join('\n'),
  exercises: [
    { id: 'ex-run', name: 'Run', description: 'Спокойно темпо, само за загряване.', videoUrl: null },
    { id: 'ex-air-squat', name: 'Air Squat', description: 'Тежестта на петите, коленете навън, клякаш под паралела.', videoUrl: 'https://www.youtube.com/watch?v=rMvwVtlqjTE' },
    { id: 'ex-ring-row', name: 'Ring Row', description: 'Тялото стегнато като дъска, гърдите към халките.', videoUrl: 'https://www.youtube.com/watch?v=sEAOZc77wk8' },
    { id: 'ex-kb-swing', name: 'Kettlebell Swing', description: 'Силата идва от бедрата, не от ръцете. Пудовката до нивото на очите.', videoUrl: 'https://www.youtube.com/watch?v=mKDIuUbH94Q' },
    { id: 'ex-box-jump', name: 'Box Jump', description: 'Приземяваш се меко и се изправяш напълно горе.', videoUrl: 'https://www.youtube.com/watch?v=NBY9-kTuHEk' },
    { id: 'ex-pull-up', name: 'Pull-up', description: 'Брадичката над лоста. Можеш с ластик – питай треньора.', videoUrl: 'https://www.youtube.com/watch?v=lzRo-4pq_AY' },
  ],
};

// ---------------------------------------------------------------------------------------------
// Badges
// ---------------------------------------------------------------------------------------------

const art = (file) => `${MEDIA}/badges/${file}`;
const LAUNCHED = iso('2027-01-01', '00:10');

const level = (n, threshold, material, earnedByPercent, earned = null, imageUrl = null) => ({
  level: n,
  threshold,
  material,
  earned,
  earnedByPercent,
  imageUrl,
});
const claimed = (id, earnedAt = LAUNCHED) => ({ id, earnedAt, claimedAt: iso('2027-01-01', '09:12') });

/** The badge the video claims: Unbroken, level 4 (8 weeks in a row), earned with today's training. */
export const UNBROKEN_4 = 'tb-unbroken-4';
const UNBROKEN_4_EARNED = iso('2027-01-14', '18:30');

const JANUARY_ART = art('month-2027-01.webp');

function badgesOverview(state) {
  const unbroken4 = {
    id: UNBROKEN_4,
    earnedAt: UNBROKEN_4_EARNED,
    claimedAt: state.claimed.has(UNBROKEN_4) ? NOW : null,
  };
  const january = {
    badgeId: 'b-month-2027-01',
    year: 2027,
    month: 1,
    endsAt: '2027-01-31T22:00:00.000Z',
    goal: 'TRAININGS',
    target: 10,
    baseline: 8,
    count: 6,
    trainings: 6,
    kept: 5,
    share: null,
    percent: null,
    weeklyTrainings: null,
    weeks: null,
    earned: null,
    imageUrl: JANUARY_ART,
  };
  return {
    launchDay: '2027-01-01',
    launched: true,
    toClaim: state.claimed.has(UNBROKEN_4) ? 0 : 1,
    month: january,
    months: [january],
    achievements: [
      {
        badgeId: 'b-unbroken',
        name: 'Unbroken',
        measure: 'WEEK_STREAK',
        isActive: true,
        value: 8,
        current: 8,
        imageUrl: null,
        levels: [
          level(1, 2, 'CHALK', 81, claimed('tb-unbroken-1')),
          level(2, 3, 'ROPE', 69, claimed('tb-unbroken-2')),
          level(3, 4, 'RUBBER', 58, claimed('tb-unbroken-3')),
          level(4, 8, 'IRON', 27, unbroken4, art('unbroken-level-4.webp')),
          level(5, 13, 'BRONZE', 9),
          level(6, 26, 'SILVER', 2),
          level(7, 52, 'GOLD', 0),
          level(8, 104, 'DIAMOND', 0),
        ],
      },
      {
        badgeId: 'b-grind',
        name: 'The Grind',
        measure: 'TRAININGS',
        isActive: true,
        value: 23,
        current: null,
        imageUrl: null,
        levels: [
          level(1, 1, 'CHALK', 97, claimed('tb-grind-1')),
          level(2, 10, 'ROPE', 72, claimed('tb-grind-2'), art('the-grind-level-2.webp')),
          level(3, 25, 'RUBBER', 46),
          level(4, 50, 'IRON', 21),
          level(5, 100, 'BRONZE', 6),
          level(6, 250, 'SILVER', 1),
          level(7, 500, 'GOLD', 0),
          level(8, 1000, 'DIAMOND', 0),
        ],
      },
      {
        badgeId: 'b-promise',
        name: 'Promise Kept',
        measure: 'BOOKINGS_KEPT',
        isActive: true,
        value: 14,
        current: null,
        imageUrl: null,
        levels: [
          level(1, 1, 'CHALK', 84, claimed('tb-promise-1')),
          level(2, 5, 'ROPE', 63, claimed('tb-promise-2')),
          level(3, 15, 'RUBBER', 31),
          level(4, 30, 'IRON', 12),
          level(5, 60, 'BRONZE', 3),
          level(6, 100, 'SILVER', 0),
          level(7, 200, 'GOLD', 0),
          level(8, 500, 'DIAMOND', 0),
        ],
      },
      {
        badgeId: 'b-hunter',
        name: 'Month Hunter',
        measure: 'MONTHLY_WINS',
        isActive: true,
        value: 0,
        current: null,
        imageUrl: null,
        levels: [
          level(1, 1, 'CHALK', 0),
          level(2, 2, 'ROPE', 0),
          level(3, 3, 'RUBBER', 0),
          level(4, 4, 'IRON', 0),
          level(5, 6, 'BRONZE', 0),
          level(6, 9, 'SILVER', 0),
          level(7, 12, 'GOLD', 0),
          level(8, 24, 'DIAMOND', 0),
        ],
      },
    ],
    grandSlams: [
      {
        badgeId: 'b-grand-slam-2027',
        year: 2027,
        name: 'Grand Slam 2027',
        status: 'ON_TRACK',
        won: 0,
        total: 12,
        months: Array.from({ length: 12 }, (_, i) => ({
          month: i + 1,
          state: i === 0 ? 'CURRENT' : 'UPCOMING',
          imageUrl: i === 0 ? JANUARY_ART : null,
        })),
        earned: null,
        earnedByPercent: 0,
        imageUrl: null,
      },
    ],
    // Special badges stay a surprise: the video never shows one.
    special: [],
  };
}

/** Badge artwork the reveal's share picture asks for (`GET /api/badges/me/:id/image`). */
export const BADGE_ARTWORK = {
  [UNBROKEN_4]: 'badges/unbroken-level-4.webp',
  'tb-grind-2': 'badges/the-grind-level-2.webp',
};

// ---------------------------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------------------------

function notifications(state) {
  const read = (id, readAt) => (state.readAll || state.read.has(id) ? readAt ?? NOW : readAt);
  const rows = [
    { id: 'n-badge', type: 'BADGE_EARNED', subjectId: UNBROKEN_4, createdAt: iso('2027-01-14', '20:31'), readAt: null,
      params: { kind: 'ACHIEVEMENT', name: 'Unbroken', year: null, month: null, level: 4, material: 'IRON', threshold: 8, measure: 'WEEK_STREAK' } },
    { id: 'n-attendance', type: 'ATTENDANCE_REGISTERED', subjectId: 'att-23', createdAt: iso('2027-01-14', '20:30'), readAt: null,
      params: { trainedAt: iso('2027-01-14', '18:30'), gymName: 'West Gym', trainerName: 'Николай Стоянов', paymentStatus: 'PAID', level: 'OK', subscriptionType: 'PUNCH', planTitle: '12 тренировки', creditsLeft: 5, endsAt: null, daysLeft: null } },
    { id: 'n-reactions', type: 'FEED_REACTIONS', subjectId: 'post-maria-deadlift', createdAt: iso('2027-01-14', '19:52'), readAt: null,
      params: { postType: 'RECORD', benchmark: 'Deadlift', count: 7, latestName: 'Калоян Тодоров', latestType: 'FIRE' } },
    { id: 'n-comments', type: 'FEED_COMMENTS', subjectId: 'post-maria-deadlift', createdAt: iso('2027-01-14', '13:05'), readAt: iso('2027-01-14', '13:40'),
      params: { postType: 'RECORD', benchmark: 'Deadlift', relation: 'OWNER', count: 2, latestName: 'Елена Петкова', excerpt: 'Звяр! Следващата седмица заедно на 100 💪' } },
    { id: 'n-friend', type: 'FRIEND_ACCEPTED', subjectId: 'acc-viktoria', createdAt: iso('2027-01-13', '21:14'), readAt: iso('2027-01-13', '21:20'),
      params: { name: 'Виктория Николова' } },
    { id: 'n-challenge', type: 'MONTHLY_CHALLENGE_STARTED', subjectId: 'mt-2027-01', createdAt: iso('2027-01-01', '00:10'), readAt: iso('2027-01-01', '11:02'),
      params: { year: 2027, month: 1, target: 10, goal: 'TRAININGS', percent: null, weeklyTrainings: null } },
    { id: 'n-sold', type: 'SUBSCRIPTION_SOLD', subjectId: 'sub-3', createdAt: iso('2027-01-04', '18:10'), readAt: iso('2027-01-04', '19:30'),
      params: { planTitle: '12 тренировки', subscriptionType: 'PUNCH', startsAt: iso('2027-01-04', '00:00'), endsAt: null, credits: 12, creditsLeft: 11, paidTrainings: 1 } },
  ];
  return rows.map((row) => ({ ...row, readAt: read(row.id, row.readAt) }));
}

// ---------------------------------------------------------------------------------------------
// Feed
// ---------------------------------------------------------------------------------------------

const REACTION_KEYS = ['LIKE', 'LOVE', 'FIRE', 'STRONG', 'CLAP', 'HAHA', 'SAD'];

function reactions(counts, mine = null) {
  const full = Object.fromEntries(REACTION_KEYS.map((key) => [key, counts[key] ?? 0]));
  const total = Object.values(full).reduce((a, b) => a + b, 0);
  const top = REACTION_KEYS.filter((key) => full[key] > 0)
    .sort((a, b) => full[b] - full[a])
    .slice(0, 3);
  return { counts: full, total, top, mine };
}

const can = (over = {}) => ({ hide: false, show: false, remove: false, react: true, comment: true, report: true, ...over });

const FRAN = { id: 'bm-fran', kind: 'BENCHMARK', name: 'Fran', scoreType: 'TIME', timeCapSeconds: null };
const DEADLIFT = { id: 'bm-deadlift', kind: 'LIFT', name: 'Deadlift', scoreType: 'LOAD', timeCapSeconds: null };
const BACK_SQUAT = { id: 'bm-back-squat', kind: 'LIFT', name: 'Back Squat', scoreType: 'LOAD', timeCapSeconds: null };

const score = (over = {}) => ({ timeSeconds: null, capped: false, rounds: null, reps: null, loadKg: null, ...over });

const feedBadge = (traineeBadgeId, badgeId, name, measure, n, material, threshold, imageUrl) => ({
  traineeBadgeId, badgeId, kind: 'ACHIEVEMENT', name, description: null, year: null, month: null, goal: null,
  measure, level: n, material, threshold, imageUrl,
});

function feedPosts(state) {
  const withMine = (post) => {
    const mine = state.reactions[post.id];
    if (!mine) return post;
    const counts = { ...post.reactions.counts };
    counts[mine] = (counts[mine] ?? 0) + 1;
    return { ...post, reactions: reactions(counts, mine) };
  };
  const posts = [
    {
      id: 'post-class-thu', type: 'TRAINING', postedAt: iso('2027-01-14', '19:30'), actor: null,
      training: {
        gym: WEST, startsAt: iso('2027-01-14', '18:30'), endsAt: iso('2027-01-14', '19:30'), workoutTitle: 'Thursday Burner',
        coach: member('nikolay'),
        participants: [member('maria'), member('elena'), member('kaloyan'), member('viktoria')],
        othersCount: 8, includesMe: true,
      },
      reactions: reactions({ FIRE: 6, STRONG: 4, LOVE: 2 }),
      commentCount: 3,
      latestComment: { id: 'c-1', author: member('nikolay'), body: 'Браво на всички! Утре продължаваме 💪', createdAt: iso('2027-01-14', '19:48') },
      can: can({ hide: true, report: false }),
    },
    {
      id: 'post-kaloyan-badges', type: 'BADGES', postedAt: iso('2027-01-14', '19:12'), actor: member('kaloyan'),
      badges: [
        feedBadge('tb-k-unbroken-4', 'b-unbroken', 'Unbroken', 'WEEK_STREAK', 4, 'IRON', 8, art('unbroken-level-4.webp')),
        feedBadge('tb-k-grind-2', 'b-grind', 'The Grind', 'TRAININGS', 2, 'ROPE', 10, art('the-grind-level-2.webp')),
      ],
      reactions: reactions({ STRONG: 5, CLAP: 3, FIRE: 2 }),
      commentCount: 1,
      latestComment: { id: 'c-2', author: member('ivan'), body: 'Машина! 🔥', createdAt: iso('2027-01-14', '19:40') },
      can: can(),
    },
    {
      id: 'post-viktoria-squat', type: 'RECORD', postedAt: iso('2027-01-14', '17:20'), actor: member('viktoria'),
      record: { resultId: 'res-v-squat', benchmark: BACK_SQUAT, performedOn: '2027-01-14', scaled: false, score: score({ loadKg: 85 }), note: 'Най-накрая! Следващата цел – 90 кг.', personalBest: true, previousBest: score({ loadKg: 80 }) },
      reactions: reactions({ FIRE: 7, LOVE: 3, STRONG: 2 }),
      commentCount: 2,
      latestComment: { id: 'c-3', author: member('elena'), body: 'Браво, Вики! 👏', createdAt: iso('2027-01-14', '17:41') },
      can: can(),
    },
    {
      id: 'post-ivan-fran', type: 'RECORD', postedAt: iso('2027-01-13', '19:40'), actor: member('ivan'),
      record: { resultId: 'res-i-fran', benchmark: FRAN, performedOn: '2027-01-13', scaled: false, score: score({ timeSeconds: 245 }), note: 'Thrusters unbroken до края.', personalBest: true, previousBest: score({ timeSeconds: 269 }) },
      reactions: reactions({ FIRE: 9, STRONG: 3 }),
      commentCount: 0, latestComment: null,
      can: can(),
    },
    {
      id: 'post-desislava-joined', type: 'JOINED', postedAt: iso('2027-01-13', '10:15'), actor: member('desislava'),
      reactions: reactions({ LOVE: 8, CLAP: 5 }),
      commentCount: 1,
      latestComment: { id: 'c-5', author: member('georgi'), body: 'Добре дошла! Ще се видим в залата 🙂', createdAt: iso('2027-01-13', '10:40') },
      can: can(),
    },
    {
      id: 'post-maria-deadlift', type: 'RECORD', postedAt: iso('2027-01-11', '20:05'), actor: member('maria'),
      record: { resultId: 'res-m-deadlift', benchmark: DEADLIFT, performedOn: '2027-01-11', scaled: false, score: score({ loadKg: 95 }), note: null, personalBest: true, previousBest: score({ loadKg: 87.5 }) },
      reactions: reactions({ FIRE: 4, STRONG: 2, CLAP: 1 }),
      commentCount: 2,
      latestComment: { id: 'c-4', author: member('elena'), body: 'Звяр! Следващата седмица заедно на 100 💪', createdAt: iso('2027-01-12', '13:05') },
      can: can({ hide: true, report: false }),
    },
  ];
  return posts.map((post, i) => withMine({
    cursor: `cursor-${i}`,
    hidden: false,
    training: null,
    badges: null,
    record: null,
    reportCount: null,
    ...post,
  }));
}

const comment = (id, key, body, createdAt, replies = []) => ({
  id, parentId: null, author: member(key), body, createdAt, editedAt: null, deleted: false, removed: false, unavailable: false,
  reportCount: null, can: { edit: key === 'maria', delete: key === 'maria', remove: false, report: key !== 'maria' },
  replies: replies.map((reply) => ({ ...reply, parentId: id })),
});

/** The comments under the posts the video opens. */
const COMMENTS = {
  'post-maria-deadlift': [
    comment('c-m-1', 'nikolay', 'Чиста техника, гърбът стоеше перфектно. Следващата цел – 100 кг!', iso('2027-01-11', '20:31'), [
      comment('c-m-2', 'maria', 'Благодаря! 💪', iso('2027-01-11', '20:44')),
    ]),
    comment('c-4', 'elena', 'Звяр! Следващата седмица заедно на 100 💪', iso('2027-01-12', '13:05')),
  ],
};

// ---------------------------------------------------------------------------------------------
// Records: benchmarks, leaderboards and Мария's results
// ---------------------------------------------------------------------------------------------

/** When the leaderboards' results were logged: spread over the last weeks. */
const RESULT_DAYS = ['2026-11-19', '2026-12-03', '2026-12-11', '2026-12-17', '2027-01-06', '2027-01-08', '2027-01-12', '2026-11-26', '2026-12-29'];

const entry = (rank, key, over) => {
  const [, name, file, personType] = people[key];
  return {
    rank,
    resultId: `res-${key}-${rank}`,
    name,
    photoUrl: photo(file),
    personType,
    isMe: key === 'maria',
    performedOn: RESULT_DAYS[(key.length * 7 + rank * 3) % RESULT_DAYS.length],
    note: null,
    ...score(over),
  };
};

/** Fran Rx before and after Мария logs 6:20 (her best was 7:15). */
function franRx(state) {
  const rows = [
    ['nikolay', { timeSeconds: 192 }],
    ['ivan', { timeSeconds: 245 }],
    ['kaloyan', { timeSeconds: 271 }],
    ['viktoria', { timeSeconds: 348 }],
    ['petar', { timeSeconds: 362 }],
    ['elena', { timeSeconds: 398 }],
    ['stefan', { timeSeconds: 452 }],
  ];
  rows.push(['maria', { timeSeconds: state.franLogged ? 380 : 435 }]);
  rows.sort((a, b) => a[1].timeSeconds - b[1].timeSeconds);
  return rows.map(([key, over], i) => {
    const row = entry(i + 1, key, over);
    if (key === 'maria' && state.franLogged) {
      return { ...row, resultId: 'res-maria-new', performedOn: '2027-01-14', note: state.franNote };
    }
    return row;
  });
}

function franScaled() {
  return [
    { ...entry(1, 'desislava', { timeSeconds: 401 }), performedOn: '2027-01-11' },
    entry(2, 'ani', { timeSeconds: 466 }),
  ];
}

const BENCHMARK_LIST = [
  { id: 'bm-fran', name: 'Fran', scoreType: 'TIME', timeCapSeconds: null, exercises: [{ id: 'ex-thruster', name: 'Thruster' }, { id: 'ex-pull-up', name: 'Pull-up' }] },
  { id: 'bm-cindy', name: 'Cindy', scoreType: 'ROUNDS_REPS', timeCapSeconds: 1200, exercises: [{ id: 'ex-pull-up', name: 'Pull-up' }, { id: 'ex-push-up', name: 'Push-up' }, { id: 'ex-air-squat', name: 'Air Squat' }] },
  { id: 'bm-grace', name: 'Grace', scoreType: 'TIME', timeCapSeconds: null, exercises: [{ id: 'ex-cj', name: 'Clean and Jerk' }] },
  { id: 'bm-helen', name: 'Helen', scoreType: 'TIME', timeCapSeconds: null, exercises: [{ id: 'ex-run', name: 'Run' }, { id: 'ex-kb-swing', name: 'Kettlebell Swing' }, { id: 'ex-pull-up', name: 'Pull-up' }] },
];

function overview(kind, state) {
  if (kind === 'LIFT') {
    const lift = (id, name, rows, mine) => ({
      id, kind: 'LIFT', name, scoreType: 'LOAD', timeCapSeconds: null, exercises: [{ id: `ex-${id}`, name }],
      rx: rows.slice(0, 5), rxCount: rows.length + 4, scaled: [], scaledCount: 0, myRx: mine, myScaled: null,
    });
    const deadlift = [
      entry(1, 'nikolay', { loadKg: 210 }), entry(2, 'ivan', { loadKg: 185 }), entry(3, 'kaloyan', { loadKg: 170 }),
      entry(4, 'georgi', { loadKg: 165 }), entry(5, 'stefan', { loadKg: 150 }),
    ];
    const squat = [
      entry(1, 'georgi', { loadKg: 180 }), entry(2, 'ivan', { loadKg: 160 }), entry(3, 'kaloyan', { loadKg: 145 }),
      entry(4, 'petar', { loadKg: 120 }), entry(5, 'viktoria', { loadKg: 85 }),
    ];
    return [
      lift('bm-back-squat', 'Back Squat', squat, { ...entry(9, 'maria', { loadKg: 70 }) }),
      lift('bm-deadlift', 'Deadlift', deadlift, { ...entry(11, 'maria', { loadKg: 95 }), performedOn: '2027-01-11' }),
    ];
  }
  const fran = franRx(state);
  const myFran = fran.find((row) => row.isMe);
  const cindy = [
    entry(1, 'kaloyan', { rounds: 24, reps: 5 }), entry(2, 'nikolay', { rounds: 23, reps: 12 }), entry(3, 'ivan', { rounds: 21, reps: 0 }),
    entry(4, 'viktoria', { rounds: 18, reps: 9 }), entry(5, 'elena', { rounds: 17, reps: 3 }),
  ];
  const grace = [
    entry(1, 'nikolay', { timeSeconds: 141 }), entry(2, 'georgi', { timeSeconds: 168 }), entry(3, 'ivan', { timeSeconds: 203 }),
  ];
  const helen = [
    entry(1, 'kaloyan', { timeSeconds: 571 }), entry(2, 'viktoria', { timeSeconds: 642 }), entry(3, 'elena', { timeSeconds: 688 }),
    entry(4, 'petar', { timeSeconds: 702 }),
  ];
  const row = (bm, rx, extra) => ({ ...bm, kind: 'BENCHMARK', rx: rx.slice(0, 5), rxCount: rx.length, scaled: [], scaledCount: 0, myRx: null, myScaled: null, ...extra });
  return [
    row(BENCHMARK_LIST[1], cindy, { rxCount: 11, myRx: entry(8, 'maria', { rounds: 15, reps: 8 }) }),
    row(BENCHMARK_LIST[0], fran, { scaled: franScaled(), scaledCount: 2, myRx: myFran }),
    row(BENCHMARK_LIST[2], grace, { rxCount: 6 }),
    row(BENCHMARK_LIST[3], helen, { rxCount: 7 }),
  ];
}

const FRAN_DETAILS = {
  ...FRAN,
  description: '21-15-9 повторения за време:\nThrusters (43/29 kg)\nPull-ups\n\nЕдин от най-известните бенчмаркове в CrossFit – кратък, но изгарящ.',
  exercises: [
    { id: 'ex-thruster', name: 'Thruster', description: 'Предна клечка и избутване над главата в едно движение.', videoUrl: 'https://www.youtube.com/watch?v=L219ltL15zk', isActive: true },
    { id: 'ex-pull-up', name: 'Pull-up', description: 'Брадичката над лоста. Можеш с ластик – питай треньора.', videoUrl: 'https://www.youtube.com/watch?v=lzRo-4pq_AY', isActive: true },
  ],
  isActive: true,
  resultCount: 23,
};

function myResults(state, benchmarkId) {
  const result = (id, performedOn, timeSeconds, personalBest, note = null, createdAt = iso(performedOn, '20:00')) => ({
    id, benchmark: { ...FRAN, isActive: true }, performedOn, scaled: false, note, personalBest, createdAt, updatedAt: createdAt,
    ...score({ timeSeconds }),
  });
  const rows = [
    result('res-maria-fran-2', '2026-12-10', 435, !state.franLogged),
    result('res-maria-fran-1', '2026-11-05', 512, false, 'Първи Fran с Rx тежест.'),
  ];
  if (state.franLogged) rows.unshift(result('res-maria-new', '2027-01-14', 380, true, state.franNote, NOW));
  return benchmarkId && benchmarkId !== 'bm-fran' ? [] : rows;
}

// ---------------------------------------------------------------------------------------------
// The API
// ---------------------------------------------------------------------------------------------

/** Every /api request the trainee's pages make, answered from the data above. */
export function createApi() {
  const state = {
    // Her Saturday 10:00 is booked already; the video shows how to cancel it.
    booked: new Set(['slot-west-2027-01-16-1000']),
    claimed: new Set(),
    read: new Set(),
    readAll: false,
    reactions: {},
    franLogged: false,
    franNote: null,
  };
  const westSlots = makeSlots(WEST);
  const centerSlots = makeSlots(CENTER);
  const allSlots = [...westSlots, ...centerSlots];

  const bookable = (slot) => {
    const { gym, endsAt, ...rest } = slot;
    const booked = state.booked.has(slot.id);
    const startsAt = new Date(slot.startsAt).getTime();
    return {
      ...rest,
      bookedCount: slot.bookedCount + (booked ? 1 : 0),
      bookedByMe: booked,
      canBook: !booked && slot.canBook,
      canCancel: booked && startsAt - 60 * 60_000 > new Date(NOW).getTime(),
    };
  };
  const details = (slot) => ({
    ...bookable(slot),
    endsAt: slot.endsAt,
    calendarToken: state.booked.has(slot.id) ? 'promo-calendar-token' : null,
    gym: { ...slot.gym, address: null },
    workout: slot.id === FRIDAY_SLOT
      ? FRIDAY_WORKOUT
      : bookable(slot).workout ? { title: bookable(slot).workout.title, summary: 'For time:\n50 Wall Balls\n40 Box Jumps\n30 Pull-ups', exercises: [] } : null,
  });

  const unread = () => notifications(state).filter((n) => !n.readAt).length;

  const routes = [
    ['GET', '/api/health', () => ({ status: 'ok' })],
    ['GET', '/api/auth/me', () => ({ sub: ME.accountId, email: ME.email, role: 'TRAINEE', traineeProfileId: ME.traineeId })],
    ['GET', '/api/my-profile', () => ({
      profileType: 'trainee', email: ME.email, name: ME.name, phone: '0888 412 337', gymSubscriptionId: null, homeGymId: WEST.id,
      instagram: '@maria.lifts', facebook: null, tiktok: null, consentAt: iso('2026-10-05', '19:20'),
      photo: { url: photo(ME.photo), thumbnailUrl: photo(ME.photo), crop: { x: 0, y: 0, width: 1, height: 1, rotation: 0 }, updatedAt: iso('2026-10-05', '19:25') },
    })],
    ['GET', '/api/auth/google/config', () => ({ clientId: null })],
    ['GET', '/api/notifications/unread-count', () => ({ unread: unread() })],
    ['GET', '/api/notifications', (q) => {
      const rows = notifications(state);
      const offset = Number(q.offset ?? 0);
      const limit = Number(q.limit ?? 20);
      return { total: rows.length, unread: unread(), limit, offset, rows: rows.slice(offset, offset + limit) };
    }],
    ['POST', /^\/api\/notifications\/([^/]+)\/read$/, (q, m) => {
      state.read.add(m[1]);
      return notifications(state).find((n) => n.id === m[1]);
    }],
    ['POST', '/api/notifications/read-all', () => {
      const updated = unread();
      state.readAll = true;
      return { updated };
    }],
    ['GET', '/api/friends/requests/count', () => ({ incoming: 0 })],
    ['GET', '/api/feed/settings', () => ({
      member: true, applicable: ['trainings', 'badges', 'records', 'joined'],
      trainings: 'EVERYONE', badges: 'EVERYONE', records: 'EVERYONE', joined: 'EVERYONE', decidedAt: iso('2026-12-02', '20:00'),
    })],
    ['GET', '/api/feed/new-count', () => ({ count: 0 })],
    ['GET', '/api/feed', (q) => (q.before ? { posts: [], nextCursor: null } : { posts: feedPosts(state), nextCursor: null })],
    ['GET', /^\/api\/feed\/posts\/([^/]+)$/, (q, m) => feedPosts(state).find((p) => p.id === m[1])],
    ['GET', /^\/api\/feed\/posts\/([^/]+)\/comments$/, (q, m) => COMMENTS[m[1]] ?? []],
    ['PUT', /^\/api\/feed\/posts\/([^/]+)\/reaction$/, (q, m, body) => {
      state.reactions[m[1]] = body.type;
      return feedPosts(state).find((p) => p.id === m[1]).reactions;
    }],
    ['DELETE', /^\/api\/feed\/posts\/([^/]+)\/reaction$/, (q, m) => {
      delete state.reactions[m[1]];
      return feedPosts(state).find((p) => p.id === m[1]).reactions;
    }],

    // Home
    ['GET', `/api/attendance/trainees/${ME.traineeId}`, () => ATTENDANCE],
    ['GET', `/api/trainees/${ME.traineeId}/subscriptions`, () => SUBSCRIPTIONS],
    ['GET', '/api/plans', () => PLANS],
    ['GET', '/api/trainees/me/training-insights', () => trainingInsights()],
    ['GET', '/api/trainees/me/year-in-review', (q) => ({ year: Number(q.year), trainings: 0, firstTrainingOn: null, favouriteTime: null, longestStreakWeeks: 0, topTrainer: null, busiestMonth: null })],

    // Schedule and bookings
    ['GET', '/api/bookings/gyms', () => [{ ...WEST, preferred: true }, { ...CENTER, preferred: false }]],
    ['GET', '/api/bookings/schedule', (q) => {
      const gym = q.gymId === CENTER.id ? CENTER : WEST;
      const inWeek = q.week >= '2027-01-11' && q.week <= '2027-01-17';
      const slots = (gym === WEST ? westSlots : centerSlots).map(bookable);
      return { gym: { ...gym, preferred: gym === WEST }, weekStart: '2027-01-11', weekEnd: '2027-01-17', week: inWeek ? { id: `week-${gym.id}` } : null, slots: inWeek ? slots : [] };
    }],
    ['GET', '/api/bookings/trainings', (q) => ({
      from: q.from, to: q.to,
      slots: allSlots.filter((s) => s.date >= q.from && s.date <= q.to).map((s) => ({ ...bookable(s), gym: s.gym })),
    })],
    ['GET', /^\/api\/bookings\/trainings\/([^/]+)$/, (q, m) => details(allSlots.find((s) => s.id === m[1]))],
    ['POST', '/api/bookings', (q, m, body) => {
      state.booked.add(body.slotId);
      return bookable(allSlots.find((s) => s.id === body.slotId));
    }],
    ['DELETE', /^\/api\/bookings\/([^/]+)$/, (q, m) => {
      state.booked.delete(m[1]);
      return bookable(allSlots.find((s) => s.id === m[1]));
    }],

    // Badges
    ['GET', '/api/badges/me', () => badgesOverview(state)],
    ['POST', /^\/api\/badges\/me\/([^/]+)\/claim$/, (q, m) => {
      state.claimed.add(m[1]);
      return { id: m[1], earnedAt: UNBROKEN_4_EARNED, claimedAt: NOW, badgeId: 'b-unbroken', level: 4 };
    }],
    ['POST', '/api/badges/me/claim-all', () => {
      state.claimed.add(UNBROKEN_4);
      return { claimed: [{ id: UNBROKEN_4, earnedAt: UNBROKEN_4_EARNED, claimedAt: NOW, badgeId: 'b-unbroken', level: 4 }] };
    }],

    // Records
    ['GET', '/api/leaderboards', (q) => overview(q.kind, state)],
    ['GET', '/api/benchmarks/bm-fran', () => FRAN_DETAILS],
    ['GET', '/api/benchmarks/bm-fran/leaderboard', () => ({ rx: franRx(state), scaled: franScaled() })],
    ['GET', '/api/benchmark-results/mine', (q) => myResults(state, q.benchmarkId)],
    ['POST', '/api/benchmark-results', (q, m, body) => {
      state.franLogged = true;
      state.franNote = body.note ?? null;
      return myResults(state, 'bm-fran')[0];
    }],
  ];

  return {
    state,
    /** The answer to a request, or undefined when no route knows it. */
    answer(method, path, query, body) {
      for (const [m, pattern, handler] of routes) {
        if (m !== method) continue;
        const match = typeof pattern === 'string' ? (pattern === path ? [path] : null) : path.match(pattern);
        if (match) return { status: method === 'POST' && path === '/api/bookings' ? 201 : 200, body: handler(query, match, body) };
      }
      return undefined;
    },
  };
}

/** The token the app holds: Мария, a trainee (the app never checks the signature). */
export function token() {
  const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({
    sub: ME.accountId,
    email: ME.email,
    role: 'TRAINEE',
    traineeProfileId: ME.traineeId,
    trainerProfileId: null,
    setupRequired: false,
    iat: Math.floor(new Date(NOW).getTime() / 1000) - 3600,
    exp: Math.floor(new Date(NOW).getTime() / 1000) + 30 * 86400,
  })}.promo`;
}
