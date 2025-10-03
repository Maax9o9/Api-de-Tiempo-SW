class TimeZone {
    constructor(data) {
        if (!data.timezone || !data.datetime) {
            throw new Error("Datos de zona horaria incompletos.");
        }
        this.datetime = data.datetime;
        this.timezone = data.timezone;
        this.timezoneOffset = data.timezone_offset;
        this.dayOfWeek = data.day_of_week;
        this.timestamp = data.timestamp;
    }
}

export default TimeZone;