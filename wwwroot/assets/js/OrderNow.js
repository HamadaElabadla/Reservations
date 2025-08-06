async function handleOrderClick(productId) {
    // Initialize i18next
    i18next.init({
        lng: document.documentElement.lang || 'en', // Get lang from <html lang="ar">
        fallbackLng: 'en',
        resources: {
            en: {
                translation: {
                    EnterEmailTitle: 'Enter your email',
                    EnterEmailReason: 'Since you are not logged in to system, please provide your email to receive new account details or log in to proceed.',
                    EnterEmailPlaceholder: 'Enter your email address',
                    Cancel: 'Cancel',
                    Submit: 'Submit',
                    Login: 'Log In',
                    EmailRequired: 'You need to enter an email!',
                    InvalidEmail: 'Please enter a valid email!'
                }
            },
            ar: {
                translation: {
                    EnterEmailTitle: 'ادخل بريدك الإلكتروني',
                    EnterEmailReason: 'بما أنك غير مسجل الدخول إلى النظام، يرجى إدخال بريدك الإلكتروني لتلقي تفاصيل الحساب الجديد أو تسجيل الدخول للمتابعة.',
                    EnterEmailPlaceholder: 'ادخل عنوان بريدك الإلكتروني',
                    Cancel: 'إلغاء',
                    Submit: 'إكمال الدفع',
                    Login: 'تسجيل الدخول',
                    EmailRequired: 'يجب إدخال بريد إلكتروني!',
                    InvalidEmail: 'يرجى إدخال بريد إلكتروني صالح!'
                }
            }
            // Add more languages as needed
        }
    });
    const t = i18next.t; // Translation function

    // Add modern styles to the document
    const style = document.createElement('style');
    style.textContent = `
        .swal-modern-popup {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px) !important;
            border: 1px solid rgba(255, 255, 255, 0.2) !important;
            border-radius: 20px !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
        }
        
        .swal-modern-title {
            font-size: 24px !important;
            font-weight: 700 !important;
            color: #1f2937 !important;
            margin-bottom: 8px !important;
        }
        
        .swal-modern-text {
            color: #6b7280 !important;
            font-size: 16px !important;
            line-height: 1.6 !important;
            margin-bottom: 20px !important;
        }
        
        .swal-modern-input {
            background: rgba(249, 250, 251, 0.8) !important;
            border: 2px solid #e5e7eb !important;
            border-radius: 12px !important;
            padding: 16px 20px !important;
            font-size: 16px !important;
            color: #1f2937 !important;
            transition: all 0.3s ease !important;
            outline: none !important;
            backdrop-filter: blur(10px) !important;
            width: 280px !important;
            max-width: 90% !important;
            margin: 0 auto !important;
            display: block !important;
        }
        
        .swal-modern-input:focus {
            border-color: #3b82f6 !important;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
            background: rgba(255, 255, 255, 0.9) !important;
        }
        
        .swal-modern-confirm {
            background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
            color: white !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 14px 28px !important;
            font-weight: 600 !important;
            font-size: 16px !important;
            cursor: pointer !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 14px 0 rgba(59, 130, 246, 0.3) !important;
        }
        
        .swal-modern-confirm:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 8px 25px 0 rgba(59, 130, 246, 0.4) !important;
        }
        
        .swal-modern-cancel {
            background: rgba(107, 114, 128, 0.1) !important;
            color: #6b7280 !important;
            border: 2px solid #e5e7eb !important;
            border-radius: 12px !important;
            padding: 14px 28px !important;
            font-weight: 600 !important;
            font-size: 16px !important;
            cursor: pointer !important;
            transition: all 0.3s ease !important;
            backdrop-filter: blur(10px) !important;
        }
        
        .swal-modern-cancel:hover {
            background: rgba(107, 114, 128, 0.2) !important;
            border-color: #d1d5db !important;
            transform: translateY(-1px) !important;
        }
        
        .swal-modern-deny {
            background: rgb(127, 0, 255)!important;
            color: white !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 14px 28px !important;
            font-weight: 600 !important;
            font-size: 16px !important;
            cursor: pointer !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 14px 0 rgba(16, 185, 129, 0.3) !important;
        }
        
        .swal-modern-deny:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 8px 25px 0 rgba(16, 185, 129, 0.4) !important;
        }
        
        .swal2-backdrop {
            background: rgba(0, 0, 0, 0.6) !important;
            backdrop-filter: blur(4px) !important;
        }
        
        .swal2-actions {
            gap: 12px !important;
            margin-top: 24px !important;
        }
        
        @media (prefers-color-scheme: dark) {
            .swal-modern-popup {
                background: rgba(17, 24, 39, 0.95) !important;
                border: 1px solid rgba(55, 65, 81, 0.3) !important;
            }
            
            .swal-modern-title {
                color: #f9fafb !important;
            }
            
            .swal-modern-text {
                color: #d1d5db !important;
            }
            
            .swal-modern-input {
                background: rgba(31, 41, 55, 0.8) !important;
                border-color: #374151 !important;
                color: #f9fafb !important;
            }
            
            .swal-modern-input:focus {
                background: rgba(55, 65, 81, 0.9) !important;
            }
            
            .swal-modern-cancel {
                background: rgba(75, 85, 99, 0.2) !important;
                color: #d1d5db !important;
                border-color: #4b5563 !important;
            }
            
            .swal-modern-cancel:hover {
                background: rgba(75, 85, 99, 0.3) !important;
                border-color: #6b7280 !important;
            }
        }
    `;
    document.head.appendChild(style);

    if (window.User && window.User.IsAuthenticated) {
        window.open(`/Buy/InitiatePayment?productId=${productId}`, '_blank');
    } else {
        Swal.fire({
            title: t('EnterEmailTitle'),
            text: t('EnterEmailReason'),
            input: 'email',
            inputPlaceholder: t('EnterEmailPlaceholder'),
            showCancelButton: true,
            showDenyButton: true,
            cancelButtonText: t('Cancel'),
            confirmButtonText: t('Submit'),
            denyButtonText: t('Login'),
            customClass: {
                popup: 'swal-modern-popup',
                title: 'swal-modern-title',
                htmlContainer: 'swal-modern-text',
                input: 'swal-modern-input',
                confirmButton: 'swal-modern-confirm',
                cancelButton: 'swal-modern-cancel',
                denyButton: 'swal-modern-deny'
            },
            buttonsStyling: false,
            allowOutsideClick: false,
            allowEscapeKey: true,
            focusConfirm: false,
            preConfirm: (email) => {
                if (!email) {
                    Swal.showValidationMessage(t('EmailRequired'));
                    return false;
                }
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    Swal.showValidationMessage(t('InvalidEmail'));
                    return false;
                }
                return email;
            }
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = `/Buy/InitiatePayment?productId=${productId}&email=${encodeURIComponent(result.value)}`;
            } else if (result.isDenied) {
                window.location.href = '/Login'; // Redirect to login page
            }
        });
    }
}