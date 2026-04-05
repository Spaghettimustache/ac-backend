const http = require("http");

// All item IDs extracted from XD mod
const ITEMS = [
  "item_ac_cola", "item_alphablade", "item_anti_gravity_grenade", "item_apple",
  "item_arena_pistol", "item_arena_shotgun", "item_arrow", "item_arrow_bomb",
  "item_arrow_heart", "item_arrow_lightbulb", "item_arrow_teleport", "item_axe",
  "item_backpack", "item_backpack_black", "item_backpack_green", "item_backpack_large_base",
  "item_backpack_large_basketball", "item_backpack_large_clover", "item_backpack_pink",
  "item_backpack_realistic", "item_backpack_small_base", "item_backpack_white",
  "item_backpack_with_flashlight", "item_balloon", "item_balloon_heart", "item_banana",
  "item_banana_chips", "item_baseball_bat", "item_basic_fishing_rod", "item_beans",
  "item_big_cup", "item_bighead_larva", "item_bloodlust_vial", "item_boombox",
  "item_boombox_neon", "item_boomerang", "item_box_fan", "item_brain_chunk",
  "item_brick", "item_broccoli_grenade", "item_broccoli_shrink_grenade", "item_broom",
  "item_broom_halloween", "item_burrito", "item_calculator", "item_cardboard_box",
  "item_ceo_plaque", "item_clapper", "item_cluster_grenade", "item_coconut_shell",
  "item_cola", "item_cola_large", "item_company_ration", "item_company_ration_heal",
  "item_cracker", "item_crate", "item_crossbow", "item_crossbow_heart", "item_crowbar",
  "item_cutie_dead", "item_d20", "item_demon_sword", "item_disc", "item_disposable_camera",
  "item_drill", "item_drill_neon", "item_dynamite", "item_dynamite_cube", "item_egg",
  "item_electrical_tape", "item_eraser", "item_film_reel", "item_finger_board",
  "item_fish_dumb_fish", "item_flamethrower", "item_flamethrower_skull",
  "item_flamethrower_skull_ruby", "item_flaregun", "item_flashbang", "item_flashlight",
  "item_flashlight_mega", "item_flashlight_red", "item_flipflop_realistic", "item_floppy3",
  "item_floppy5", "item_football", "item_friend_launcher", "item_frying_pan",
  "item_gameboy", "item_glowstick", "item_goldbar", "item_goldcoin", "item_goop",
  "item_goopfish", "item_great_sword", "item_grenade", "item_grenade_gold",
  "item_grenade_launcher", "item_guided_boomerang", "item_harddrive", "item_hatchet",
  "item_hawaiian_drum", "item_heart_chunk", "item_heart_gun", "item_heartchocolatebox",
  "item_hh_key", "item_hookshot", "item_hookshot_sword", "item_hot_cocoa", "item_hoverpad",
  "item_impulse_grenade", "item_jetpack", "item_joystick", "item_joystick_inv_y",
  "item_keycard", "item_lance", "item_landmine", "item_large_banana", "item_megaphone",
  "item_metal_ball", "item_metal_ball_xmas", "item_metal_plate", "item_metal_plate_xmas",
  "item_metal_rod", "item_metal_rod_xmas", "item_metal_triangle", "item_momboss_box",
  "item_moneygun", "item_motor", "item_mountain_key", "item_mug", "item_needle",
  "item_nut", "item_nut_drop", "item_ogre_hands", "item_ore_copper_l", "item_ore_copper_m",
  "item_ore_copper_s", "item_ore_gold_l", "item_ore_gold_m", "item_ore_gold_s",
  "item_ore_hell", "item_ore_silver_l", "item_ore_silver_m", "item_ore_silver_s",
  "item_painting_canvas", "item_paperpack", "item_pelican_case", "item_pickaxe",
  "item_pickaxe_cny", "item_pickaxe_cube", "item_revolver_ammo", "item_rpg_ammo",
  "item_rpg_ammo_egg", "item_rpg_ammo_spear", "item_shotgun_ammo"
];

// Pending spawn queue — game-side mod polls this
const spawnQueue = [];

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

function json(res, status, data) {
  cors(res);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try { resolve(JSON.parse(body)); }
      catch { resolve({}); }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    cors(res); res.writeHead(204); res.end(); return;
  }

  // GET /items — returns full item list
  if (req.method === "GET" && url.pathname === "/items") {
    return json(res, 200, { items: ITEMS, count: ITEMS.length });
  }

  // POST /spawn — website calls this to queue a spawn
  if (req.method === "POST" && url.pathname === "/spawn") {
    const body = await readBody(req);
    const { item_id, player_id, quantity = 1, x, y, z } = body;

    if (!item_id) return json(res, 400, { error: "item_id is required" });
    if (!ITEMS.includes(item_id)) return json(res, 400, { error: "unknown item_id" });

    const entry = {
      id: Date.now() + Math.random().toString(36).slice(2),
      item_id,
      player_id: player_id || null,
      quantity: Math.min(Math.max(1, parseInt(quantity) || 1), 10),
      x: x || null, y: y || null, z: z || null,
      queued_at: new Date().toISOString(),
    };

    spawnQueue.push(entry);
    console.log(`[SPAWN QUEUED] ${item_id} x${entry.quantity} for ${player_id || "any"}`);
    return json(res, 200, { ok: true, queued: entry });
  }

  // POST /money — queue a give-money action
  if (req.method === "POST" && url.pathname === "/money") {
    const entry = {
      id: Date.now() + Math.random().toString(36).slice(2),
      action: "give_money",
      queued_at: new Date().toISOString(),
    };
    spawnQueue.push(entry);
    console.log("[MONEY QUEUED]");
    return json(res, 200, { ok: true, queued: entry });
  }

  // GET /poll — game-side mod calls this to check for pending actions
  if (req.method === "GET" && url.pathname === "/poll") {
    const pending = spawnQueue.splice(0); // drain the queue
    return json(res, 200, { actions: pending });
  }

  // GET /health
  if (req.method === "GET" && url.pathname === "/health") {
    return json(res, 200, { ok: true, queued: spawnQueue.length, items: ITEMS.length });
  }

  return json(res, 404, { error: "not found" });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`AC backend running on port ${PORT}`));
