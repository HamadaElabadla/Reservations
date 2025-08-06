// wwwroot/js/auth.js
let ENCRYPTION_KEY = null;
let HMAC_KEY = null;

/**
 * جلب مفاتيح التشفير والتوقيع من الخادم
 * @returns {Promise<boolean>} حالة نجاح العملية
 */
async function fetchKeys() {
    try {
        const response = await fetch('/keys', {
            method: 'GET',
            cache: 'no-cache'
        });

        if (!response.ok) {
            throw new Error(`فشل جلب المفاتيح: ${response.status}`);
        }

        const keys = await response.json();

        // التحقق من وجود المفاتيح
        if (!keys.encryptionKey || !keys.hmacKey) {
            throw new Error('مفاتيح التشفير غير مكتملة');
        }

        ENCRYPTION_KEY = keys.encryptionKey;
        HMAC_KEY = keys.hmacKey;

        console.log('تم جلب المفاتيح بنجاح');
        return true;

    } catch (error) {
        console.error('خطأ في جلب المفاتيح:', error);
        ENCRYPTION_KEY = null;
        HMAC_KEY = null;
        return false;
    }
}

/**
 * التحقق من توفر المفاتيح
 * @returns {boolean} حالة توفر المفاتيح
 */
function hasKeys() {
    return ENCRYPTION_KEY !== null && HMAC_KEY !== null &&
        ENCRYPTION_KEY !== undefined && HMAC_KEY !== undefined;
}

/**
 * مسح المفاتيح من الذاكرة (للأمان)
 */
function clearKeys() {
    ENCRYPTION_KEY = null;
    HMAC_KEY = null;
}