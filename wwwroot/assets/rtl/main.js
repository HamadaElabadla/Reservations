// JavaScript source code
//Basic slick carousel (testimonials)
if ($('.testimonials').length) {
    $('.testimonials').slick({
        rtl: true,
    });
}

//Vertical slick carousel (vertical testimonials)
if ($('.vertical-testimonials').length) {
    $('.vertical-testimonials').slick({
        rtl: true,


    });
}

//Flat slick carousel
if ($('.flat-testimonials').length) {
    $('.flat-testimonials').slick({
        rtl: true,
    });
}

//Image slick carousel
if ($('.image-carousel').length) {
    $('.image-carousel').slick({
        rtl: true,
    });
}

//Single image slick carousel
if ($('.single-image-carousel').length) {
    $('.single-image-carousel').slick({
        infinite: true,
        autoplay: true,
        autoplaySpeed: 3000,
        rtl: true,
        dots: true,
        arrows: false,
    });
}

//Multiple images slick carousel
if ($('.multiple-image-carousel').length) {
    $('.multiple-image-carousel').slick({
        rtl: true,
    });
}

