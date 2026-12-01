
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "database.json");

let database = {
  users: {},
  groups: {}
};

let initialized = false;
let saveQueue = Promise.resolve();

async function initDatabase() {
  if (initialized) return;

  await fs.promises.mkdir(DATA_DIR, { recursive: true });

  try {
    const content = await fs.promises.readFile(DATA_FILE, "utf8");
    const savedData = JSON.parse(content);

    database = {
      users: savedData.users || {},
      groups: savedData.groups || {}
    };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await saveDatabase();
  }

  initialized = true;
}

function saveDatabase() {
  const snapshot = JSON.stringify(database, null, 2);

  saveQueue = saveQueue.then(async () => {
    const tempFile = DATA_FILE + ".tmp";

    await fs.promises.writeFile(tempFile, snapshot, "utf8");
    await fs.promises.rename(tempFile, DATA_FILE);
  });

  return saveQueue;
}

async function getUser(userId) {
  await initDatabase();
  return database.users[String(userId)] || null;
}

async function updateUser(userId, information = {}) {
  await initDatabase();

  const id = String(userId);

  database.users[id] = {
    ...database.users[id],
    ...information
  };

  await saveDatabase();
  return database.users[id];
}

async function isAntiLinkEnabled(groupId) {
  await initDatabase();
  return database.groups[String(groupId)]?.antiLink === true;
}

async function setAntiLink(groupId, enabled) {
  await initDatabase();

  const id = String(groupId);

  database.groups[id] = {
    ...database.groups[id],
    antiLink: Boolean(enabled)
  };

  await saveDatabase();
  return database.groups[id];
}

module.exports = {
  initDatabase,
  getUser,
  updateUser,
  isAntiLinkEnabled,
  setAntiLink
};
