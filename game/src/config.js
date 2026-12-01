// Frostbite Ridge — configuration and shared constants.
// One clear job: every tunable number for the game lives here.

const WORLD_W = 2600;
const WORLD_H = 1800;
const SPAWN_X = 1300;
const SPAWN_Y = 900;

const TIME_RATE = 14.4;      // game minutes per real second (a full day ~ 100 s)
const DAY_START_MIN = 480;   // 08:00 on day 1
const DUSK_MIN = 1080;       // 18:00 — wolves start stalking
const NIGHT_MIN = 1200;      // 20:00
const DAWN_MIN = 360;        // 06:00
const WIN_DAY = 4;           // rescue at dawn on day 4

const PLAYER_SPEED = 185;    // px per second
const PLAYER_RADIUS = 16;

const COST_FIRE = { wood: 5 };
const COST_IGLOO = { wood: 8, branches: 4 };
const COST_SIGNAL = { wood: 10, branches: 5 };

const FIRE_RADIUS = 170;     // warmth radius of a lit campfire
const IGLOO_RADIUS = 95;     // shelter radius
const WOLF_FEAR_RADIUS = 150;// wolves will not close on a lit fire

const DRAIN_HUNGER = 0.34;   // per second
const DRAIN_WARM_DAY = 0.12;
const DRAIN_WARM_NIGHT = 0.65;
const DRAIN_WARM_BLIZZARD = 1.6;
const REGEN_WARM_FIRE = 7.0;
const REGEN_WARM_IGLOO = 4.5;
const DRAIN_HEALTH_LOW = 3.0;// per second while warmth or hunger is critical
const LOW_METER = 15;        // below this, health starts draining

const BERRY_FOOD = 22;       // hunger restored per berry eaten
const WOLF_BITE = 12;        // health lost per wolf bite
const AXE_RANGE = 78;
const AXE_DAMAGE = 1;
const WOLF_HP = 3;
