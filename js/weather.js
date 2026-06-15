async function getWeather(city){

    try{

        const response = await fetch(
            `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=id`
        );

        if(!response.ok){
            throw new Error("Kota tidak ditemukan");
        }

        return await response.json();

    }catch(error){
        throw error;
    }

}

async function getCityWeather(city){

    const response = await fetch(
        `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=id`
    );

    return await response.json();
}

async function getForecast(city) {

    const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=id`
    );

    if (!response.ok) {
        throw new Error("Forecast tidak ditemukan");
    }

    return await response.json();
}