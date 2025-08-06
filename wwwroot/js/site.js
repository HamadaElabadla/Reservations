// إعداد bulma-toast للإشعارات
function showToast(message, type) {
    bulmaToast.toast({
        message: message,
        type: type,
        dismissible: true,
        animate: { in: 'fadeIn', out: 'fadeOut' }
    });
}

// إرسال الحجز مع إعادة المحاولة
async function submitBooking(bookingData, maxRetries = 1) {
    // التحقق من صحة البيانات
    if (!bookingData.CustomerId || !bookingData.ServiceId || !bookingData.ReservationDate ||
        !bookingData.PaymentMethod || !bookingData.ItemQuantity || bookingData.ItemQuantity.length === 0) {
        showToast('يرجى ملء جميع الحقول المطلوبة', 'is-danger');
        return { status: 'error' };
    }

    let retries = 0;
    while (retries < maxRetries) {
        try {
            const response = await fetch('/Home/CreateSync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData)
            });
            if (response.ok) {
                showToast('تم الحجز بنجاح!', 'is-success');
                return await response.json();
            } else if (response.status === 409) {
                showToast('الفترة الزمنية محجوزة مسبقاً!', 'is-danger');
                return { status: 'conflict' };
            } else {
                throw new Error('Server error');
            }
        } catch (error) {
            retries++;
            if (retries === maxRetries) {
                showToast('تم حفظ الحجز محلياً وسيتم مزامنته لاحقاً', 'is-warning');
                await storeBookingLocally(bookingData);
                return { status: 'queued' };
            }
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }
}

// تخزين الحجز في IndexedDB
async function storeBookingLocally(bookingData) {
    try {
        const db = await openIndexedDB();
        const transaction = db.transaction(['pendingReservations'], 'readwrite');
        const store = transaction.objectStore('pendingReservations');
        store.add({ booking: bookingData, timestamp: Date.now(), retryCount: 0 });
    } catch (error) {
        showToast('فشل في حفظ الحجز محلياً', 'is-danger');
        console.error('Error in storeBookingLocally:', error);
    }
}

// مزامنة الحجوزات المخزنة
async function syncBookings() {
    if (!navigator.onLine) {
        showToast('لا يوجد اتصال بالإنترنت', 'is-info');
        return;
    }

    let db;
    try {
        db = await openIndexedDB(); // تأكد من فتح قاعدة البيانات
        const transaction = db.transaction(['pendingReservations'], 'readwrite');
        const store = transaction.objectStore('pendingReservations');
        const bookings = await new Promise((resolve) => {
            const results = [];
            store.openCursor().onsuccess = event => {
                const cursor = event.target.result;
                if (cursor) {
                    results.push({ id: cursor.key, ...cursor.value });
                    cursor.continue();
                } else {
                    resolve(results);
                }
            };
        });

        for (const item of bookings) {
            if (item.retryCount >= 3) continue; // تخطي الحجوزات التي فشلت 3 مرات
            try {
                item.booking.InvoiceId = parseInt("0");
                const response = await fetch('/Home/CreateSync', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(item.booking)
                });
                if (response.ok) {
                    // حذف الحجز من IndexedDB
                    const deleteTransaction = db.transaction(['pendingReservations'], 'readwrite');
                    const deleteStore = deleteTransaction.objectStore('pendingReservations');
                    deleteStore.delete(item.id);
                    showToast('تمت مزامنة الحجز بنجاح', 'is-success');
                } else if (response.status === 409) {
                    showToast(`حجز ${item.booking.CustomerId} متعارض`, 'is-danger');
                    const deleteTransaction = db.transaction(['pendingReservations'], 'readwrite');
                    const deleteStore = deleteTransaction.objectStore('pendingReservations');
                    deleteStore.delete(item.id);
                }
            } catch (error) {
                // زيادة عدد المحاولات
                const updateTransaction = db.transaction(['pendingReservations'], 'readwrite');
                const updateStore = updateTransaction.objectStore('pendingReservations');
                updateStore.put({ ...item, retryCount: item.retryCount + 1 }, item.id);
                console.error('فشل المزامنة:', error);
            }
        }
    } catch (error) {
        showToast('فشل في فتح قاعدة البيانات أو المزامنة', 'is-danger');
        console.error('Error in syncBookings:', error);
    } finally {
        db?.close(); // إغلاق قاعدة البيانات إذا كانت مفتوحة
    }
}

// فتح قاعدة بيانات IndexedDB
function openIndexedDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('ReservationDB', 1);
        request.onupgradeneeded = event => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('pendingReservations')) {
                const store = db.createObjectStore('pendingReservations', { autoIncrement: true });
                store.createIndex('timestamp', 'timestamp');
            }
        };
        request.onsuccess = event => {
            const db = event.target.result;
            navigator.storage.estimate().then(estimate => {
                if (estimate.usage > 500 * 1024 * 1024) {
                    showToast('تم تجاوز حد التخزين', 'is-danger');
                    reject(new Error('Storage limit exceeded'));
                } else {
                    resolve(db);
                }
            });
        };
        request.onerror = event => {
            console.error('IndexedDB error:', event.target.error);
            reject(event.target.error);
        };
    });
}

// مراقبة حالة الاتصال
window.addEventListener('online', () => {
    showToast('تم استعادة الاتصال بالإنترنت', 'is-success');
    syncBookings();
});

window.addEventListener('offline', () => {
    showToast('تم فقدان الاتصال بالإنترنت', 'is-warning');
});

// إعادة المحاولة يدوياً
document.getElementById('retry-sync')?.addEventListener('click', syncBookings);