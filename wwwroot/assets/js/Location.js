(async function () {
    const savedCountry = localStorage.getItem("userCountry") || sessionStorage.getItem("userCountry");
    const locationBlocked = localStorage.getItem("locationBlocked");

    let country = savedCountry || "Unknown";

    if (!savedCountry && !locationBlocked) {
        try {
            const position = await new Promise((resolve, reject) =>
                navigator.geolocation.getCurrentPosition(resolve, reject)
            );

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`);
            const data = await response.json();

            country = data.address.country || "Unknown";

            try {
                localStorage.setItem("userCountry", country);
            } catch {
                sessionStorage.setItem("userCountry", country);
            }
        } catch (error) {
            console.warn("User denied or closed location request. Won't ask again.");
            localStorage.setItem("locationBlocked", "true");
        }
    }

    const countryNameElement = document.getElementById("countryName");
    if (countryNameElement) {
        if (country === "Saudi Arabia") {
            countryNameElement.style.display = "block";
            countryNameElement.style.fontSize = "16px";
            countryNameElement.style.color = "#333";
            countryNameElement.style.marginBottom = "10px";
        } else {
            countryNameElement.style.display = "none";
        }
    }
    // Ensure countryPricesMonth and countryPricesYear are defined in the global scope or passed to the script
    const info = window.countryPricesMonth ? window.countryPricesMonth[country] : null;
    const infoYear = window.countryPricesYear ? window.countryPricesYear[country] : null;

    const monthPriceUSD = document.getElementById("price-amount-month");
    const monthPriceLocal = document.getElementById("price-amount-month-local");
    const yearPriceUSD = document.getElementById("price-amount-year");
    const yearPriceLocal = document.getElementById("price-amount-year-local");

    if (info && infoYear) {
        monthPriceUSD.innerText = info.PriceInUSD;
        monthPriceUSD.style.fontWeight = "bold";
        monthPriceUSD.style.color = "#7f00ff";

        monthPriceLocal.innerText = `${info.PriceLocal} ${info.Currency}`;
        monthPriceLocal.style.fontSize = "14px";
        monthPriceLocal.style.color = "#7f00ff";

        yearPriceUSD.innerText = infoYear.PriceInUSD;
        yearPriceUSD.style.fontWeight = "bold";
        yearPriceUSD.style.color = "#7f00ff";

        yearPriceLocal.innerText = `${infoYear.PriceLocal} ${infoYear.Currency}`;
        yearPriceLocal.style.fontSize = "14px";
        yearPriceLocal.style.color = "#7f00ff";
    } else {
        monthPriceUSD.innerText = 46;
        monthPriceUSD.style.fontWeight = "bold";
        monthPriceUSD.style.color = "#7f00ff";

        yearPriceUSD.innerText = 455;
        yearPriceUSD.style.fontWeight = "bold";
        yearPriceUSD.style.color = "#7f00ff";

        monthPriceLocal.innerText = "170 ريال"
        monthPriceLocal.style.fontSize = "14px";
        monthPriceLocal.style.color = "#7f00ff";

        yearPriceLocal.innerText = "1682 ريال";
        yearPriceLocal.style.fontSize = "14px";
        yearPriceLocal.style.color = "#7f00ff";
    }
})();