const input = document.getElementById("cityInput");
const btn = document.getElementById("searchBtn");
const result = document.getElementById("result");
const historyList = document.getElementById("historyList");

document.getElementById("date").textContent =
new Date().toLocaleString();

const WEATHER = {
  0:["Clear Sky","☀️"],
  1:["Mainly Clear","🌤️"],
  2:["Partly Cloudy","⛅"],
  3:["Overcast","☁️"],
  45:["Fog","🌫️"],
  61:["Rain","🌧️"],
  63:["Rain","🌧️"],
  65:["Heavy Rain","🌧️"],
  80:["Rain Showers","🌦️"],
  95:["Thunderstorm","⛈️"]
};

async function getWeather(cityName = null){

  const city = cityName || input.value.trim();

  if(city === "") return;

  result.innerHTML =
  "<p class='loading'>Loading weather...</p>";

  try{

    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );

    const geoData = await geoRes.json();

    if(!geoData.results){
      result.innerHTML =
      "<p>❌ City not found</p>";
      return;
    }

    const place = geoData.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m`
    );

    const weatherData = await weatherRes.json();

    const current = weatherData.current;

    const info =
    WEATHER[current.weather_code] ||
    ["Unknown","❓"];

    result.innerHTML = `
      <div class="big">
        ${info[1]} ${Math.round(current.temperature_2m)}°C
      </div>

      <div class="place">
        ${place.name}, ${place.country}
      </div>

      <div class="cond">
        ${info[0]}
      </div>

      <div class="extra">
        💧 Humidity:
        ${current.relative_humidity_2m}%
      </div>

      <div class="extra">
        🌬 Wind:
        ${current.wind_speed_10m} km/h
      </div>
    `;

    saveHistory(city);

    if(current.weather_code <= 3){
      document.body.style.background =
      "linear-gradient(135deg,#4facfe,#00f2fe)";
    }else{
      document.body.style.background =
      "linear-gradient(135deg,#616161,#9bc5c3)";
    }

  }catch(error){
    result.innerHTML =
    "<p>⚠️ Unable to fetch weather data.</p>";
  }
}

btn.addEventListener("click",()=>{
  getWeather();
});

input.addEventListener("keydown",(e)=>{
  if(e.key === "Enter"){
    getWeather();
  }
});

function saveHistory(city){

  let history =
  JSON.parse(localStorage.getItem("weatherHistory"))
  || [];

  if(!history.includes(city)){
    history.unshift(city);
  }

  history = history.slice(0,5);

  localStorage.setItem(
    "weatherHistory",
    JSON.stringify(history)
  );

  displayHistory();
}

function displayHistory(){

  const history =
  JSON.parse(localStorage.getItem("weatherHistory"))
  || [];

  historyList.innerHTML = "";

  history.forEach(city=>{
    const btn = document.createElement("button");
    btn.textContent = city;
    btn.onclick = ()=>getWeather(city);
    historyList.appendChild(btn);
  });
}

displayHistory();
