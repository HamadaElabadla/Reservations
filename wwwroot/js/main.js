// wwwroot/js/main.js
function showToast(message, type) {
    bulmaToast.toast({
        message: message,
        type: type,
        dismissible: true,
        animate: { in: 'fadeIn', out: 'fadeOut' }
    });
}
window.addEventListener('load', async () => {
    // إعداد bulma-toast للإشعارات
    
    try {
        let sqlLoaded = false;
        try {
            await loadSQLJs();
            sqlLoaded = true;
        } catch (error) {
            console.warn('فشل تحميل SQL.js، محاولة استخدام البيانات المحلية:', error);
            updateStatus('غير متصل، يتم استخدام البيانات المحلية', 'info');
        }

        if (sqlLoaded) {
            await fetchKeys();
            await loadFromIndexedDB();
            if (!db) {
                await initDB();
            }

            if (await checkOnline()) {
                await syncData();
            } else {
                console.log('غير متصل بالإنترنت، يتم استخدام البيانات المحلية');
            }

            console.log('تم تهيئة التطبيق بنجاح');
            updateSyncStatus('جاهز للاستخدام', 'success');
        } else {
            updateSyncStatus('غير متصل ولم يتم تحميل SQL.js، بعض الوظائف محدودة', 'warning');
        }

    } catch (error) {
        console.error('خطأ في التهيئة:', error);
        document.getElementById('status-text').textContent = 'خطأ في التهيئة';
        document.getElementById('status-text').className = 'error';
    }


    if (typeof renderIndexedDBBookings === 'function') {
        await renderIndexedDBBookings();
    } 

    document.getElementById('retry-sync')?.addEventListener('click', () => {
        if (typeof syncBookings === 'function') {
            syncBookings();
        } 
    });
});