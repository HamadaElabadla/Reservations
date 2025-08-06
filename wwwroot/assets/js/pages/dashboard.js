/*! dashboard.js | Bulkit | CSS Ninja */

/* ==========================================================================
Dashboard core JS file 
========================================================================== */

$(document).ready(function ($) {

    "use strict";

    //Mobile menu toggle
    if ($('.nav-toggle').length) {
        $('.nav-toggle').on("click", function () {
            $(this).toggleClass('is-active');
            $(this).siblings('.nav-menu').toggleClass('is-active');
        })
    }

    //Main menu icon behaviour and push sidebar
    $('.side-icon').on("click", function () {
        var $this = $(this);

        // If clicking the currently active icon
        if ($this.hasClass('is-active')) {
            // Close everything
            $('.side-icon').removeClass('is-active');
            $('.menu-wrapper .icon-box-toggle').removeClass('active');
            $('.child-menu').removeClass('is-sidebar-translated');
            $('.dashboard-nav, #dashboard-wrapper').removeClass('is-pushed');
            $('.reader-switch label').removeClass('is-disabled');
        } else {
            // Open the clicked menu
            $('.side-icon.is-active').removeClass('is-active');
            $this.addClass('is-active');
            $('.menu-wrapper .icon-box-toggle').addClass('active');
            $('.child-menu').addClass('is-sidebar-translated');
            $('.dashboard-nav, #dashboard-wrapper').addClass('is-pushed');
            $('.reader-switch label').addClass('is-disabled');

            // Activate the corresponding menu
            var menu_id = $this.attr('data-child-menu');
            $('.sidebar-menu.is-active').removeClass('is-active');
            $("#" + menu_id).addClass('is-active');
        }
    });

    // Close menu when clicking outside
    $(document).on('click', function (e) {
        if (!$(e.target).closest('.child-menu, .side-icon').length) {
            $('.side-icon').removeClass('is-active');
            $('.menu-wrapper .icon-box-toggle').removeClass('active');
            $('.child-menu').removeClass('is-sidebar-translated');
            $('.dashboard-nav, #dashboard-wrapper').removeClass('is-pushed');
            $('.reader-switch label').removeClass('is-disabled');
        }
    });

    // Prevent closing when clicking inside menu
    $('.child-menu').on('click', function (e) {
        e.stopPropagation();
    });

    // Keep existing menu-wrapper handler for X button
    $('.menu-wrapper').on("click", function (e) {
        e.stopPropagation();
        $('.side-icon').removeClass('is-active');
        $(this).find('.icon-box-toggle').removeClass('active');
        $('.child-menu').removeClass('is-sidebar-translated');
        $('.dashboard-nav, #dashboard-wrapper').removeClass('is-pushed');
        $('.reader-switch label').removeClass('is-disabled');
    });

    $('.icon-box-toggle').bind('click', function (e) {
        $(this).toggleClass('active');
        e.preventDefault();
    });

    //Sidebar menu submenu transitions
    $(".sidebar-menu > li.have-children a.parent-link").on("click", function (i) {
        i.preventDefault();
        if (!$(this).parent().hasClass("active")) {
            $(".sidebar-menu li ul").slideUp();
            $(this).next().slideToggle();
            $(".sidebar-menu li").removeClass("active");
            $(this).parent().addClass("active");
        }
        else {
            $(this).next().slideToggle();
            $(".sidebar-menu li").removeClass("active");
        }
    });

    //Reader mode (only for mobile)
    $('#reader-mode-toggle').on("click", function () {
        $('body').toggleClass('reader-mode');
    })

    //Navigation Tabs
    $('.navigation-tabs ul li').on("click", function () {
        var tab_id = $(this).attr('data-tab');

        $(this).siblings('li').removeClass('is-active');
        $(this).closest('.navigation-tabs').children('.navtab-content').removeClass('is-active');

        $(this).addClass('is-active');
        $("#" + tab_id).addClass('is-active');
    })

    //Ripple effect
    if ($('.ripple').length) {
        (function (window, $) {

            $(function () {

                $('.ripple').on('click', function (event) {
                    event.preventDefault();

                    var $div = $('<div/>'),
                        btnOffset = $(this).offset(),
                        xPos = event.pageX - btnOffset.left,
                        yPos = event.pageY - btnOffset.top;

                    $div.addClass('ripple-effect');
                    var $ripple = $(".ripple-effect");

                    $ripple.css("height", $(this).height());
                    $ripple.css("width", $(this).height());
                    $div
                        .css({
                            top: yPos - ($ripple.height() / 2),
                            left: xPos - ($ripple.width() / 2),
                            background: $(this).data("ripple-color")
                        })
                        .appendTo($(this));

                    window.setTimeout(function () {
                        $div.remove();
                    }, 2000);
                });

            });

        })(window, jQuery);
    }

    //Custom quickview initialization with data attributes
    if ($('.custom-quickview').length) {
        var quickID;
        $('.quickview-trigger').on("click", function () {
            quickID = $(this).attr('data-quickview');
            $('#' + quickID).addClass('is-active');
        })
        $('.quickview-close').on("click", function () {
            quickID = $(this).attr('data-quickview');
            $('#' + quickID).removeClass('is-active');
        })
    }

    //Accordion initialization
    var $accor = $('.accordion');
    $accor.each(function () {
        $(this).toggleClass('ui-accordion ui-widget ui-helper-reset');
        $(this).find('h3').addClass('ui-accordion-header ui-helper-reset ui-state-default ui-accordion-icons ui-corner-all');
        $(this).find('div').addClass('ui-accordion-content ui-helper-reset ui-widget-content ui-corner-bottom');
        $(this).find("div").hide();
    });
    var $trigger = $accor.find('h3');
    $trigger.on('click', function (e) {
        var location = $(this).parent();
        if ($(this).next().is(':hidden')) {
            var $triggerloc = $('h3', location);
            $triggerloc.removeClass('ui-accordion-header-active ui-state-active ui-corner-top').next().slideUp(300);
            $triggerloc.find('span').removeClass('ui-accordion-icon-active');
            $(this).find('span').addClass('ui-accordion-icon-active');
            $(this).addClass('ui-accordion-header-active ui-state-active ui-corner-top').next().slideDown(300);
        }
        e.preventDefault();
    });
    $(".toggle-container").hide();
    $('.trigger, .trigger.opened').on('click', function (a) {
        $(this).toggleClass('active');
        a.preventDefault();
    });
    $(".trigger").on('click', function () {
        $(this).next(".toggle-container").slideToggle(300);
    });
    $(".trigger.opened").addClass("active").next(".toggle-container").show();

    //Adding the styled checkbox styles
    $(":checkbox").addClass('styled-checkbox');

    //Initialize tooltips
    if ($('[data-toggle="tooltip"]').length) {
        $('[data-toggle="tooltip"]').ggtooltip();
    }

    //Initialize popovers
    if ($('[data-toggle="popover"]').length) {
        // code to initialize popovers
        $('[data-toggle="popover"]').ggpopover();
    }

    //Busy switch behaviour
    $('#busySwitch').on('click', function () {
        $('.main-menu-avatar + .dot').toggleClass('is-busy');
        //Launch activation notification
        if ($(this).is(":checked")) {
            iziToast.show({
                theme: 'dark',
                backgroundColor: '#eda514',
                titleColor: '#fff',
                messageColor: '#fff',
                icon: 'fa fa-close',
                title: 'Notification',
                message: 'You are now in <b>Busy mode</b>',
                position: 'topCenter',
                transitionIn: 'flipInX',
                transitionOut: 'flipOutX',
                progressBarColor: '#444F60',
                image: 'https://place-hold.it/250x250',
                imageWidth: 70,
                layout: 2,
                onClosing: function () {
                    console.info('onClosing');
                },
                onClosed: function (instance, toast, closedBy) {
                    console.info('Closed | closedBy: ' + closedBy);
                },
                iconColor: '#fff'
            });
            //Launch deactivation notification    
        } else {
            iziToast.show({
                theme: 'dark',
                backgroundColor: '#00b289',
                titleColor: '#fff',
                messageColor: '#fff',
                icon: 'fa fa-check',
                title: 'Notification',
                message: 'You are now <b>Available</b>',
                position: 'topCenter',
                transitionIn: 'flipInX',
                transitionOut: 'flipOutX',
                progressBarColor: '#444F60',
                image: 'https://place-hold.it/250x250',
                imageWidth: 70,
                layout: 2,
                onClosing: function () {
                    console.info('onClosing');
                },
                onClosed: function (instance, toast, closedBy) {
                    console.info('Closed | closedBy: ' + closedBy);
                },
                iconColor: '#fff'
            });
        }
    })

    //Complete task fab button
    $('.fab-btn.complete').on('click', function () {
        $(this).toggleClass('is-active');
        $(this).find('.completed').toggleClass('gelatine');
    })

    //Social Fab menu
    $('.social-fab-trigger').on('click', function () {
        if ($(this).children('.plus-toggle').hasClass('is-active')) {
            $(this).find('.plus-toggle').removeClass('is-active');
            $(this).closest('.social-fab').toggleClass('is-open');
        } else {
            $(this).find('.plus-toggle').addClass('is-active');
            $(this).closest('.social-fab').toggleClass('is-open');
        }
    })

    //Like button
    $('.fab-btn.like').on('click', function () {
        $(this).toggleClass('is-active');
        $(this).find('.liked').toggleClass('gelatine');
    })

    //Profile Fab menu
    $('#profile-fab-trigger').on('click', function () {
        if ($(this).children('.icon-box-toggle').hasClass('is-active')) {
            $(this).children('.icon-box-toggle').removeClass('is-active');
            $('.profile-fab').toggleClass('is-open');
        } else {
            $(this).children('.icon-box-toggle').addClass('is-active');
            $('.profile-fab').toggleClass('is-open');
        }
    })
    //Close fab on menu click
    $('#show-details, #show-team, #show-notifications').on('click', function () {
        $('.profile-fab').removeClass('is-open');
        $('.pop-fab .icon-box-toggle').removeClass('active');
    })
    //Edit profile toggle
    $('.edit-trigger').on('click', function () {
        $('#profile-view').toggleClass('is-hidden');
        $('#edit-view').toggleClass('is-hidden');
    })

    //Navigation for profile sections
    $('#show-details').on('click', function () {
        $('#profile-notifications, #profile-team').addClass('is-hidden');
        $('#profile-details').removeClass('is-hidden');
    })
    $('#show-team').on('click', function () {
        $('#profile-notifications, #profile-details').addClass('is-hidden');
        $('#profile-team').removeClass('is-hidden');
    })
    $('#show-notifications').on('click', function () {
        $('#profile-details, #profile-team').addClass('is-hidden');
        $('#profile-notifications').removeClass('is-hidden');
    })

    //Pop Dropdowns
    $('.drop-pop').on('click', function (event) {
        event.stopPropagation();
        $('.drop-wrapper').hide();
        $(this).children('.drop-wrapper').toggle();
    })
    //Close pop dropdowns on click outside
    $(window).on('click', function (event) {
        if (!$(event.target).find('.drop-wrapper').length) {
            if ($('.drop-wrapper').is(":visible")) {
                $('.drop-wrapper').hide();
            }
        }
    });

    //FAB
    $('.profile-trigger').on('click', function () {
        $('.main-menu-avatar, .dot').toggleClass('vanish');
        if ($('.js-hamburger').hasClass('is-active')) {
            $('.js-hamburger').removeClass('is-active');
            $('body').removeClass('is-fixed');
        } else {
            $('.js-hamburger').addClass('is-active');
            //wait 700ms before adding the fixed class to the body to prevent unpleasant effects
            setTimeout(function () {
                $('body').addClass('is-fixed');
            }, 700);
        }
    });

    //Fake chat messages simulation
    $('#chat-input').on('keypress', function (e) {
        var key = e.which;
        if (key == 13)  // the enter key code
        {
            //Post new chat message
            var text =
            {
                message: $('#chat-input').val(),
                idd: $('#chatBoxEmpId').val()
            }
            var saveData = $.ajax({
                type: 'POST',
                url: "/Admin/EmployessMessages/ChatPost",
                data: text,
                dataType: "text",
                success: function () { },
                error: function () { alert("Something went wrong") }
            });
            $('#message-container').append('<div class="chat-message to"><div class="bubble-wrapper"><div class="timestamp">' + new Date().getTime() + '</div><div class="chat-bubble">' + text.message + '</div></div><img class="gelatine" src="/assets/images/avatars/helen.jpg" alt=""></div>');

            //prevents the keypress event to trigger a line jump
            //return false;
        }
    });

    //Media card background images
    if ($('.media-card-image').length) {
        $(".media-card-image").each(function () {
            var mediaCardImage = $(this).attr('data-background');
            if (mediaCardImage !== undefined) {
                $(this).css('background-image', 'url(' + mediaCardImage + ')');
            }
        }
        )
    }

});