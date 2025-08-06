// wwwroot/js/db.js
let db = null;

/**
 * تهيئة قاعدة البيانات المحلية
 */
async function loadSQLJs() {
    return new Promise((resolve, reject) => {
        if (window.SQL) {
            resolve(window.SQL);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.js';
        script.onload = () => {
            window.initSqlJs({
                locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
            }).then(SQL => {
                window.SQL = SQL;
                console.log('تم تحميل SQL.js بنجاح');
                resolve(SQL);
            }).catch(reject);
        };
        script.onerror = () => {
            reject(new Error('فشل تحميل مكتبة SQL.js'));
        };
        document.head.appendChild(script);
    });
}

async function initDB() {
    if (!hasKeys()) {
        throw new Error('المفاتيح غير متوفرة - لا يمكن تهيئة قاعدة البيانات');
    }

    try {
        const SQL = await loadSQLJs();
        db = new window.SQL.Database();

        // إنشاء الجداول مع الحماية
        db.run(`
            CREATE TABLE IF NOT EXISTS Bookings (
                id TEXT PRIMARY KEY,
                data TEXT NOT NULL,
                signature TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                hash TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS OperationLogs (
                id TEXT PRIMARY KEY,
                operation TEXT NOT NULL,
                timestamp INTEGER NOT NULL,
                signature TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS Invoices (
                id TEXT PRIMARY KEY,
                data TEXT NOT NULL,
                signature TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                hash TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_bookings_created ON Bookings(created_at);
            CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON OperationLogs(timestamp);
            CREATE INDEX IF NOT EXISTS idx_invoices_created ON Invoices(created_at);
        `);

        console.log('تم تهيئة قاعدة البيانات بنجاح');
        await saveToIndexedDB();

    } catch (error) {
        console.error('فشل في تهيئة قاعدة البيانات:', error);
        throw new Error('فشل تهيئة قاعدة البيانات: ' + error.message);
    }
}

/**
 * تشفير البيانات
 * @param {*} data البيانات المراد تشفيرها
 * @returns {string} البيانات المشفرة
 */
function encryptData(data) {
    try {
        if (!hasKeys()) {
            throw new Error('مفاتيح التشفير غير متوفرة');
        }
        const cleanedData = JSON.parse(JSON.stringify(data, (key, value) => {
            if (value === undefined || value === null || Number.isNaN(value)) return null;
            if (typeof value === 'number' && !Number.isFinite(value)) return 0;
            return value;
        }));
        const jsonString = JSON.stringify(cleanedData);
        const encrypted = CryptoJS.AES.encrypt(jsonString, ENCRYPTION_KEY).toString();
        if (!encrypted) {
            throw new Error('فشل في عملية التشفير');
        }
        return encrypted;
    } catch (error) {
        throw new Error('فشل تشفير البيانات: ' + error.message);
    }
}

/**
 * فك تشفير البيانات
 * @param {string} encryptedData البيانات المشفرة
 * @returns {*} البيانات الأصلية
 */
function decryptData(encryptedData) {
    try {
        if (!hasKeys()) {
            throw new Error('مفاتيح التشفير غير متوفرة');
        }
        if (!encryptedData) {
            throw new Error('لا توجد بيانات لفك التشفير');
        }
        const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);
        if (!decrypted) {
            throw new Error('فشل فك التشفير: البيانات تالفة');
        }
        return JSON.parse(decrypted);
    } catch (error) {
        throw new Error('فشل فك تشفير البيانات: ' + error.message);
    }
}

/**
 * إنشاء توقيع رقمي للبيانات
 * @param {*} data البيانات المراد توقيعها
 * @returns {string} التوقيع الرقمي
 */
function signData(data) {
    try {
        if (!hasKeys()) {
            throw new Error('مفتاح التوقيع غير متوفر');
        }
        const cleanedData = JSON.parse(JSON.stringify(data, (key, value) => {
            if (value === undefined || value === null) return null;
            return value;
        }));
        const signature = CryptoJS.HmacSHA256(JSON.stringify(cleanedData), HMAC_KEY).toString();
        if (!signature) {
            throw new Error('فشل في إنشاء التوقيع');
        }
        return signature;
    } catch (error) {
        throw new Error('فشل إنشاء التوقيع: ' + error.message);
    }
}

/**
 * التحقق من صحة التوقيع الرقمي
 * @param {*} data البيانات الأصلية
 * @param {string} signature التوقيع المراد التحقق منه
 * @returns {boolean} صحة التوقيع
 */
function verifySignature(data, signature) {
    try {
        if (!signature) return false;
        const expectedSignature = signData(data);
        return expectedSignature === signature;
    } catch (error) {
        console.error('خطأ في التحقق من التوقيع:', error);
        return false;
    }
}

/**
 * إنشاء hash للتحقق من سلامة البيانات
 * @param {string} data البيانات المراد hash-ها
 * @returns {string} hash البيانات
 */
function createDataHash(data) {
    return CryptoJS.SHA256(data).toString();
}

/**
 * حفظ قاعدة البيانات في IndexedDB
 */
async function saveToIndexedDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('BookingDB', 1);

        request.onupgradeneeded = (event) => {
            const idb = event.target.result;
            if (!idb.objectStoreNames.contains('db')) {
                idb.createObjectStore('db', { keyPath: 'id' });
            }
        };

        request.onsuccess = (event) => {
            const idb = event.target.result;
            const transaction = idb.transaction(['db'], 'readwrite');
            const store = transaction.objectStore('db');

            try {
                const data = db.export();
                const hash = createDataHash(data);

                store.put({
                    id: 'sqlite_db',
                    data: data,
                    hash: hash,
                    timestamp: Date.now(),
                    protected: true
                });

                transaction.oncomplete = () => resolve();
                transaction.onerror = () => reject(transaction.error);
            } catch (error) {
                reject(error);
            }
        };

        request.onerror = () => reject(request.error);
    });
}

/**
 * تحميل قاعدة البيانات من IndexedDB
 */
async function loadFromIndexedDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('BookingDB', 1);

        request.onupgradeneeded = (event) => {
            const idb = event.target.result;
            if (!idb.objectStoreNames.contains('db')) {
                idb.createObjectStore('db', { keyPath: 'id' });
            }
        };

        request.onsuccess = (event) => {
            const idb = event.target.result;
            const transaction = idb.transaction(['db'], 'readonly');
            const store = transaction.objectStore('db');
            const getRequest = store.get('sqlite_db');

            getRequest.onsuccess = () => {
                try {
                    if (getRequest.result && getRequest.result.data && getRequest.result.protected) {
                        const storedHash = getRequest.result.hash;
                        const currentHash = createDataHash(getRequest.result.data);

                        if (storedHash !== currentHash) {
                            console.warn('تم اكتشاف تلاعب في البيانات المحفوظة');
                            resolve();
                            return;
                        }

                        const SQL = window.SQL;
                        db = new SQL.Database(new Uint8Array(getRequest.result.data));
                        console.log('تم تحميل قاعدة البيانات من التخزين المحلي');
                    }
                    resolve();
                } catch (error) {
                    console.error('خطأ في تحميل قاعدة البيانات:', error);
                    resolve();
                }
            };

            getRequest.onerror = () => {
                console.error('خطأ في قراءة قاعدة البيانات المحفوظة');
                resolve();
            };
        };

        request.onerror = () => {
            console.error('فشل في فتح IndexedDB');
            resolve();
        };
    });
}

/**
 * حفظ حجز جديد في قاعدة البيانات المحلية
 * @param {Object} booking بيانات الحجز
 */
async function saveBooking(booking) {
    try {
        if (!hasKeys()) {
            throw new Error('المفاتيح غير متوفرة - لا يمكن حفظ الحجز');
        }

        if (!db) {
            await initDB();
        }

        const id = `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const timestamp = Date.now();
        const data = JSON.stringify(booking);
        const encryptedData = encryptData(data);
        const signature = signData(data);
        const dataHash = createDataHash(encryptedData);

        db.run(
            'INSERT INTO Bookings (id, data, signature, created_at, hash) VALUES (?, ?, ?, ?, ?)',
            [id, encryptedData, signature, timestamp, dataHash]
        );

        const logSignature = signData(`CREATE:${id}:${timestamp}`);
        db.run(
            'INSERT INTO OperationLogs (id, operation, timestamp, signature) VALUES (?, ?, ?, ?)',
            [id, 'CREATE', timestamp, logSignature]
        );

        await saveToIndexedDB();
        console.log(`تم حفظ الحجز محليًا: ${id}`);
        return id;
    } catch (error) {
        console.error('فشل في حفظ الحجز:', error);
        throw new Error('فشل حفظ الحجز محليًا: ' + error.message);
    }
}

/**
 * جلب جميع الحجوزات المحفوظة محليًا
 * @returns {Array} قائمة الحجوزات المحفوظة
 */
function getLocalBookings() {
    try {
        if (!db) return [];

        const result = db.exec('SELECT id, data, signature, created_at, hash FROM Bookings ORDER BY created_at ASC');
        if (!result || !result[0]) return [];

        return result[0].values.map(row => ({
            id: row[0],
            encryptedData: row[1],
            signature: row[2],
            timestamp: row[3],
            hash: row[4]
        }));
    } catch (error) {
        console.error('خطأ في جلب الحجوزات المحلية:', error);
        return [];
    }
}
/**
 * حفظ فاتورة جديدة في قاعدة البيانات المحلية
 * @param {Object} invoice بيانات الفاتورة
 */
async function saveInvoice(invoice) {
    try {
        if (!hasKeys()) {
            throw new Error('المفاتيح غير متوفرة - لا يمكن حفظ الفاتورة');
        }

        if (!db) {
            await initDB();
        }

        const id = `invoice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const timestamp = Date.now();
        const data = JSON.stringify(invoice);
        const encryptedData = encryptData(data);
        const signature = signData(data);
        const dataHash = createDataHash(encryptedData);

        db.run(
            'INSERT INTO Invoices (id, data, signature, created_at, hash) VALUES (?, ?, ?, ?, ?)',
            [id, encryptedData, signature, timestamp, dataHash]
        );

        const logSignature = signData(`CREATE_INVOICE:${id}:${timestamp}`);
        db.run(
            'INSERT INTO OperationLogs (id, operation, timestamp, signature) VALUES (?, ?, ?, ?)',
            [id, 'CREATE_INVOICE', timestamp, logSignature]
        );

        await saveToIndexedDB();
        console.log(`تم حفظ الفاتورة محليًا: ${id}`);
        return id;
    } catch (error) {
        console.error('فشل في حفظ الفاتورة:', error);
        throw new Error('فشل حفظ الفاتورة محليًا: ' + error.message);
    }
}

/**
 * جلب جميع الفواتير المحفوظة محليًا
 * @returns {Array} قائمة الفواتير المحفوظة
 */
function getLocalInvoices() {
    try {
        if (!db) return [];

        const result = db.exec('SELECT id, data, signature, created_at, hash FROM Invoices ORDER BY created_at ASC');
        if (!result || !result[0]) return [];

        return result[0].values.map(row => ({
            id: row[0],
            encryptedData: row[1],
            signature: row[2],
            timestamp: row[3],
            hash: row[4]
        }));
    } catch (error) {
        console.error('خطأ في جلب الفواتير المحلية:', error);
        return [];
    }
}

/**
 * حذف حجز من قاعدة البيانات المحلية
 * @param {string} bookingId معرف الحجز
 */
async function deleteLocalBooking(bookingId) {
    try {
        if (!db) return;

        const timestamp = Date.now();
        db.run('DELETE FROM Bookings WHERE id = ?', [bookingId]);
        const logSignature = signData(`DELETE:${bookingId}:${timestamp}`);
        db.run(
            'INSERT OR REPLACE INTO OperationLogs (id, operation, timestamp, signature) VALUES (?, ?, ?, ?)',
            [bookingId, 'DELETE', timestamp, logSignature]
        );

        await saveToIndexedDB();
        console.log(`تم حذف الحجز محليًا: ${bookingId}`);
    } catch (error) {
        console.error('خطأ في حذف الحجز المحلي:', error);
        throw error;
    }
}


/**
* حذف فاتورة من قاعدة البيانات المحلية
* @param {string} invoiceId معرف الفاتورة
*/
async function deleteLocalInvoice(invoiceId) {
    try {
        if (!db) return;

        const timestamp = Date.now();
        db.run('DELETE FROM Invoices WHERE id = ?', [invoiceId]);
        const logSignature = signData(`DELETE_INVOICE:${invoiceId}:${timestamp}`);
        db.run(
            'INSERT OR REPLACE INTO OperationLogs (id, operation, timestamp, signature) VALUES (?, ?, ?, ?)',
            [invoiceId, 'DELETE_INVOICE', timestamp, logSignature]
        );

        await saveToIndexedDB();
        console.log(`تم حذف الفاتورة محليًا: ${invoiceId}`);
    } catch (error) {
        console.error('خطأ في حذف الفاتورة المحلية:', error);
        throw error;
    }
}