const DATABASE_NAME = "garageBook";
const DATABASE_VERSION = 1;
const STORE_NAME = "entries";
const ENTRY_TYPES = new Set(["service", "sale", "purchase"]);
const PAYMENT_MODES = new Set(["cash", "upi", "card"]);

let databasePromise;

function storageError(action, error) {
  const detail = error?.message || "Unknown IndexedDB error.";
  return new Error(`Could not ${action}. Check that this browser allows local storage. ${detail}`);
}

function openDatabase() {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in globalThis)) {
      reject(storageError("open Garage Book storage", new Error("IndexedDB is unavailable.")));
      return;
    }

    let request;
    let settled = false;
    try {
      request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    } catch (error) {
      reject(storageError("open Garage Book storage", error));
      return;
    }

    request.onupgradeneeded = () => {
      const database = request.result;
      const store = database.objectStoreNames.contains(STORE_NAME)
        ? request.transaction.objectStore(STORE_NAME)
        : database.createObjectStore(STORE_NAME, {
            keyPath: "id",
            autoIncrement: true,
          });

      if (!store.indexNames.contains("date")) {
        store.createIndex("date", "date", { unique: false });
      }
      if (!store.indexNames.contains("type")) {
        store.createIndex("type", "type", { unique: false });
      }
      if (!store.indexNames.contains("month")) {
        store.createIndex("month", "month", { unique: false });
      }
    };

    request.onsuccess = () => {
      const database = request.result;
      if (settled) {
        database.close();
        return;
      }
      settled = true;
      database.onversionchange = () => {
        database.close();
        databasePromise = undefined;
      };
      resolve(database);
    };

    request.onerror = () => {
      if (settled) return;
      settled = true;
      databasePromise = undefined;
      reject(storageError("open Garage Book storage", request.error));
    };

    request.onblocked = () => {
      if (settled) return;
      settled = true;
      databasePromise = undefined;
      reject(storageError(
        "open Garage Book storage",
        new Error("Close other Garage Book tabs and try again."),
      ));
    };
  });

  return databasePromise;
}

async function runTransaction(mode, action) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    let transaction;
    let result;
    let actionFailure;

    try {
      transaction = database.transaction(STORE_NAME, mode);
      const store = transaction.objectStore(STORE_NAME);
      action(store, (value) => {
        result = value;
      }, transaction, (error) => {
        actionFailure = error;
        transaction.abort();
      });
    } catch (error) {
      reject(storageError("complete the storage operation", error));
      return;
    }

    transaction.oncomplete = () => {
      if (actionFailure) {
        reject(storageError("complete the storage operation", actionFailure));
        return;
      }
      resolve(result);
    };

    transaction.onerror = () => {
      reject(storageError("complete the storage operation", transaction.error));
    };

    transaction.onabort = () => {
      reject(storageError(
        "complete the storage operation",
        actionFailure || transaction.error || new Error("The transaction was aborted."),
      ));
    };
  });
}

function validateEntry(entry) {
  if (!entry || typeof entry !== "object") {
    throw new TypeError("An entry object is required.");
  }
  if (typeof entry.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    throw new TypeError("Date must use the YYYY-MM-DD format.");
  }
  const parsedDate = new Date(`${entry.date}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== entry.date) {
    throw new TypeError("Enter a valid calendar date.");
  }
  if (!ENTRY_TYPES.has(entry.type)) {
    throw new TypeError('Type must be "service", "sale", or "purchase".');
  }
  if (typeof entry.amount !== "number" || !Number.isFinite(entry.amount) || entry.amount < 0) {
    throw new TypeError("Amount must be a non-negative number in rupees.");
  }
  if (!PAYMENT_MODES.has(entry.paymentMode)) {
    throw new TypeError('Payment mode must be "cash", "upi", or "card".');
  }
  for (const field of ["customerOrSupplier", "vehicleNumber", "description"]) {
    if (entry[field] != null && typeof entry[field] !== "string") {
      throw new TypeError(`${field} must be text when provided.`);
    }
  }

  return {
    date: entry.date,
    month: entry.date.slice(0, 7),
    type: entry.type,
    amount: entry.amount,
    customerOrSupplier: entry.customerOrSupplier ?? "",
    vehicleNumber: entry.vehicleNumber ?? "",
    description: entry.description ?? "",
    paymentMode: entry.paymentMode,
  };
}

function requestResult(request, setResult) {
  request.onsuccess = () => setResult(request.result);
}

export async function addEntry(entry) {
  let normalized;
  try {
    normalized = validateEntry(entry);
  } catch (error) {
    throw storageError("save entry", error);
  }

  return runTransaction("readwrite", (store, setResult) => {
    const createdAt = Date.now();
    const request = store.add({ ...normalized, createdAt });
    request.onsuccess = () => {
      setResult({ ...normalized, createdAt, id: request.result });
    };
  }).catch((error) => {
    throw storageError("save entry", error);
  });
}

export async function updateEntry(entry) {
  if (!Number.isInteger(entry?.id) || entry.id <= 0) {
    throw storageError("update entry", new TypeError("A valid entry id is required."));
  }

  let normalized;
  try {
    normalized = validateEntry(entry);
  } catch (error) {
    throw storageError("update entry", error);
  }

  return runTransaction("readwrite", (store, setResult, transaction, fail) => {
    const getRequest = store.get(entry.id);
    getRequest.onsuccess = () => {
      if (!getRequest.result) {
        fail(new Error(`Entry ${entry.id} was not found.`));
        return;
      }
      const updated = {
        ...normalized,
        id: entry.id,
        createdAt: getRequest.result.createdAt,
      };
      const putRequest = store.put(updated);
      putRequest.onsuccess = () => setResult(updated);
    };
  }).catch((error) => {
    throw storageError("update entry", error);
  });
}

export async function deleteEntry(id) {
  if (!Number.isInteger(id) || id <= 0) {
    throw storageError("delete entry", new TypeError("A valid entry id is required."));
  }

  return runTransaction("readwrite", (store, setResult) => {
    const request = store.delete(id);
    request.onsuccess = () => setResult(undefined);
  }).catch((error) => {
    throw storageError("delete entry", error);
  });
}

export async function getEntry(id) {
  return runTransaction("readonly", (store, setResult) => {
    requestResult(store.get(id), setResult);
  }).catch((error) => {
    throw storageError("load entry", error);
  });
}

export async function getAllEntries() {
  return runTransaction("readonly", (store, setResult) => {
    requestResult(store.getAll(), setResult);
  }).catch((error) => {
    throw storageError("load entries", error);
  });
}

export async function restoreEntries(entries, replace = false) {
  if (!Array.isArray(entries)) {
    throw storageError("restore entries", new TypeError("An entries array is required."));
  }

  let normalizedEntries;
  try {
    normalizedEntries = entries.map((entry) => {
      if (!Number.isFinite(entry?.createdAt)) {
        throw new TypeError("Every restored entry must have a valid creation time.");
      }
      return {
        ...validateEntry(entry),
        createdAt: entry.createdAt,
      };
    });
  } catch (error) {
    throw storageError("restore entries", error);
  }

  return runTransaction("readwrite", (store, setResult, transaction, fail) => {
    const getRequest = store.getAll();
    getRequest.onsuccess = () => {
      try {
        const existingKeys = new Set(
          getRequest.result.map((entry) =>
            JSON.stringify([entry.createdAt, entry.date, entry.type, entry.amount]),
          ),
        );
        const entriesToAdd = [];
        let skipped = 0;

        for (const entry of normalizedEntries) {
          const key = JSON.stringify([entry.createdAt, entry.date, entry.type, entry.amount]);
          if (!replace && existingKeys.has(key)) {
            skipped += 1;
            continue;
          }
          existingKeys.add(key);
          entriesToAdd.push(entry);
        }

        if (replace) store.clear();
        if (entriesToAdd.length === 0) {
          setResult({ added: 0, skipped });
          return;
        }

        let added = 0;
        for (const entry of entriesToAdd) {
          const addRequest = store.add(entry);
          addRequest.onsuccess = () => {
            added += 1;
            if (added === entriesToAdd.length) {
              setResult({ added, skipped });
            }
          };
        }
      } catch (error) {
        fail(error);
      }
    };
  }).catch((error) => {
    throw storageError("restore entries", error);
  });
}

export async function getEntriesByMonth(month) {
  return runTransaction("readonly", (store, setResult) => {
    requestResult(store.index("month").getAll(month), setResult);
  }).catch((error) => {
    throw storageError("load entries for month", error);
  });
}

export async function getEntriesByDate(date) {
  return runTransaction("readonly", (store, setResult) => {
    requestResult(store.index("date").getAll(date), setResult);
  }).catch((error) => {
    throw storageError("load entries for date", error);
  });
}

export async function getEntriesByDateRange(startDate, endDate) {
  return runTransaction("readonly", (store, setResult) => {
    const range = IDBKeyRange.bound(startDate, endDate);
    requestResult(store.index("date").getAll(range), setResult);
  }).catch((error) => {
    throw storageError("load entries for date range", error);
  });
}
