import { Box, Button, Grid2, IconButton, TextField, Typography } from '@mui/material';
import { Add, Remove } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useContext, useEffect, useMemo, useState } from 'react';
import CustomTable from '../components/Common/Table';
import CustomCard from '../components/Common/Card';
import SprayChart from '../components/Common/SprayChart';
import EventDialog from '../components/Common/EventDialog';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import CustomSelectComponent from '../components/Common/Select';
import { useEventSource } from '../context/EventSource';
import { useSnackbar } from 'notistack';
import { DataContext } from '../App';

const EventButton = styled(Button)({
    fontFamily: 'Roboto',
    color: '#07080A',
    backgroundColor: 'white',
    boxShadow: '0px 4px 4px 0px #0000001F',
    padding: '24px',
    minWidth: '200px',
    fontSize: '24px'
});

const teamFilters = [
    { value: 'all', label: 'All' },
    { value: 'A', label: 'Team A' },
    { value: 'B', label: 'Team B' },
];

const eventFilters = [
    { value: 'all', label: 'All' },
    { value: 'goal', label: 'Goal' },
    { value: 'shot', label: 'Shots On Goal' },
    { value: 'chance', label: 'Scoring Chance' },
    { value: 'turnover', label: 'Turnover' },
    { value: 'faceoff', label: 'Faceoff' },
    { value: 'penalty', label: 'Penalty' },
];

const api_url = process.env.REACT_APP_SERVER_URL;

const Dashboard = () => {
    const { enqueueSnackbar } = useSnackbar();
    const eventData = useEventSource();
    const { update } = useContext(DataContext);
    const [role, setRole] = useState(false);
    const [gameId, setGameId] = useState(null);
    const [homeTeam, setHomeTeam] = useState({ id: null, name: 'Team A', logo: '/assets/images/team-logo/default.png' });
    const [visitTeam, setVisitTeam] = useState({ id: null, name: 'Team B', logo: '/assets/images/team-logo/default.png' });
    const [events, setEvents] = useState([]);

    const [teamFilter, setTeamFilter] = useState('all');
    const [eventFilter, setEventFilter] = useState('all');
    const [eventType, setEventType] = useState(null);
    const [open, setOpen] = useState(false);
    const [refresh, setRefresh] = useState(false);
    const [defensive, setDefensive] = useState({
        dumpLose: 0,
        failure: 0,
        passOut: 0,
        carryOut: 0,
        dumpRecover: 0,
    });
    const [offensiveEntry, setOffensiveEntry] = useState({
        carryIn: 0,
        dumpIn: 0,
        passIn: 0,
    });
    const [offensivePossession, setOffensivePossession] = useState({
        singleTouch: 0,
        multiTouch: 0,
    });
    const [faceoff, setFaceoff] = useState(0);

    const filteredData = useMemo(() => {
        return events.filter(event => {
            if (eventFilter === 'all') {
                return true;
            } else if (eventFilter === 'chance') {
                return event['event_type'] === 'goal' || event['event_type'] === 'chance';
            } else if (eventFilter === 'shot') {
                return event['event_type'] === 'goal' || event['event_type'] === 'shot';
            } else {
                return event['event_type'] === eventFilter;
            }
        }).filter(event => teamFilter === 'all' || event['team_id'] === teamFilter);
    }, [events, eventFilter, teamFilter]);

    const handleEvent = (eventType) => {
        setEventType(eventType);
        setOpen(true);
    }

    const handleClose = () => {
        setOpen(false);
    }

    const handleRefresh = () => {
        setRefresh(prev => !prev);
    }

    const fetchGameData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `games/current`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                const data = response.data[0];

                setGameId(data['game_id']);

                const homeTeam = {
                    id: data['home_team_id'],
                    name: data['home_team_name'],
                    logo: api_url + 'uploads' + data['home_team_logo']
                };
                const visitTeam = {
                    id: data['visit_team_id'],
                    name: data['visit_team_name'],
                    logo: api_url + 'uploads' + data['visit_team_logo']
                };

                setHomeTeam(homeTeam);
                setVisitTeam(visitTeam);

                // Team Filter Label Change
                teamFilters[1].label = homeTeam.name;
                teamFilters[1].value = homeTeam.id;
                teamFilters[2].label = visitTeam.name;
                teamFilters[2].value = visitTeam.id;

                setDefensive({
                    failure: data['failure'],
                    dumpLose: data['dump_lose'],
                    passOut: data['pass_out'],
                    carryOut: data['carry_out'],
                    dumpRecover: data['dump_recover'],
                });

                setOffensiveEntry({
                    carryIn: data['carry_in'],
                    dumpIn: data['dump_in'],
                    passIn: data['pass_in'],
                });

                setOffensivePossession({
                    singleTouch: data['single_touch'],
                    multiTouch: data['multi_touch'],
                });

                const faceoffWin = data['game_place'] === 'home' ? data['home_team_faceoff'] : data['visit_team_faceoff'];
                const total = data['home_team_faceoff'] + data['visit_team_faceoff'];

                setFaceoff(total === 0 ? 0 : (faceoffWin / total * 100).toFixed(2));

            } else {
                console.log(response.statusText);
            }

        } catch (err) {
            console.log(err);
        }
    }

    const fetchEventData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `events?gameId=${gameId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setEvents(response.data);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const handleTeamFilter = (event) => {
        setTeamFilter(event.target.value);
    }

    const handleEventFilter = (event) => {
        setEventFilter(event.target.value);
    }

    const handleDefensiveChange = (event) => {
        let { name, value } = event.target;

        if (value === '' || parseInt(value) < 0) {
            value = 0;
        }

        setDefensive({
            ...defensive,
            [name]: parseInt(value),
        });

        updateGameDetails(name, value);
    }

    const handleEntryChange = (event) => {
        let { name, value } = event.target;

        if (value === '' || parseInt(value) < 0) {
            value = 0;
        }

        setOffensiveEntry({
            ...defensive,
            [name]: parseInt(value),
        });

        updateGameDetails(name, value);
    }

    const handlePossessionChange = (event) => {
        let { name, value } = event.target;

        if (value === '' || parseInt(value) < 0) {
            value = 0;
        }

        setOffensivePossession({
            ...defensive,
            [name]: parseInt(value),
        });

        updateGameDetails(name, value);
    }

    const handleDefensiveClick = (key, inc) => {
        let newValue = defensive[key] + inc;

        if (parseInt(newValue) < 0) {
            newValue = 0;
        }

        setDefensive({
            ...defensive,
            [key]: newValue
        });

        updateGameDetails(key, newValue);
    }

    const handleEntryClick = (key, inc) => {
        let newValue = offensiveEntry[key] + inc;

        if (parseInt(newValue) < 0) {
            newValue = 0;
        }

        setOffensiveEntry({
            ...offensiveEntry,
            [key]: newValue
        });

        updateGameDetails(key, newValue);
    }

    const handlePossessionClick = (key, inc) => {
        let newValue = offensivePossession[key] + inc;

        if (parseInt(newValue) < 0) {
            newValue = 0;
        }

        setOffensivePossession({
            ...offensivePossession,
            [key]: newValue
        });

        updateGameDetails(key, newValue);
    }

    const updateGameDetails = async (key, value) => {

        let gameData = {
            gameId: gameId,
            failure: defensive.failure ? defensive.failure : 0,
            dumpLose: defensive.dumpLose ? defensive.dumpLose : 0,
            passOut: defensive.passOut ? defensive.passOut : 0,
            carryOut: defensive.carryOut ? defensive.carryOut : 0,
            dumpRecover: defensive.dumpRecover ? defensive.dumpRecover : 0,
            carryIn: offensiveEntry.carryIn ? offensiveEntry.carryIn : 0,
            dumpIn: offensiveEntry.dumpIn ? offensiveEntry.dumpIn : 0,
            passIn: offensiveEntry.passIn ? offensiveEntry.passIn : 0,
            singleTouch: offensivePossession.singleTouch ? offensivePossession.singleTouch : 0,
            multiTouch: offensivePossession.multiTouch ? offensivePossession.multiTouch : 0,
            update: true
        };

        gameData = {
            ...gameData,
            [key]: value ? value : 0
        };

        try {
            const token = localStorage.getItem('token');

            const response = await axios.put(api_url + `games/update-details`, gameData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                enqueueSnackbar('Successfully Update Game Details', { variant: 'success' });
            }

        } catch (err) {
            enqueueSnackbar('Error Updating Live Dashboard Game', { variant: 'error' });
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);
            const role = decodedToken.role;
            setRole(role === 'admin' || role === 'super');
        }

        fetchGameData();
    }, []);

    useEffect(() => {
        if (gameId) {
            fetchEventData();
        }
    }, [gameId]);

    useEffect(() => {
        const data = JSON.parse(eventData);

        if (data?.type === 'game update' || data?.type === 'game stats update') {
            fetchGameData();
        } else if (data?.type === 'event update') {
            fetchGameData();
            fetchEventData();
        }
    }, [eventData]);

    useEffect(() => {
        fetchGameData();
        fetchEventData();
    }, [refresh, update]);

    return (
        <>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
                <Box sx={{ display: role ? 'flex' : 'none', justifyContent: 'space-between', order: 1 }}>
                    <EventButton onClick={() => handleEvent('shot')}>Shots On Goal</EventButton>
                    <EventButton onClick={() => handleEvent('chance')}>Scoring Chance</EventButton>
                    <EventButton onClick={() => handleEvent('goal')}>Goal</EventButton>
                    <EventButton onClick={() => handleEvent('turnover')}>Turnover</EventButton>
                    <EventButton onClick={() => handleEvent('faceoff')}>Faceoff</EventButton>
                    <EventButton onClick={() => handleEvent('penalty')}>Penalty</EventButton>
                </Box>
                <Box sx={{ order: role ? 3 : 2 }}>
                    <Box sx={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '12px' }}>
                        <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <Typography sx={{ fontFamily: 'Roboto' }}>Team:</Typography>
                            <CustomSelectComponent value={teamFilter} options={teamFilters} handleChange={handleTeamFilter} />
                        </Box>
                        <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <Typography sx={{ fontFamily: 'Roboto' }}>Event:</Typography>
                            <CustomSelectComponent value={eventFilter} options={eventFilters} handleChange={handleEventFilter} />
                        </Box>
                    </Box>
                    <CustomTable
                        data={filteredData}
                        homeTeam={homeTeam}
                        visitTeam={visitTeam}
                        handleRefresh={handleRefresh}
                    />
                </Box>
                <Grid2 container spacing={2} sx={{ order: role ? 2 : 3 }}>
                    <Grid2 size={1.25}>
                        <CustomCard title="Faceoff Win %">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '100%' }}>
                                <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '32px' }} >{faceoff}%</Typography>
                            </Box>
                        </CustomCard>
                    </Grid2>
                    <Grid2 size={5.25}>
                        <CustomCard title="Defensive Zone Exit">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '100%' }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Failure (icing)</Typography>
                                    {role && <>
                                        <TextField
                                            name="failure"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={defensive.failure}
                                            onChange={handleDefensiveChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleDefensiveClick('failure', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleDefensiveClick('failure', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{defensive.failure}</Typography>
                                    }
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Dump & Lose</Typography>
                                    {role && <>
                                        <TextField
                                            name="dumpLose"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={defensive.dumpLose}
                                            onChange={handleDefensiveChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleDefensiveClick('dumpLose', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleDefensiveClick('dumpLose', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{defensive.dumpLose}</Typography>
                                    }
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Pass Out</Typography>
                                    {role && <>
                                        <TextField
                                            name="passOut"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={defensive.passOut}
                                            onChange={handleDefensiveChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleDefensiveClick('passOut', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleDefensiveClick('passOut', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{defensive.passOut}</Typography>
                                    }
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Carry Out</Typography>
                                    {role && <>
                                        <TextField
                                            name="carryOut"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={defensive.carryOut}
                                            onChange={handleDefensiveChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleDefensiveClick('carryOut', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleDefensiveClick('carryOut', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{defensive.carryOut}</Typography>
                                    }
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Dump & Recover</Typography>
                                    {role && <>
                                        <TextField
                                            name="dumpRecover"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={defensive.dumpRecover}
                                            onChange={handleDefensiveChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleDefensiveClick('dumpRecover', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleDefensiveClick('dumpRecover', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{defensive.dumpRecover}</Typography>
                                    }
                                </Box>
                            </Box>
                        </CustomCard>
                    </Grid2>
                    <Grid2 size={3.25}>
                        <CustomCard title="Offensive Zone Entry">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '100%' }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Carry In</Typography>
                                    {role && <>
                                        <TextField
                                            name="carryIn"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={offensiveEntry.carryIn}
                                            onChange={handleEntryChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleEntryClick('carryIn', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleEntryClick('carryIn', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{offensiveEntry.carryIn}</Typography>
                                    }
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Dump In</Typography>
                                    {role && <>
                                        <TextField
                                            name="dumpIn"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={offensiveEntry.dumpIn}
                                            onChange={handleEntryChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleEntryClick('dumpIn', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleEntryClick('dumpIn', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{offensiveEntry.dumpIn}</Typography>
                                    }
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Pass In</Typography>
                                    {role && <>
                                        <TextField
                                            name="passIn"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={offensiveEntry.passIn}
                                            onChange={handleEntryChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handleEntryClick('passIn', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handleEntryClick('passIn', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{offensiveEntry.passIn}</Typography>
                                    }
                                </Box>
                            </Box>
                        </CustomCard>
                    </Grid2>
                    <Grid2 size={2.25}>
                        <CustomCard title="Offensive Zone Possession">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '100%' }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Single Touch</Typography>
                                    {role && <>
                                        <TextField
                                            name="singleTouch"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={offensivePossession.singleTouch}
                                            onChange={handlePossessionChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handlePossessionClick('singleTouch', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handlePossessionClick('singleTouch', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{offensivePossession.singleTouch}</Typography>
                                    }
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', width: '120px', textAlign: 'center' }}>
                                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '14px' }}>Multi Touch</Typography>
                                    {role && <>
                                        <TextField
                                            name="multiTouch"
                                            type="number"
                                            variant="standard"
                                            inputProps={{ style: { textAlign: 'center' } }}
                                            value={offensivePossession.multiTouch}
                                            onChange={handlePossessionChange}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                                            <IconButton aria-label='plus' onClick={() => handlePossessionClick('multiTouch', 1)}>
                                                <Add />
                                            </IconButton>
                                            <IconButton aria-label='minus' onClick={() => handlePossessionClick('multiTouch', -1)}>
                                                <Remove />
                                            </IconButton>
                                        </Box>
                                    </>}
                                    {!role &&
                                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '24px', marginTop: '16px' }} >{offensivePossession.multiTouch}</Typography>
                                    }
                                </Box>
                            </Box>
                        </CustomCard>
                    </Grid2>
                </Grid2>
                <Box sx={{ order: 4, backgroundColor: 'white', padding: '40px 140px', display: 'flex', justifyContent: 'space-between' }}>
                    <SprayChart
                        team={homeTeam}
                        data={filteredData}
                    />
                    <SprayChart
                        team={visitTeam}
                        data={filteredData}
                    />
                </Box>
            </Box>
            <EventDialog
                open={open}
                handleClose={handleClose}
                event={eventType}
                gameId={gameId}
                homeTeam={homeTeam}
                visitTeam={visitTeam}
                handleRefresh={handleRefresh}
            />
        </>
    )
};

export default Dashboard;