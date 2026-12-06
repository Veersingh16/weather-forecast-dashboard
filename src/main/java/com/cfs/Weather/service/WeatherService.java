package com.cfs.Weather.service;

import com.cfs.Weather.dto.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

@Service
public class WeatherService {
    @Value("${weather.api.key}")
    private String apiKey;


    @Value("${weather.api.url}")
    private String apiUrl;


    @Value("${weather.api.forecast.url}")
    private String apiForecastUrl;

    private RestTemplate template = new RestTemplate();

    public String test()
    {
        return "good";
    }
    public WeatherResponse getData(String city)
    {
        String url = apiUrl +"?key="+apiKey+"&q="+city+"";
            //http://api.weatherapi.com/v1/current.json?key=b2cfbe05b05d4c39a56103612261811&q=Agra

        Root response = template.getForObject(url, Root.class);
        WeatherResponse weatherResponse = new WeatherResponse();//obj of weather response

        weatherResponse.setCity(response.getLocation().name);
        weatherResponse.setRegion( response.getLocation().region);
        weatherResponse.setCountry(response.getLocation().country);
        String condition = response.getCurrent().getCondition().getText();
        weatherResponse.setCondition(condition);
        weatherResponse.setTemperature(response.getCurrent().getTemp_c());
      //{
        //    "city": "Bengaluru",
        //    "condition": "Smoky haze",
        //    "country": "India",
        //    "region": "Karnataka",
        //    "temperature": 23.7
        //}
        //


        return weatherResponse;
    }

    public WeatherForeCast getForecast(String city, int days)
    {
        WeatherForeCast weatherForeCast = new WeatherForeCast();
        WeatherResponse weatherResponse = getData(city);

        WeatherForeCast response = new WeatherForeCast();
        response.setWeatherResponse(weatherResponse);//for weather response


        List<DayTemp> dayList = new ArrayList<>();
        String url = apiForecastUrl +"?key="+apiKey+"&q="+city+"&days="+days;
        //http://api.weatherapi.com/v1/forecast.json?key=b2cfbe05b05d4c39a56103612261811&q=London&days=3

        Root apiResponse = template.getForObject(url, Root.class);
        Forecast forecast = apiResponse.getForecast();
        ArrayList<Forecastday> forecastday = forecast.getForecastday();
        for (Forecastday rs: forecastday)
        {
            DayTemp d=new DayTemp();
            d.setDate(rs.getDate());
            d.setMinTemp(rs.getDay().mintemp_c);
            d.setAvgTemp(rs.getDay().avgtemp_c);
            d.setMaxTemp(rs.getDay().maxtemp_c);
            dayList.add(d);
        }
        response.setDayTemp(dayList);
        return response;



    }


}
