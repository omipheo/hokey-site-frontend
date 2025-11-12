import { ArrowBackIos } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { styled } from '@mui/material/styles';
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';
import SprayChart from "../components/Common/SprayChart";
import CustomSelectComponent from "../components/Common/Select";

const BackButton = styled(Box)(({ theme }) => ({
    zIndex: 10,
    position: 'absolute',
    top: '-10px',
    left: '60px',
    display: 'flex',
    alignItems: 'center',
    '&:hover': {
        cursor: 'pointer',
    }
}));

const MidText = styled(Typography)(({ theme }) => ({
    zIndex: 9,
    position: 'absolute',
    top: '-10px',
    fontFamily: 'Roboto',
    fontWeight: '500',
    color: 'red',
    width: '100%',
    textAlign: 'center',
    textTransform: 'uppercase',
}));

const burlington_id = parseInt(process.env.REACT_APP_HOME_ID);
const api_url = process.env.REACT_APP_SERVER_URL;

const TeamDetails = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [events, setEvents] = useState([]);
    const [season, setSeason] = useState('');
    const [teamId, setTeamId] = useState(null);
    const [teamName, setTeamName] = useState('');
    const [eventFilter, setEventFilter] = useState('all');

    const eventFilters = [
        { value: 'all', label: 'All' },
        { value: 'goal', label: 'Goal' },
        { value: 'shot', label: 'Shots On Goal' },
        { value: 'chance', label: 'Scoring Chance' },
    ];

    const fetchTeamDetails = async (teamId, season) => {
        try {
            const token = localStorage.getItem('token');

            const query = season === 'all' ? '' : `&season=${season}`;

            const response = await axios.get(api_url + `teams/details?teamId=${teamId}` + query, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                console.log(response.data);
                setEvents(response.data);
            }
        } catch (err) {
            console.log(err);
        }
    }

    useEffect(() => {
        if (location.state) {
            const season = location.state?.season;
            const teamId = location.state?.teamId;
            const teamName = location.state?.teamName;

            setSeason(season);
            setTeamId(teamId);
            setTeamName(teamName);

            fetchTeamDetails(teamId, season);
        } else {
            navigate('/teams');
        }
    }, [location.state]);

    return (
        <Box sx={{ display: 'flex', position: 'relative', flexDirection: 'column', gap: '20px', padding: '30px 60px' }}>
            <BackButton onClick={(e) => { navigate('/teams') }}>
                <ArrowBackIos fontSize="small" />
                <Typography variant="p" sx={{ fontFamily: 'Roboto' }}>Back</Typography>
            </BackButton>
            <MidText>{teamName} Game Totals For {season ? season : 'All'} Season</MidText>

            <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Typography sx={{ fontFamily: 'Roboto' }}>Type:</Typography>
                <CustomSelectComponent value={eventFilter} options={eventFilters} handleChange={(e) => { setEventFilter(e.target.value) }} />
            </Box>

            <Box sx={{ backgroundColor: 'white', padding: '40px 140px', display: 'flex', justifyContent: 'center' }}>
                <SprayChart
                    data={eventFilter === 'all' ? events : events.filter((item) => item['event_type'] === eventFilter)}
                    direction="row"
                    team={{ id: teamId, name: teamName }}
                />
            </Box>
        </Box>
    )
}

export default TeamDetails;