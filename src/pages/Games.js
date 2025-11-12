import React, { useContext, useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Typography, Box, Menu, MenuItem, Dialog, DialogTitle, DialogContent, Button, DialogActions, ToggleButtonGroup, ToggleButton, Grid2, TextField, Tabs, Tab, Tooltip, DialogContentText } from '@mui/material';
import { Add, AnalyticsOutlined, Edit, EditOutlined, ScreenShareOutlined, StopScreenShareOutlined } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import dayjs from 'dayjs';
import AddButton from '../components/Common/Button';
import { TimePicker } from '@mui/x-date-pickers';
import CustomSelectComponent from '../components/Common/Select';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { DataContext } from '../App';

const StyledTableHead = styled(TableHead)(({ theme }) => ({
    '& .MuiTableCell-head': {
        backgroundColor: 'white',
        borderBottom: '1px solid #D4D4D4',
        fontFamily: 'Roboto, sans-serif',
        fontWeight: '500',
        fontSize: '16px',
        lineHeight: '24px',
        '&:first-of-type': {
            borderTopLeftRadius: '4px',
        },
        '&:last-of-type': {
            borderTopRightRadius: '4px',
        },
    },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    borderBottom: '1px solid #D4D4D4',
    fontFamily: 'Roboto, sans-serif',
    fontSize: '15px',
    lineHeight: '24px',
    padding: '8px 16px',
}));

const StyledTableRow = styled(TableRow)(({ theme, index }) => ({
    backgroundColor: index % 2 === 0 ? '#F5F5F5' : 'white',
}));

const SelectButton = styled(ToggleButton)({
    fontFamily: 'Roboto',
    color: '#07080A',
    border: "none",
    borderRadius: '4px !important',
    backgroundColor: 'white',
    boxShadow: '0px 4px 4px 0px #0000001F',
    padding: '6px 12px',
    minWidth: '120px',
    fontSize: '16px',
    textTransform: 'none',
});

const Text = styled(Typography)({
    fontFamily: 'Roboto',
    color: '#07080A',
    fontSize: '16px',
});

const timeConvert = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;

    const min = String(minutes).padStart(2, '0');
    const sec = String(seconds).padStart(2, '0');

    return `${min}:${sec}`;
}

const column = ['Date', 'Time', 'Game Type', 'Duration', 'Status', 'Visiting Team', 'Home Team', 'Score', 'Location', 'Goalie', 'Actions'];
const fields = ['game_date', 'game_time', 'game_type'];
const burlington_id = process.env.REACT_APP_HOME_ID;
const api_url = process.env.REACT_APP_SERVER_URL;

const types = [
    { value: 'regular', label: 'Regular' },
    { value: 'playoff', label: 'Playoff' },
    { value: 'tournament', label: 'Tournament' },
    { value: 'exhibition', label: 'Exhibition' },
]

const filterTypes = [
    { value: 'all', label: 'All' },
    { value: 'regular', label: 'Regular' },
    { value: 'playoff', label: 'Playoff' },
    { value: 'tournament', label: 'Tournament' },
    { value: 'exhibition', label: 'Exhibition' },
]

const filterLocations = [
    { value: 'all', label: 'All' },
    { value: 'visit', label: 'Visit' },
    { value: 'home', label: 'Home' },
]


const Games = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { refreshUpdate } = useContext(DataContext);
    const [role, setRole] = useState(false);
    const [data, setData] = useState([]);
    const [teams, setTeams] = useState([]);
    const [players, setPlayers] = useState([]);
    const [rinks, setRinks] = useState([]);
    const [goalies, setGoalies] = useState([]);

    const [filterType, setFilterType] = useState('all');
    const [filterLocation, setFilterLocation] = useState('all');

    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);

    const [alertOpen, setAlertOpen] = useState(false);
    const [liveGame, setLiveGame] = useState(null);
    const [liveData, setLiveData] = useState({ id: null, flg: false });

    const [gameId, setGameId] = useState(null);
    const [time, setTime] = useState(null);
    const [date, setDate] = useState(null);
    const [minutes, setMinutes] = useState(0);
    const [seconds, setSeconds] = useState(0);
    const [type, setType] = useState('');
    const [teamId, setTeamId] = useState(null);
    const [place, setPlace] = useState('home');
    const [rinkId, setRinkId] = useState(null);
    const [goalieId, setGoalieId] = useState(null);
    const [roster, setRoster] = useState([]);
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `games`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setData(response.data);

                const liveGame = response.data.find(game => game['dashboard'] === 1);
                setLiveGame(liveGame);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const handleEdit = (e, row) => {
        const teamId = [row['home_team_id'], row['visit_team_id']].find(item => item !== parseInt(burlington_id));

        setGameId(row['game_id']);
        setDate(row['game_date']);
        setTime(row['game_time']);
        setMinutes(Math.floor(row['game_duration'] / 60));
        setSeconds(row['game_duration'] % 60);
        setType(row['type']);
        setTeamId(teamId);
        setPlace(row['game_place']);
        setRinkId(row['rink_id']);
        setGoalieId(row['goalie_id']);
        setRoster(row['players'] ? JSON.parse(row['players']) : []);
        setEditOpen(true);
    };

    const handleDetails = (e, row) => {
        const homeTeam = {
            id: row['home_team_id'],
            name: row['home_team_name'],
            logo: api_url + 'uploads' + row['home_team_logo']
        };
        const visitTeam = {
            id: row['visit_team_id'],
            name: row['visit_team_name'],
            logo: api_url + 'uploads' + row['visit_team_logo']
        };

        navigate('/schedule/details', { state: { gameId: row['game_id'], homeTeam: homeTeam, visitTeam: visitTeam } });
    }

    const handleClickOpen = () => {
        setOpen(true);
    }

    const handleClose = () => {
        setDate(null);
        setTime(null);
        setType('');
        setTeamId(null);
        setPlace('home');
        setRinkId(null);
        setGoalieId(null);
        setRoster([]);
        setRinks([]);
        setGoalies([]);
        setGameId(null);
        setOpen(false);
        setEditOpen(false);
    }

    const handleAlertClose = () => {
        setAlertOpen(false);
    }

    const handleTypeSelection = (e, newValue) => {
        if (newValue !== null) {
            setType(newValue);
        }
    }

    const handleTeamSelection = (e, newValue) => {
        if (newValue !== null) {
            setTeamId(newValue);
        }
    }

    const handlePlaceSelection = (e, newValue) => {
        if (newValue !== null) {
            setPlace(newValue);
        }
    }

    const handleRinkSelection = (e, newValue) => {
        if (newValue !== null) {
            setRinkId(newValue);
        }
    }

    const handleGoalieSelection = (e, newValue) => {
        if (newValue === 'new') {
            navigate('/goalies', { state: { openModal: true } });
        } else if (newValue !== null) {
            setGoalieId(newValue);
        }
    }

    const addGame = async (gameData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.post(api_url + `games/add`, gameData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData();
                
                enqueueSnackbar('New Game Inserted Successfully!', { variant: 'success' });
            }

        } catch (err) {
            enqueueSnackbar('Error Inserting New Game', { variant: 'error' });
        }
    }

    const handleAddGame = () => {
        let valid = true;

        if (date === null) {
            valid = false;
            setError('Date is required');
        } else if (time === null) {
            valid = false;
            setError('Time is rerquired');
        } else if (type === '') {
            valid = false;
            setError('Type is required');
        } else if (teamId === null) {
            valid = false;
            setError('Opposing Team is required');
        } else if (place === '') {
            valid = false;
            setError('Select Home or Visit');
        } else if (rinkId === null) {
            valid = false;
            setError('Location is required');
        } else if (goalieId === null) {
            valid = false;
            setError('Goalie is required');
        } else if (roster.length === 0) {
            valid = false;
            setError('Player is required');
        }

        if (valid) {
            const gameData = {
                date: date,
                time: time,
                type: type,
                homeTeam: place === 'home' ? burlington_id : teamId,
                visitTeam: place === 'home' ? teamId : burlington_id,
                place: place,
                location: rinkId,
                goalie: goalieId,
                players: roster,
            };

            addGame(gameData);

            handleClose();
        }
    }

    const saveGame = async (gameData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.put(api_url + `games/update`, gameData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData();
                
                enqueueSnackbar('Game Updated Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Updating Game', { variant: 'error' });
        }
    }

    const handleSaveGame = () => {
        let valid = true;

        if (date === null) {
            valid = false;
            setError('Date is required');
        } else if (time === null) {
            valid = false;
            setError('Time is rerquired');
        } else if (type === '') {
            valid = false;
            setError('Type is required');
        } else if (teamId === null) {
            valid = false;
            setError('Opposing Team is required');
        } else if (place === '') {
            valid = false;
            setError('Select Home or Visit');
        } else if (rinkId === null) {
            valid = false;
            setError('Location is required');
        } else if (goalieId === null) {
            valid = false;
            setError('Goalie is required');
        } else if (roster.length === 0) {
            valid = false;
            setError('Player is required');
        }

        if (valid) {
            const gameData = {
                gameId: gameId,
                date: date,
                time: time,
                duration: parseInt(minutes) * 60 + parseInt(seconds),
                type: type,
                homeTeam: place === 'home' ? burlington_id : teamId,
                visitTeam: place === 'home' ? teamId : burlington_id,
                place: place,
                location: rinkId,
                goalie: goalieId,
                players: roster,
            };

            saveGame(gameData);

            handleClose();
        }
    }

    const handleTimeChange = (newValue) => {
        setTime(`${newValue.$H}:${newValue.$m}`);
    };

    const handleDateChange = (newValue) => {
        setDate(`${newValue.$y}-${newValue.$M + 1}-${newValue.$D}`);
    }

    const handleRoster = (event, newRoster) => {
        if (newRoster.includes("new")) {
            navigate('/players', { state: { openModal: true } });
        }
        setRoster(newRoster);
    }

    const setDashboardGame = async (liveData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.put(api_url + `games/dashboard`, liveData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData();

                refreshUpdate();
                
                const message = liveData.flg ? 'Live Dashboard Game Activated!' : 'Live Dashboard Game Deactivated!';
                enqueueSnackbar(message, { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Updating Live Dashboard Game', { variant: 'error' });
        }
    }

    const handleDashboardGame = (event, gameId, flg) => {
        const liveData = {
            id: gameId,
            flg: flg
        };
        setLiveData(liveData);

        if (flg && liveGame) {
            setAlertOpen(true);
        } else {
            setDashboardGame(liveData);
        }
    }

    const handleAlertYes = () => {
        setDashboardGame(liveData);
        handleAlertClose();
    }

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);
            const role = decodedToken.role;
            setRole(role === 'admin' || role === 'super');
        }

        const fetchPlayerData = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await axios.get(api_url + `players/list?teamId=${burlington_id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 200) {
                    const players = [];
                    response.data.forEach((item) => {
                        players.push({ id: item['player_id'], name: item['player_name'], number: item['jersey_number'] });
                    });

                    setPlayers(players);
                }
            } catch (err) {
                console.log(err);
            }
        }

        const fetchTeamData = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await axios.get(api_url + `teams/list`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 200) {
                    const teams = [];
                    response.data.forEach((item) => {
                        teams.push({ id: item.team_id, name: item.team_name, logo: item.team_logo_url });
                    });

                    setTeams(teams);
                }
            } catch (err) {
                console.log(err);
            }
        }

        fetchData();
        fetchTeamData();
        fetchPlayerData();
    }, []);

    useEffect(() => {
        const fetchRinkData = async () => {
            try {
                const token = localStorage.getItem('token');

                const id = place === 'home' ? burlington_id : teamId;

                const response = await axios.get(api_url + `rinks?team=${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const data = response.data;

                if (data.success) {
                    const rinks = [];
                    data.data.forEach((item) => {
                        rinks.push({ id: item.rink_id, name: item.rink_name });
                    });

                    setRinks(rinks);
                } else {
                    console.log(response);
                }

            } catch (err) {
                console.log('error');
            }
        }

        const fetchGoalieData = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await axios.get(api_url + `goalies/team?team=${burlington_id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const data = response.data;

                if (data.success) {
                    const goalies = [];
                    data.data.forEach((item) => {
                        goalies.push({ id: item.goalie_id, name: item.goalie_name, number: item.jersey_number });
                    });

                    setGoalies(goalies);
                } else {
                    console.log(response);
                }

            } catch (err) {
                console.log('error');
            }
        }

        if (teamId !== null && place !== null) {
            fetchRinkData();
        }

        fetchGoalieData();
    }, [teamId, place]);

    return (
        <Box sx={{ minHeight: '250px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
                    <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Typography sx={{ fontFamily: 'Roboto' }}>Type:</Typography>
                        <CustomSelectComponent
                            value={filterType}
                            options={filterTypes}
                            handleChange={(e) => setFilterType(e.target.value)}
                        />
                    </Box>
                    <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Typography sx={{ fontFamily: 'Roboto' }}>Location:</Typography>
                        <CustomSelectComponent
                            value={filterLocation}
                            options={filterLocations}
                            handleChange={(e) => setFilterLocation(e.target.value)}
                        />
                    </Box>
                </Box>
                {role && <AddButton onClick={handleClickOpen}>
                    <Add sx={{ marginRight: '8px' }} />
                    Add a game
                </AddButton>}
            </Box>

            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                <Table>
                    <StyledTableHead>
                        <TableRow>
                            {column.map((column, index) => (
                                <StyledTableCell key={index} sx={{ padding: '16px 16px' }}>{column}</StyledTableCell>
                            ))}
                        </TableRow>
                    </StyledTableHead>
                    <TableBody>
                        {data
                            .filter(item => filterType === 'all' || item['type'] === filterType)
                            .filter(item => filterLocation === 'all' || item['game_place'] === filterLocation)
                            .length === 0 &&
                            <StyledTableRow index={0}>
                                <StyledTableCell colSpan={14} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the list</StyledTableCell>
                            </StyledTableRow>
                        }
                        {data
                            .filter(item => filterType === 'all' || item['type'] === filterType)
                            .filter(item => filterLocation === 'all' || item['game_place'] === filterLocation)
                            .map((row, rowIndex) => (
                                <StyledTableRow key={row.id || rowIndex} index={rowIndex}>
                                    {fields.map((column, colIndex) => (
                                        <StyledTableCell
                                            key={colIndex}
                                        >{row[column]}</StyledTableCell>
                                    ))}
                                    <StyledTableCell>
                                        {timeConvert(row['game_duration'])}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {row['game_stats'] === 'active' &&
                                            <Box sx={{ width: '16px', 'height': '16px', borderRadius: '99px', backgroundColor: '#94CF7A' }} />
                                        }
                                        {row['game_stats'] === 'not started' &&
                                            <Box sx={{ width: '16px', 'height': '16px', borderRadius: '99px', backgroundColor: '#FF0100' }} />
                                        }
                                        {row['game_stats'] === 'game over' &&
                                            <Box sx={{ width: '16px', 'height': '16px', borderRadius: '99px', backgroundColor: '#FFEE10' }} />
                                        }
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <img
                                                style={{ width: 'auto', height: '32px' }}
                                                src={api_url + 'uploads' + row['visit_team_logo']}
                                                alt='team logo'
                                            />
                                            &nbsp;
                                            {row['visit_team_name']} ({row['visit_team_goals']})
                                        </Box>
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <img
                                                style={{ width: 'auto', height: '32px' }}
                                                src={api_url + 'uploads' + row['home_team_logo']}
                                                alt='team logo'
                                            />
                                            &nbsp;
                                            {row['home_team_name']} ({row['home_team_goals']})
                                        </Box>
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {row['visit_team_goals']} - {row['home_team_goals']}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {row['rink_name']}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {/*{row['jersey_number']} - */}{row['goalie_name']}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {role && <>{row['dashboard'] ?
                                            <Tooltip title='REMOVE from LIVE' placement='top'>
                                                <IconButton
                                                    onClick={(e) => handleDashboardGame(e, row['game_id'], false)}
                                                >
                                                    <StopScreenShareOutlined />
                                                </IconButton>
                                            </Tooltip> :
                                            <Tooltip title='SET to LIVE' placement='top'>
                                                <IconButton
                                                    onClick={(e) => handleDashboardGame(e, row['game_id'], true)}
                                                >
                                                    <ScreenShareOutlined />
                                                </IconButton>
                                            </Tooltip>
                                        }</>}
                                        <Tooltip title='Details' placement='top'>
                                            <IconButton
                                                onClick={(e) => handleDetails(e, row)}
                                            >
                                                <AnalyticsOutlined />
                                            </IconButton>
                                        </Tooltip>
                                        {role && <Tooltip title='Edit' placement='top'>
                                            <IconButton
                                                onClick={(e) => handleEdit(e, row)}
                                            >
                                                <EditOutlined />
                                            </IconButton>
                                        </Tooltip>}
                                    </StyledTableCell>
                                </StyledTableRow>
                            ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={handleClose} fullWidth maxWidth='md'>
                <DialogTitle>Add New Game</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <Box sx={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
                            <DatePicker
                                label='Game Date'
                                value={date}
                                onChange={(newValue) => setDate(dayjs(newValue))}
                                sx={{ width: '100%' }}
                            />
                            <TimePicker
                                label='Game Time'
                                value={time}
                                onChange={(newValue) => setTime(dayjs(newValue, "HH:mm"))}
                                sx={{ width: '100%' }}
                            />
                        </Box>
                    </LocalizationProvider>

                    <Text variant='h3'>Game Type</Text>
                    <ToggleButtonGroup
                        value={type}
                        exclusive
                        onChange={handleTypeSelection}
                        aria-label="game type select"
                        sx={{ display: 'flex', gap: '40px' }}
                    >
                        {
                            types.map((item, index) => (
                                <SelectButton value={item.value} aria-label={item.value} key={index}>
                                    {item.label}
                                </SelectButton>
                            ))
                        }
                    </ToggleButtonGroup>

                    <Text variant='h3'>Opposing Team</Text>
                    <ToggleButtonGroup
                        value={teamId}
                        exclusive
                        onChange={handleTeamSelection}
                        aria-label="team select"
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(3, 1fr)' }}
                    >
                        {teams
                            .filter(team => team.id !== parseInt(burlington_id))
                            .map((team, index) => (
                                <SelectButton value={team.id} aria-label={team.name} key={'team' + index}>
                                    <img
                                        style={{ width: 'auto', height: '32px' }}
                                        src={api_url + 'uploads' + team.logo}
                                        alt='team logo'
                                    />
                                    &nbsp;
                                    {team.name}
                                </SelectButton>
                            ))
                        }
                    </ToggleButtonGroup>

                    <Text variant='h3'>Home or Visit</Text>
                    <ToggleButtonGroup
                        value={place}
                        exclusive
                        onChange={handlePlaceSelection}
                        aria-label="game place select"
                        sx={{ display: 'flex', gap: '40px' }}
                    >
                        <SelectButton value="home" aria-label="home">
                            Home
                        </SelectButton>
                        <SelectButton value="visit" aria-label="visit">
                            Visit
                        </SelectButton>
                    </ToggleButtonGroup>

                    <Text variant='h3'>Location</Text>
                    <ToggleButtonGroup
                        value={rinkId}
                        exclusive
                        onChange={handleRinkSelection}
                        aria-label="rink select"
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(3, 1fr)' }}
                    >
                        {rinks.map((rink, index) => (
                            <SelectButton value={rink.id} aria-label={rink.name} key={'rink' + index}>
                                {rink.name}
                            </SelectButton>
                        ))}
                    </ToggleButtonGroup>

                    <Text variant='h3'>Goalie</Text>
                    <ToggleButtonGroup
                        value={goalieId}
                        exclusive
                        onChange={handleGoalieSelection}
                        aria-label="goalie select"
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(4, 1fr)' }}
                    >
                        {goalies.map((goalie, index) => (
                            <SelectButton value={goalie.id} aria-label={goalie.name} key={'goalie' + index}>
                                {goalie.number} - {goalie.name}
                            </SelectButton>
                        ))}
                        <SelectButton value='new'> Add a Goalie </SelectButton>
                    </ToggleButtonGroup>

                    <Text variant='h3'>Player</Text>
                    <ToggleButtonGroup
                        value={roster}
                        onChange={handleRoster}
                        aria-label='player select'
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(4, 1fr)' }}
                    >
                        {players.map((player, index) => (
                            <SelectButton value={player.id} aria-label={player.name} key={index}>
                                {player.number} - {player.name}
                            </SelectButton>
                        ))}
                        <SelectButton value='new'> Add a Player </SelectButton>
                    </ToggleButtonGroup>

                    <Text variant='p' color='error'>{error}</Text>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleAddGame}>Add</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={editOpen} onClose={handleClose} fullWidth maxWidth='md'>
                <DialogTitle>Edit Game</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Typography variant='p' color='error' sx={{ fontFamily: 'Roboto' }}>{error}</Typography>

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <Box sx={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
                            <DatePicker
                                label='Game Date'
                                value={dayjs(date)}
                                onChange={handleDateChange}
                                sx={{ width: '100%' }}
                            />

                            <TimePicker
                                label='Game Time'
                                value={time ? dayjs(time, "HH:mm") : null}
                                onChange={handleTimeChange}
                                sx={{ width: '100%' }}
                            />
                        </Box>
                    </LocalizationProvider>

                    <Text variant='h3'>Game Duration</Text>
                    <Box sx={{ display: 'flex', gap: '20px' }}>
                        <TextField
                            label='Minutes'
                            value={minutes}
                            onChange={(e) => setMinutes(e.target.value)}
                        />
                        <TextField
                            label='Seconds'
                            value={seconds}
                            onChange={(e) => setSeconds(e.target.value)}
                        />
                    </Box>

                    <Text variant='h3'>Game Type</Text>
                    <ToggleButtonGroup
                        value={type}
                        exclusive
                        onChange={handleTypeSelection}
                        aria-label="game type select"
                        sx={{ display: 'flex', gap: '40px' }}
                    >
                        {
                            types.map((item, index) => (
                                <SelectButton value={item.value} aria-label={item.value} key={'types' + index}>
                                    {item.label}
                                </SelectButton>
                            ))
                        }
                    </ToggleButtonGroup>

                    <Text variant='h3'>Opposing Team</Text>
                    <ToggleButtonGroup
                        value={teamId}
                        exclusive
                        onChange={handleTeamSelection}
                        aria-label="team select"
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(3, 1fr)' }}
                    >
                        {teams
                            .filter(team => team.id !== parseInt(burlington_id))
                            .map((team, index) => (
                                <SelectButton value={team.id} aria-label={team.name} key={'team' + index}>
                                    <img
                                        style={{ width: 'auto', height: '32px' }}
                                        src={api_url + 'uploads' + team.logo}
                                        alt='team logo'
                                    />
                                    &nbsp;
                                    {team.name}
                                </SelectButton>
                            ))}
                    </ToggleButtonGroup>

                    <Text variant='h3'>Home or Visit</Text>
                    <ToggleButtonGroup
                        value={place}
                        exclusive
                        onChange={handlePlaceSelection}
                        aria-label="game place select"
                        sx={{ display: 'flex', gap: '40px' }}
                    >
                        <SelectButton value="home" aria-label="home">
                            Home
                        </SelectButton>
                        <SelectButton value="visit" aria-label="visit">
                            Visit
                        </SelectButton>
                    </ToggleButtonGroup>

                    <Text variant='h3'>Location</Text>
                    <ToggleButtonGroup
                        value={rinkId}
                        exclusive
                        onChange={handleRinkSelection}
                        aria-label="rink select"
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(3, 1fr)' }}
                    >
                        {rinks.map((rink, index) => (
                            <SelectButton value={rink.id} aria-label={rink.name} key={'rink' + index}>
                                {rink.name}
                            </SelectButton>
                        ))}
                    </ToggleButtonGroup>

                    <Text variant='h3'>Goalie</Text>
                    <ToggleButtonGroup
                        value={goalieId}
                        exclusive
                        onChange={handleGoalieSelection}
                        aria-label="goalie select"
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(4, 1fr)' }}
                    >
                        {goalies.map((goalie, index) => (
                            <SelectButton value={goalie.id} aria-label={goalie.name} key={'goalie' + index}>
                                {goalie.number} - {goalie.name}
                            </SelectButton>
                        ))}
                        <SelectButton value="new"> Add a Goalie </SelectButton>
                    </ToggleButtonGroup>

                    <Text variant='h3'>Player</Text>
                    <ToggleButtonGroup
                        value={roster}
                        onChange={handleRoster}
                        aria-label='player select'
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(4, 1fr)' }}
                    >
                        {players.map((player, index) => (
                            <SelectButton value={player.id} aria-label={player.name} key={index}>
                                {player.number} - {player.name}
                            </SelectButton>
                        ))}
                        <SelectButton value='new'> Add a Player </SelectButton>
                    </ToggleButtonGroup>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSaveGame}>Save</Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={alertOpen}
                onClose={handleAlertClose}
                fullWidth maxWidth='md'
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">
                    Do you wish to replace the Live Dashboard Game?
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        {liveGame && <>
                            <strong>{liveGame['home_team_name']}</strong> vs. <strong>{liveGame['visit_team_name']}</strong> is currently set to the Live Dashboard, do you wish to replace it with the current selection?
                        </>}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleAlertClose}>No</Button>
                    <Button onClick={handleAlertYes} autoFocus>
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Games;