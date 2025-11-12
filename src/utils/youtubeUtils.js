export const convertToEmbedLink = (shortUrl) => {
    if (!shortUrl)
        return;
    try {
        const url = new URL(shortUrl);
        const videoId = url.pathname.slice(1);
        const startTime = url.searchParams.get("t");
        let embedUrl = `https://www.youtube.com/embed/${videoId}`;

        if (startTime) {
            embedUrl += `?start=${startTime}`;
        }

        return embedUrl;
    } catch (err) {
        return;
    }
}