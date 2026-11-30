const storage = new Map();

const AsyncStorage = {
  getItem: jest.fn(async (key) => {
    return storage.has(key) ? storage.get(key) : null;
  }),
  setItem: jest.fn(async (key, value) => {
    storage.set(key, String(value));
  }),
  removeItem: jest.fn(async (key) => {
    storage.delete(key);
  }),
  clear: jest.fn(async () => {
    storage.clear();
  }),
  getAllKeys: jest.fn(async () => {
    return Array.from(storage.keys());
  }),
  multiGet: jest.fn(async (keys) => {
    return keys.map((key) => [key, storage.has(key) ? storage.get(key) : null]);
  }),
  multiSet: jest.fn(async (keyValuePairs) => {
    for (const [key, value] of keyValuePairs) {
      storage.set(key, String(value));
    }
  }),
  multiRemove: jest.fn(async (keys) => {
    for (const key of keys) {
      storage.delete(key);
    }
  }),
};

module.exports = AsyncStorage;
module.exports.default = AsyncStorage;
