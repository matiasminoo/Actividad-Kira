// ---------- ADAPTADOR DE ALMACENAMIENTO ----------
const LocalStorageAdapter = {
  _deserialize(value) {
    if (value === null || value === undefined) return null;
    try {
      return JSON.parse(value);
    } catch (err) {
      console.warn("LocalStorageAdapter._deserialize error", err);
      return null;
    }
  },

  getItem(key) {
    const raw = localStorage.getItem(key);
    return this._deserialize(raw);
  },

  setItem(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  removeItem(key) {
    localStorage.removeItem(key);
  },

  clear() {
    localStorage.clear();
  }
};

// ---------- ADAPTADOR SQL (ESQUEMA) ----------
// Reemplazá por un driver real (IndexedDB, WebSQL o backend via fetch)
const SqlAdapter = {
  getItem(key) {
    throw new Error("SqlAdapter no implementado: async DB necesario");
  },

  setItem(key, value) {
    throw new Error("SqlAdapter no implementado: async DB necesario");
  },

  removeItem(key) {
    throw new Error("SqlAdapter no implementado: async DB necesario");
  },

  clear() {
    throw new Error("SqlAdapter no implementado: async DB necesario");
  }
};

// Cambiá aquí para usar otro adaptador:
const DB = LocalStorageAdapter;

// ---------- STORAGE API GENERAL ----------
const Storage = {
  getItem(key) {
    return DB.getItem(key);
  },

  setItem(key, value) {
    DB.setItem(key, value);
  },

  removeItem(key) {
    DB.removeItem(key);
  },

  clear() {
    DB.clear();
  },

  getUsuarios() {
    return this.getItem("usuarios") || [];
  },

  setUsuarios(usuarios) {
    this.setItem("usuarios", usuarios);
  }
};

