package com.cfs.Weather.Controller;

import com.cfs.Weather.dto.WeatherForeCast;
import com.cfs.Weather.dto.WeatherResponse;
import com.cfs.Weather.service.WeatherService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@CrossOrigin
@RestController
@RequestMapping("/weather")
public class Controller {

    @Autowired
    private  WeatherService service;

    @GetMapping("/{city}")
    public String  getWeatherData(@PathVariable String city)
    {
        return service.test();
    }

    @GetMapping("/my/{city}")
    public WeatherResponse getWeather(@PathVariable String city)
    {
        return service.getData(city);
    }

    @GetMapping("/forecast")
    public WeatherForeCast getForecast(@RequestParam String city, @RequestParam int days)
    {
        return service.getForecast(city,days);
    }

}
