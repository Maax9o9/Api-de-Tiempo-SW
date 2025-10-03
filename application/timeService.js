import TimeZone from "../domain/timeZone.js";

class TimeService {
    constructor(repository) {
        this.repository = repository;
    }

    async fetchTime(region) {
        const rawData = await this.repository.getTimeByRegion(region);
        
        return new TimeZone(rawData);
    }
}

export default TimeService;