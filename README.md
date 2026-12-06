# Weather Forecast Dashboard

A full-stack weather forecasting web application built with **Java 21**, **Spring Boot**, and **Vanilla JavaScript**, featuring multi-day temperature trend charts, custom SVG weather icons, and real-time city search.

## Tech Stack
- **Backend:** Java 21, Spring Boot, Spring Web (REST API), Maven
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Custom SVG Icons
- **External API:** WeatherAPI (`current.json` & `forecast.json`)

## Setup & Local Execution
1. Clone the repository:
   ```bash
   git clone https://github.com/Veersingh16/weather-forecast-dashboard.git
   cd weather-forecast-dashboard
   ```
2. Create `src/main/resources/application-secret.properties` and add your WeatherAPI key:
   ```properties
   weather.api.key=YOUR_WEATHERAPI_KEY
   ```
3. Run `WeatherApplication.java` and open `http://localhost:8080` in your browser.
