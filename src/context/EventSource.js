import { createContext, useContext, useEffect, useState } from 'react';

const api_url = process.env.REACT_APP_SERVER_URL;
const EventSourceContext = createContext(null);

export const EventSourceProvider = ({ children }) => {
    const [eventData, setEventData] = useState(null);

    useEffect(() => {
        // Create a new EventSource instance
        const eventSource = new EventSource(api_url + 'connect');
        let fetchTimeout;

        // Listen for messages from the server
        eventSource.onmessage = (event) => {
            if (fetchTimeout) {
                clearTimeout(fetchTimeout);
            }

            fetchTimeout = setTimeout(() => {
                setEventData(event.data); // Update eventData on receiving a message
            }, 500);
        };

        // Cleanup function to close the EventSource
        return () => {
            eventSource.close();
            if (fetchTimeout) {
                clearTimeout(fetchTimeout);
            }
        };
    }, []);

    return (
        <EventSourceContext.Provider value={eventData}>
            {children}
        </EventSourceContext.Provider>
    );
};

// Custom hook to access the EventSourceContext
export const useEventSource = () => {
    return useContext(EventSourceContext);
};
