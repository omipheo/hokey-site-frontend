import React, { useContext, useEffect, useState } from 'react';
import { Box, FormControl, MenuItem, Select, Typography } from '@mui/material';
import { LocationOn, Schedule } from '@mui/icons-material';
import { styled } from '@mui/system';
import ScoreDisplay from './ScoreDisplay';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { useEventSource } from '../../context/EventSource';
import { useSnackbar } from 'notistack';
import { DataContext } from '../../App';

const HeroSection = styled(Box)({
    position: 'relative',
    width: '100%',
    height: '300px', // Full screen height
    backgroundImage: 'url("/assets/images/bg-0.jfif")',
    backgroundSize: 'cover',
    backgroundPosition: 'bottom',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '30px',
    color: '#fff',
    // Overlay
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#000000C4', // The overlay color
        zIndex: 1,
    },
    // Ensures that the text remains above the overlay
    '& > *': {
        position: 'relative',
        zIndex: 2,
    },
});

const DetailSection = styled(Box)({
    position: 'absolute',
    bottom: 0,
    maxWidth: '1360px',
    backgroundColor: 'white',
    maxHeight: '88px',
    padding: '24px 16px',
    borderRadius: '4px',
    boxShadow: '0px 4px 4px 0px #0000001F',
    transform: 'translateY(50%)',
});

const api_url = process.env.REACT_APP_SERVER_URL;

const Hero = () => {
    const { enqueueSnackbar } = useSnackbar();
    const eventData = useEventSource();
    const { update } = useContext(DataContext);
    const [role, setRole] = useState(false);

    const [homeTeam, setHomeTeam] = useState({
        id: null,
        name: 'Team A',
        logo: '/assets/images/team-logo/default.png',
        goal: 0,
        shot: 0
    });
    const [visitTeam, setVisitTeam] = useState({
        id: null,
        name: 'Team B',
        logo: '/assets/images/team-logo/default.png',
        goal: 0,
        shot: 0
    });

    const [stadium, setStadium] = useState('Default Stadium');
    const [period, setPeriod] = useState('1st');
    const [date, setDate] = useState('2024-01-01');
    const [time, setTime] = useState('00:00');
    const [status, setStatus] = useState('active');
    const [gameId, setGameId] = useState(null);

    const fetchGameData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `games/current`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                if (response.data.length) {
                    const data = response.data[0];

                    setGameId(data['game_id']);

                    const homeTeam = {
                        id: data['home_team_id'],
                        name: data['home_team_name'],
                        logo: api_url + 'uploads' +  data['home_team_logo'],
                        goal: data['home_team_goals'],
                        shot: data['home_team_shots']
                    };
                    const visitTeam = {
                        id: data['visit_team_id'],
                        name: data['visit_team_name'],
                        logo: api_url + 'uploads' +  data['visit_team_logo'],
                        goal: data['visit_team_goals'],
                        shot: data['visit_team_shots']
                    };

                    setHomeTeam(homeTeam);
                    setVisitTeam(visitTeam);

                    setStadium(data['rink_name']);
                    setPeriod(data['game_period']);
                    setTime(data['game_time']);
                    setDate(data['game_date']);
                    setStatus(data['game_stats']);
                } else {
                    setGameId(null);

                    setHomeTeam({
                        id: null,
                        name: 'Team A',
                        logo: '/assets/images/team-logo/default.png',
                        goal: 0,
                        shot: 0
                    });
                    setVisitTeam({
                        id: null,
                        name: 'Team B',
                        logo: '/assets/images/team-logo/default.png',
                        goal: 0,
                        shot: 0
                    });

                    setPeriod('1st');
                    setStadium('Default Stadium');
                    setStatus('active');
                    setDate('2024-01-01');
                    setTime('00:00');
                }

            } else {
                console.log(response.statusText);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const sendNotify = async (status, period) => {
        try {
            const token = localStorage.getItem('token');

            const data = { gameId: gameId, status: status, period: period };

            const response = await axios.put(api_url + `games/update-status`, data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                enqueueSnackbar('Successfully Update Game Status', { variant: 'success' });
            }

        } catch (err) {
            enqueueSnackbar('Error Updating Game Status', { variant: 'error' });
        }
    }

    const handleStatusChange = (e) => {
        setStatus(e.target.value);
        sendNotify(e.target.value, period);
    }

    const handlePeriodChange = (e) => {
        setPeriod(e.target.value);
        sendNotify(status, e.target.value);
    }

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);
            const role = decodedToken.role;
            setRole(role === 'admin' || role === 'super');
        }

        fetchGameData();

        const intervalId = setInterval(fetchGameData, 300000);  //fetch game data every 5 mins

        return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
        const data = JSON.parse(eventData);

        if (data?.type === 'game update' || data?.type === 'event update') {
            fetchGameData();
        }
    }, [eventData]);

    useEffect(() => {
        fetchGameData();
    }, [update]);

    return (
        <HeroSection>
            <Typography variant="h2" sx={{ fontFamily: "Roboto", fontWeight: '600', fontSize: "40px", textTransform: "uppercase" }}>
                Live Dashboard
            </Typography>

            <ScoreDisplay
                homeTeam={homeTeam}
                visitTeam={visitTeam}
            />

            <DetailSection>
                <Box sx={{ display: 'flex', gap: '60px' }}>
                    <Box sx={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <Box
                            sx={{ display: 'flex', flexDirection: 'row', gap: '8px', alignItems: 'center' }}
                        >
                            <img
                                src={homeTeam.logo}
                                alt='team logo'
                                style={{ maxHeight: '36px', width: 'auto' }}
                            />
                            <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>{homeTeam.name}</Typography>
                        </Box>

                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#FF0100' }}>VS</Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: '8px', alignItems: 'center' }}>
                            <img
                                src={visitTeam.logo}
                                alt='team logo'
                                style={{ maxHeight: '36px', width: 'auto' }}
                            />
                            <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>{visitTeam.name}</Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', gap: '75px', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <LocationOn sx={{ width: '32px', height: '32px', color: '#BE1E2D' }} />
                            <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>{stadium}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <Schedule sx={{ width: '32px', height: '32px', color: '#000000' }} />
                            <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>{date.slice(5, 10).replace('-', '/')} {time}</Typography>
                        </Box>
                        <FormControl>
                            <Select
                                value={status}
                                onChange={handleStatusChange}
                                readOnly={!role}
                                sx={{
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        border: 'none',
                                    },
                                    '& .MuiInputBase-input': {
                                        padding: '4px 8px !important',
                                        display: 'flex',
                                        justifyContent: 'space-around'
                                    },
                                    '& .MuiSelect-icon': {
                                        display: 'none',
                                    },
                                }}
                            >
                                <MenuItem value="active">
                                    <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                        <Box sx={{ width: '16px', 'height': '16px', borderRadius: '99px', backgroundColor: '#94CF7A' }} />
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>Active</Typography>
                                    </Box>
                                </MenuItem>
                                <MenuItem value="not started">
                                    <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                        <Box sx={{ width: '16px', 'height': '16px', borderRadius: '99px', backgroundColor: '#FF0100' }} />
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>Not Started</Typography>
                                    </Box>
                                </MenuItem>
                                <MenuItem value="game over">
                                    <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                        <Box sx={{ width: '16px', 'height': '16px', borderRadius: '99px', backgroundColor: '#FFEE10' }} />
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>Game Over</Typography>
                                    </Box>
                                </MenuItem>
                            </Select>
                        </FormControl>

                        <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#07080A' }}>Period:</Typography>
                            <FormControl>
                                <Select
                                    value={period}
                                    onChange={handlePeriodChange}
                                    readOnly={!role}
                                    sx={{
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            border: 'none',
                                        },
                                        '& .MuiInputBase-input': {
                                            padding: '4px 8px !important',
                                            display: 'flex',
                                            justifyContent: 'space-around'
                                        },
                                        '& .MuiSelect-icon': {
                                            display: 'none',
                                        },
                                    }}
                                >
                                    <MenuItem value="1st">
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#FF0100' }}>1st</Typography>
                                    </MenuItem>
                                    <MenuItem value="2nd">
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#FF0100' }}>2nd</Typography>
                                    </MenuItem>
                                    <MenuItem value="3rd">
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#FF0100' }}>3rd</Typography>
                                    </MenuItem>
                                    <MenuItem value="overtime">
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '16px', lineHeight: '24px', color: '#FF0100' }}>Overtime</Typography>
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    </Box>
                </Box>
            </DetailSection>
        </HeroSection>
    );
};

export default Hero;
