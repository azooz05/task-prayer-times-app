const form = document.getElementById("prayer-form");
const cityInput = document.getElementById("city-input");
const countryInput = document.getElementById("country-input");

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const city = cityInput.value.trim();
  const country = countryInput.value.trim();

  if (!city || !country) {
    return;
  }

  console.log(city, country);
  getPrayerTimes(city, country);
});

function timeToMinutes(timeStr) {
  const cleanTime = timeStr.split(" ")[0]; // لإزالة أي إضافات مثل (+03)
  const [hours, minutes] = cleanTime.split(":").map(Number);
  return hours * 60 + minutes;
}

// دالة لتحديد الفترة الحالية والصلاة التالية
function determineCurrentAndNextPrayer(timings) {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // تحويل مواقيت الصلاة إلى دقائق
  const fajr = timeToMinutes(timings.Fajr);
  const sunrise = timeToMinutes(timings.Sunrise);
  const dhuhr = timeToMinutes(timings.Dhuhr);
  const asr = timeToMinutes(timings.Asr);
  const maghrib = timeToMinutes(timings.Maghrib);
  const isha = timeToMinutes(timings.Isha);

  let currentPeriod = "";
  let nextPrayerName = "";
  let nextPrayerTime = "";

  if (currentMinutes >= fajr && currentMinutes < sunrise) {
    currentPeriod = "الفجر";
    nextPrayerName = "الشروق";
    nextPrayerTime = timings.Sunrise;
  } else if (currentMinutes >= sunrise && currentMinutes < dhuhr) {
    currentPeriod = "الضحى (الشروق)";
    nextPrayerName = "الظهر";
    nextPrayerTime = timings.Dhuhr;
  } else if (currentMinutes >= dhuhr && currentMinutes < asr) {
    currentPeriod = "الظهر";
    nextPrayerName = "العصر";
    nextPrayerTime = timings.Asr;
  } else if (currentMinutes >= asr && currentMinutes < maghrib) {
    currentPeriod = "العصر";
    nextPrayerName = "المغرب";
    nextPrayerTime = timings.Maghrib;
  } else if (currentMinutes >= maghrib && currentMinutes < isha) {
    currentPeriod = "المغرب";
    nextPrayerName = "العشاء";
    nextPrayerTime = timings.Isha;
  } else {
    currentPeriod = "العشاء";
    nextPrayerName = "الفجر";
    nextPrayerTime = timings.Fajr;
  }

  return {
    current: currentPeriod,
    nextName: nextPrayerName,
    nextTime: nextPrayerTime.split(" ")[0]
  };
}

const loadingState = document.getElementById("loading-state");
const errorState = document.getElementById("error-state");
const errorMessage = document.getElementById("error-message");
const resultContainer = document.getElementById("result-container");

async function getPrayerTimes(city, country) {
  // 1. نبدأ الطلب: نُظهر "جاري تحميل البيانات..." ونخفي الباقي
  loadingState.textContent = "جاري تحميل البيانات...";
  loadingState.classList.remove("hidden");
  errorState.classList.add("hidden");

  const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=4`;

  try {
    const response = await fetch(url);
    const result = await response.json();
    loadingState.classList.add("hidden");

    if (!response.ok || result.code !== 200 || !result.data) {
      errorMessage.textContent = "البيانات غير صحيحة أو المدينة غير موجودة، حاول مرة أخرى.";
      errorState.classList.remove("hidden");
      resultContainer.classList.remove("hidden");
      return;
    }

    renderPrayerTimes(result.data, city, country);
    resultContainer.classList.remove("hidden");

  } catch (error) {
    loadingState.classList.add("hidden");
    errorMessage.textContent = "حدث خطأ في الاتصال، تأكد من الإنترنت وأعد المحاولة.";
    errorState.classList.remove("hidden");
  }
}


  // تنسيق الوقت 12 بدل 24
  const formatTime = (time) => {
    if(!time){
      return "00:00";
      }
    let [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // Convert to 12-hour format
    return `${hours}:${minutes < 10 ? "0" + minutes : minutes} ${period}`; 
    
    
    }


    
function renderPrayerTimes(data, city, country) {
  const timings = data.timings;
  document.getElementById("location-name").textContent = `${city} , ${country}` ;
  document.getElementById("hijri-date").textContent =
   ` ${data.date.hijri.day} ${data.date.hijri.month.ar} ${data.date.hijri.year} هـ`;
  document.getElementById("gregorian-date").textContent = data.date.gregorian.date;
  document.getElementById("timezone-info").textContent = data.meta.timezone;

  document.getElementById("time-fajr").textContent = formatTime(timings.Fajr);
  document.getElementById("time-sunrise").textContent =formatTime( timings.Sunrise);
  document.getElementById("time-dhuhr").textContent = formatTime(timings.Dhuhr);
  document.getElementById("time-asr").textContent = formatTime(timings.Asr);
  document.getElementById("time-maghrib").textContent = formatTime(timings.Maghrib);
  document.getElementById("time-isha").textContent = formatTime(timings.Isha);
  const prayerStatus = determineCurrentAndNextPrayer(data.timings);
  document.getElementById("current-period").textContent = prayerStatus.current;
  document.getElementById("next-prayer").textContent = `${prayerStatus.nextName}`;
  console.log(data)
}