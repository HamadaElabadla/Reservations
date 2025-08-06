// wwwroot/js/sync.js

/**
 * التحقق من حالة الاتصال بالخادم
 * @returns {Promise<boolean>} حالة الاتصال
 */
async function checkOnline() {
    if (!navigator.onLine) return false;

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch('/ping', {
            method: 'GET',
            cache: 'no-store',
            signal: controller.signal
        });

        clearTimeout(timeoutId);
        return response.ok;

    } catch (error) {
        console.log('فشل في التحقق من الاتصال:', error.message);
        return false;
    }
}

/**
 * التحقق من البيانات المحذوفة والمعدلة
 * @returns {Promise<Array>} قائمة العمليات المشبوهة
 */
async function checkForDataIntegrity() {
    try {
        if (!db) await initDB();

        const logsResult = db.exec('SELECT id, operation, timestamp, signature FROM OperationLogs ORDER BY timestamp ASC');
        const logs = logsResult?.[0]?.values.map(row => ({
            id: row[0],
            operation: row[1],
            timestamp: row[2],
            signature: row[3]
        })) || [];

        const bookingsResult = db.exec('SELECT id FROM Bookings');
        const currentBookings = new Set(bookingsResult?.[0]?.values.map(row => row[0]) || []);
        const invoicesResult = db.exec('SELECT id FROM Invoices');
        const currentInvoices = new Set(invoicesResult?.[0]?.values.map(row => row[0]) || []);

        const suspiciousOperations = [];

        for (const log of logs) {
            const expectedSignature = signData(`${log.operation}:${log.id}:${log.timestamp}`);
            if (expectedSignature !== log.signature) {
                console.warn(`توقيع مشبوه في السجل: ${log.id}`);
                suspiciousOperations.push({
                    ...log,
                    reason: 'invalid_signature'
                });
                continue;
            }

            if (log.operation === 'CREATE' && !currentBookings.has(log.id)) {
                suspiciousOperations.push({
                    ...log,
                    reason: 'deleted_after_creation'
                });
            } else if (log.operation === 'CREATE_INVOICE' && !currentInvoices.has(log.id)) {
                suspiciousOperations.push({
                    ...log,
                    reason: 'deleted_after_invoice_creation'
                });
            }
        }

        return suspiciousOperations;

    } catch (error) {
        console.error('خطأ في التحقق من سلامة البيانات:', error);
        return [];
    }
}

/**
 * مزامنة البيانات مع الخادم
 */
async function syncData() {
    try {
        if (!hasKeys()) {
            throw new Error('المفاتيح غير متوفرة - لا يمكن المزامنة');
        }

        if (!db) await initDB();

        console.log('بدء عملية المزامنة...');
        updateSyncStatus('جاري المزامنة...', 'syncing');

        const suspiciousOps = await checkForDataIntegrity();
        if (suspiciousOps.length > 0) {
            console.warn('تم اكتشاف عمليات مشبوهة:', suspiciousOps);

            try {
                const response = await fetch('/Home/ReportSuspiciousActivity', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        operations: suspiciousOps,
                        timestamp: Date.now()
                    })
                });

                if (!response.ok) {
                    console.error('فشل إرسال تقرير الأنشطة المشبوهة');
                }
            } catch (error) {
                console.error('خطأ في إرسال تقرير الأنشطة المشبوهة:', error);
            }
        }

        const localBookings = getLocalBookings();
        let bookingSuccessCount = 0;
        let bookingErrorCount = 0;
        if (localBookings.length === 0) {
            console.log('لا توجد بيانات للمزامنة');
            updateSyncStatus('متصل - لا توجد بيانات للمزامنة', 'connected');
            return;
        }

        console.log(`بدء مزامنة ${localBookings.length} حجز...`);

        for (const booking of localBookings) {
            try {
                const decryptedData = decryptData(booking.encryptedData);

                if (!verifySignature(decryptedData, booking.signature)) {
                    console.error(`توقيع غير صالح للحجز: ${booking.id}`);
                    bookingErrorCount++;
                    continue;
                }

                const expectedHash = createDataHash(booking.encryptedData);
                if (expectedHash !== booking.hash) {
                    console.error(`تم اكتشاف تلاعب في الحجز: ${booking.id}`);
                    errorCount++;
                    continue;
                }

                const response = await fetch('/Home/CreateSync', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'no-cache'
                    },
                    body: decryptedData
                });

                if (response.ok) {
                    const result = await response.json();
                    console.log(`تمت مزامنة الحجز بنجاح: ${booking.id} -> ${result.bookingId || 'Unknown'}`);
                    // Update invoices with OrderListServiceId matching booking.id
                    db.run('UPDATE Invoices SET OrderListServiceId = ? WHERE OrderListServiceId = ?', [result.bookingId, booking.id]);
                    await deleteLocalBooking(booking.id);
                    bookingSuccessCount++;
                } else {
                    const errorText = await response.text();
                    console.error(`فشل مزامنة الحجز ${booking.id}: ${response.status} - ${errorText}`);
                    bookingErrorCount++;
                }

            } catch (error) {
                console.error(`خطأ في مزامنة الحجز ${booking.id}:`, error);
                bookingErrorCount++;
            }
        }



        // Synchronize Invoices
        const localInvoices = getLocalInvoices();
        let invoiceSuccessCount = 0;
        let invoiceErrorCount = 0;

        console.log(`بدء مزامنة ${localInvoices.length} فاتورة...`);

        for (const invoice of localInvoices) {
            try {
                const decryptedData = decryptData(invoice.encryptedData);

                if (!verifySignature(decryptedData, invoice.signature)) {
                    console.error(`توقيع غير صالح للفاتورة: ${invoice.id}`);
                    invoiceErrorCount++;
                    continue;
                }

                const expectedHash = createDataHash(invoice.encryptedData);
                if (expectedHash !== invoice.hash) {
                    console.error(`تم اكتشاف تلاعب في الفاتورة: ${invoice.id}`);
                    invoiceErrorCount++;
                    continue;
                }

                const response = await fetch('/Home/InvoiceCreate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'no-cache'
                    },
                    body: JSON.stringify({ id: decryptedData.OrderListServiceId })
                });

                if (response.ok) {
                    const result = await response.json();
                    console.log(`تمت مزامنة الفاتورة بنجاح: ${invoice.id} -> ${result.invoiceId || 'Unknown'}`);
                    await deleteLocalInvoice(invoice.id);
                    invoiceSuccessCount++;
                } else {
                    const errorText = await response.text();
                    console.error(`فشل مزامنة الفاتورة ${invoice.id}: ${response.status} - ${errorText}`);
                    invoiceErrorCount++;
                }

            } catch (error) {
                console.error(`خطأ في مزامنة الفاتورة ${invoice.id}:`, error);
                invoiceErrorCount++;
            }
        }

        const totalSuccess = bookingSuccessCount + invoiceSuccessCount;
        const totalErrors = bookingErrorCount + invoiceErrorCount;

        if (totalSuccess > 0 && totalErrors === 0) {
            updateSyncStatus(`متصل - تمت مزامنة ${bookingSuccessCount} حجز و ${invoiceSuccessCount} فاتورة`, 'connected');
            console.log(`تمت المزامنة بنجاح: ${bookingSuccessCount} حجز و ${invoiceSuccessCount} فاتورة`);
        } else if (totalSuccess > 0) {
            updateSyncStatus(`متصل - تمت مزامنة ${bookingSuccessCount} من ${bookingSuccessCount + bookingErrorCount} حجز و ${invoiceSuccessCount} من ${invoiceSuccessCount + invoiceErrorCount} فاتورة`, 'partial');
            console.log(`مزامنة جزئية: ${bookingSuccessCount} حجز نجح، ${bookingErrorCount} فشل، ${invoiceSuccessCount} فاتورة نجح، ${invoiceErrorCount} فشل`);
        } else {
            updateSyncStatus('متصل - فشلت المزامنة', 'error');
            console.error(`فشلت المزامنة: ${bookingErrorCount} أخطاء حجوزات، ${invoiceErrorCount} أخطاء فواتير`);
        }

    } catch (error) {
        console.error('خطأ في عملية المزامنة:', error);
        updateSyncStatus('خطأ في المزامنة', 'error');
        throw error;
    }
}

/**
 * تحديث نص حالة المزامنة في الواجهة
 * @param {string} message رسالة الحالة
 * @param {string} status نوع الحالة
 */
function updateSyncStatus(message, status = 'connected') {
    const statusText = document.getElementById('status-text');
    if (statusText) {
        statusText.textContent = message;
        statusText.classList.remove('connected', 'offline', 'syncing', 'error', 'partial');
        statusText.classList.add(status);
    }
}

/**
 * إرسال حجز جديد
 * @param {Object} booking بيانات الحجز
 */
async function submitBooking(booking) {
    try {
        if (!booking || !booking.CustomerId) {
            throw new Error('بيانات الحجز غير مكتملة');
        }

        if (!hasKeys()) {
            updateSyncStatus('يرجى تسجيل الدخول لجلب المفاتيح', 'error');
            throw new Error('المفاتيح غير متوفرة');
        }

        const isOnline = await checkOnline();

        if (isOnline) {
            try {
                updateSyncStatus('جاري الحفظ على الخادم...', 'syncing');
                const response = await fetch('/Home/CreateSync', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'no-cache'
                    },
                    body: JSON.stringify(booking)
                });

                if (response.ok) {
                    const result = await response.json();
                    updateSyncStatus('تم حفظ الحجز على الخادم بنجاح', 'connected');
                    console.log('تم حفظ الحجز على الخادم:', result.bookingId);
                    return result.bookingId;
                } else {
                    throw new Error(`فشل الحفظ على الخادم: ${response.status}`);
                }
            } catch (serverError) {
                console.warn('فشل الحفظ على الخادم، سيتم الحفظ محليًا:', serverError.message);
            }
        }

        updateSyncStatus('جاري الحفظ محليًا...', 'syncing');
        const bookingId = await saveBooking(booking);

        if (isOnline) {
            updateSyncStatus('تم الحفظ محليًا - سيتم المزامنة عند استقرار الاتصال', 'partial');
        } else {
            updateSyncStatus('تم الحفظ محليًا - سيتم المزامنة عند عودة الاتصال', 'offline');
        }

        return bookingId;
    } catch (error) {
        console.error('خطأ في حفظ البيانات:', error);
        updateSyncStatus('خطأ في حفظ البيانات', 'error');
        throw error;
    }
}




/**
* إرسال فاتورة جديدة
* @param {Object} invoice بيانات الفاتورة
*/
async function submitInvoice(invoice) {
    try {
        if (!invoice || !invoice.OrderListServiceId) {
            throw new Error('بيانات الفاتورة غير مكتملة');
        }

        if (!hasKeys()) {
            updateSyncStatus('يرجى تسجيل الدخول لجلب المفاتيح', 'error');
            throw new Error('المفاتيح غير متوفرة');
        }

        const isOnline = await checkOnline();

        if (isOnline) {
            try {
                updateSyncStatus('جاري إنشاء الفاتورة على الخادم...', 'syncing');
                const response = await fetch('/Home/InvoiceCreate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'no-cache'
                    },
                    body: JSON.stringify({ id: invoice.OrderListServiceId })
                });

                if (response.ok) {
                    const result = await response.json();
                    updateSyncStatus('تم إنشاء الفاتورة على الخادم بنجاح', 'connected');
                    console.log('تم إنشاء الفاتورة على الخادم:', result.invoiceId);
                    return result.invoiceId;
                } else {
                    throw new Error(`فشل إنشاء الفاتورة على الخادم: ${response.status}`);
                }
            } catch (serverError) {
                console.warn('فشل إنشاء الفاتورة على الخادم، سيتم الحفظ محليًا:', serverError.message);
            }
        }

        updateSyncStatus('جاري الحفظ محليًا...', 'syncing');
        const invoiceId = await saveInvoice(invoice);

        if (isOnline) {
            updateSyncStatus('تم الحفظ محليًا - سيتم المزامنة عند استقرار الاتصال', 'partial');
        } else {
            updateSyncStatus('تم الحفظ محليًا - سيتم المزامنة عند عودة الاتصال', 'offline');
        }

        return invoiceId;
    } catch (error) {
        console.error('خطأ في إنشاء الفاتورة:', error);
        updateSyncStatus('خطأ في إنشاء الفاتورة', 'error');
        throw error;
    }
}