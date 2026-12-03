export function buildWeatherHistoryPayload(readings) {
    return {
        readings: readings.map((reading) => ({
            city: reading.city?.name,
            countryCode: reading.city?.country?.countryCode,
            recordedAt: reading.updatedOn,
            temperature: reading.temp,
            conditions: reading.description,
        })),
    };
}

export async function requestWeatherHistorySummary(readings, signal) {
    if (readings.length === 0) {
        throw new Error('Save a weather reading before requesting a summary.');
    }

    // Send only the weather fields needed to generate the summary.
    const response = await fetch('/api/weather-history-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildWeatherHistoryPayload(readings)),
    });

    if (!response.ok) {
        throw new Error('Could not generate a weather history summary.');
    }

    const { summary } = await response.json();

    // Treat an empty answer as a failure so the page can show an error.
    if (typeof summary !== 'string' || !summary.trim()) {
        throw new Error('The weather history summary was empty.');
    }

    return summary.trim();
}