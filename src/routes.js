import Dashboard from "./pages/Dashboard";
import Players from "./pages/Players";
import GameSheet from "./pages/GameSheet";
import Goalies from "./pages/Goalies";
import Teams from "./pages/Teams";
import Games from "./pages/Games";
import Settings from "./pages/Settings";
import GameDetails from "./pages/GameDetails";
import PlayerDetails from "./pages/PlayerDetails";
import GoalieDetails from "./pages/GoalieDetails";
import TeamDetails from "./pages/TeamDetails";
import Video from "./pages/Video";
import VideoDetails from "./pages/VideoDetails";
import EventLists from "./pages/EventLists";
import Events from "./pages/Events";

const routes = [
    {
        name: "dashboard",
        route: "/",
        key: "dashboard",
        component: <Dashboard />
    },
    {
        name: "players",
        route: "/players",
        key: "player",
        component: <Players />
    },
    {
        name: 'player details',
        route: '/players/details',
        key: 'player details',
        component: <PlayerDetails />
    },
    {
        name: "goalies",
        route: "/goalies",
        key: "goalies",
        component: <Goalies />
    },
    {
        name: "goalie details",
        route: "/goalies/details",
        key: "goalie details",
        component: <GoalieDetails />
    },
    {
        name: "teams",
        route: "/teams",
        key: "teams",
        component: <Teams />
    },
    {
        name: "team details",
        route: "/teams/details",
        key: "team details",
        component: <TeamDetails />
    },
    {
        name: "schedule",
        route: "/schedule",
        key: "schedule",
        component: <Games />
    },
    {
        name: "game details",
        route: "/schedule/details",
        key: "game details",
        component: <GameDetails />
    },
    {
        name: "video",
        route: "/video",
        key: "video",
        component: <Video />
    },
    {
        name: "video details",
        route: "/video/details",
        key: "video details",
        component: <VideoDetails />
    },
    {
        name: "event lists",
        route: "/list",
        key: "event lists",
        component: <EventLists />
    },
    {
        name: "events",
        route: "/list/events",
        key: "events",
        component: <Events />
    },
    {
        name: "gamesheet",
        route: "/gamesheet",
        key: "gamesheet",
        component: <GameSheet />
    },
    {
        name: "settings",
        route: "/settings",
        key: "settings",
        component: <Settings />
    }
];

export default routes;