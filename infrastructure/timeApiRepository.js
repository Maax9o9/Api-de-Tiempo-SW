class TimeApiRepository {
    constructor() {
        // Use WorldTimeAPI (public, reliable) and map its response to our domain shape
        this.API_URL = 'https://worldtimeapi.org/api/timezone';
    }

    async getTimeByRegion(region) {
        // WorldTimeAPI expects a path like /api/timezone/America/Los_Angeles
        const url = `${this.API_URL}/${region}`;

        // Debug: print the URL being fetched so the developer can inspect network/404 issues
        console.log(`[TimeApiRepository] fetching URL: ${url}`);

        const response = await fetch(url, { method: 'GET' });

        if (!response.ok) {
            let errorText = `Error en la API: ${response.status} ${response.statusText}`;
            try {
                const errorData = await response.json();
                // worldtimeapi returns {error: "..."} on failure
                if (errorData && errorData.error) errorText = errorData.error;
            } catch (e) {
                // ignore non-json error body
            }
            console.warn(`[TimeApiRepository] API error for ${region}: ${errorText}`);
            throw new Error(errorText);
        }

        // Attempt to parse JSON; if parsing fails, return text wrapped
        // Log response status for quick verification in console
        console.log(`[TimeApiRepository] response for ${region}: ${response.status}`);

        // Map worldtimeapi fields to the shape expected by TimeZone
        const json = await response.json();
        const mapped = {
            datetime: json.datetime,
            timezone: json.timezone,
            timezone_offset: json.utc_offset || json.utcOffset || json.utc_offset,
            day_of_week: json.day_of_week,
            timestamp: json.unixtime || json.unixtime
        };

        return mapped;
    }
}

export default TimeApiRepository;