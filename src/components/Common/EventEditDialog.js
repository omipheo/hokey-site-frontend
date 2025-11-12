import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Typography from '@mui/material/Typography';
import { useContext, useEffect, useRef, useState } from 'react';
import { Box, Divider, Input, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { DataContext } from '../../App';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
        padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
        padding: theme.spacing(1),
    },
}));

const SelectButton = styled(ToggleButton)({
    fontFamily: 'Roboto',
    fontWeight: '500',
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
    fontWeight: '500',
    color: '#07080A',
    fontSize: '16px',
    margin: '16px 0',
})

const eventText = {
    'shot': 'Shots On Goal',
    'chance': 'Scoring Chance',
    'goal': 'Goal',
    'turnover': 'Turnover',
    'faceoff': 'Faceoff',
    'penalty': 'Penalty'
};

const burlington_id = parseInt(process.env.REACT_APP_HOME_ID);
const api_url = process.env.REACT_APP_SERVER_URL;

const EventEditDialog = ({ open, handleClose, data, homeTeam, visitTeam, handleRefresh = null }) => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { refreshUpdate } = useContext(DataContext);
    const goalCanvasRef = useRef(null);
    const rinkCanvasRef = useRef(null);
    const [homePlayers, setHomePlayers] = useState([]);
    const [visitPlayers, setVisitPlayers] = useState([]);

    const [id, setId] = useState(null);
    const [event, setEvent] = useState('');
    const [gameId, setGameId] = useState(null);
    const [team, setTeam] = useState(null);
    const [period, setPeriod] = useState('1st');
    const [player, setPlayer] = useState('');
    const [assist, setAssist] = useState('');
    const [penalty, setPenalty] = useState('');
    const [penaltyMinutes, setPenaltyMinutes] = useState('0');
    const [goalPos, setGoalPos] = useState(null);
    const [rinkPos, setRinkPos] = useState(null);
    const [minutes, setMinutes] = useState('');
    const [seconds, setSeconds] = useState('');
    const [description, setDescription] = useState('');
    const [link, setLink] = useState('');
    const [goalType, setGoalType] = useState('normal');
    const [error, setError] = useState('');

    const handleTeamSelection = (event, newValue) => {
        if (newValue !== null) {
            setTeam(newValue); // Update selected value
        }
    };

    const handlePeriodSelection = (event, newValue) => {
        if (newValue !== null) {
            setPeriod(newValue); // Update selected value
        }
    };

    const handlePlayerSelection = (event, newValue) => {
        if (newValue === 'new') {
            navigate('/players', { state: { openModal: true } });
        } else if (newValue !== null) {
            setPlayer(newValue); // Update selected value
        }
    };

    const handleAssistSelection = (event, newValue) => {
        if (newValue === 'new') {
            navigate('/players', { state: { openModal: true } });
        } else if (newValue !== null) {
            setAssist(newValue); // Update selected value
        }
    };

    const handlePenaltySelection = (event, newValue) => {
        if (newValue !== null && newValue !== undefined) {
            setPenalty(newValue); // Update selected value
        }
    };

    const handleGoalCanvasClick = (event) => {
        const canvas = goalCanvasRef.current;
        const rect = canvas.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        setGoalPos({ x, y });
    }

    const handleRinkCanvasClick = (event) => {
        const canvas = rinkCanvasRef.current;
        const rect = canvas.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        setRinkPos({ x, y });
    }

    const handleGoalTypeSelection = (event, newValue) => {
        if (newValue !== null) {
            setGoalType(newValue);
        }
    }

    const saveGameEvents = async (eventData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.put(api_url + `events/update`, eventData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                if (handleRefresh) {
                    handleRefresh();
                }

                refreshUpdate();

                enqueueSnackbar("Successfully Updated Game Event", { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Updating Game Event', { variant: 'error' });
        }
    }

    const handleSaveEvent = () => {
        const penaltyDuration = penalty === 'custom' ? parseInt(penaltyMinutes) : parseInt(penalty);

        const oppositeDraw = ['goal', 'shot', 'chance'].includes(event);
        const array = [homeTeam.id, visitTeam.id];

        const teamId = team;
        const showId = oppositeDraw ? array.find(id => id !== team) : team;

        const eventData = {
            eventId: id,
            gameId: gameId,
            type: event,
            minutes: minutes,
            seconds: seconds,
            goalType: event === 'goal' ? goalType : 'not',
            teamId: teamId,
            showId: showId,
            period: period,
            player: player,
            assist: assist === 'none' ? player : (assist ? assist : player),
            penalty: penaltyDuration ? penaltyDuration : 0,
            goalPos: {
                x: goalPos?.x ? goalPos?.x : null,
                y: goalPos?.y ? goalPos?.y : null
            },
            shotPos: {
                x: rinkPos?.x ? rinkPos?.x : null,
                y: rinkPos?.y ? rinkPos?.y : null
            },
            description: description,
            link: link,
        };

        if (player === null || player === '') {
            console.log('No Player');
        } else {
            saveGameEvents(eventData);
        }

        handleClose();
    }

    const drawCanvas = (canvas, pos) => {
        if (canvas) {
            const ctx = canvas.getContext('2d');

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (pos) {
                ctx.beginPath();
                ctx.ellipse(pos.x, pos.y, 6, 6, 0, 0, 2 * Math.PI);
                ctx.lineWidth = 2;
                ctx.strokeStyle = 'red';
                ctx.stroke();
            }
        }
    }

    useEffect(() => {
        const goalCanvas = goalCanvasRef.current;

        drawCanvas(goalCanvas, goalPos);
    }, [goalPos]);

    useEffect(() => {
        const rinkCanvas = rinkCanvasRef.current;

        drawCanvas(rinkCanvas, rinkPos);
    }, [rinkPos]);

    const fetchPlayerData = async (team) => {
        try {
            const token = localStorage.getItem('token');

            const teamId = team === 'A' ? homeTeam.id : visitTeam.id;

            const response = await axios.get(api_url + `players/list?teamId=${teamId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                if (team === 'A') {
                    setHomePlayers(response.data);
                } else {
                    setVisitPlayers(response.data);
                }
            } else {
                console.log(response.statusText);
            }
        } catch (err) {
            console.log(err);
        }
    }

    useEffect(() => {
        setId(data['event_id']);
        setEvent(data['event_type']);
        setGameId(data['game_id']);
        setGoalType(data['goal_type']);
        setTeam(data['team_id']);
        setPeriod(data['event_period']);
        setPlayer(data['event_player']);
        setAssist(data['assist_player']);
        
        switch (data['penalty']) {
            case 2:
            case 4:
            case 5:
            case 10:
                setPenalty(JSON.stringify(data['penalty']));
                break;
            default:
                setPenalty('custom');
                setPenaltyMinutes(JSON.stringify(data['penalty']));
        }

        setGoalPos({ x: data['goal_x'], y: data['goal_y'] });
        setRinkPos({ x: data['shot_x'], y: data['shot_y'] });

        setMinutes(data['minute']);
        setSeconds(data['second']);

        setDescription(data['description']);
        setLink(data['link']);

        fetchPlayerData('A');
        fetchPlayerData('B');
    }, [open]);

    return (
        <BootstrapDialog
            onClose={handleClose}
            aria-labelledby="customized-dialog-title"
            open={open}
            maxWidth={'md'}
            fullWidth={true}
        >
            <DialogTitle sx={{ m: 0, p: 2, fontFamily: 'Roboto', fontWeight: '500' }} id="customized-dialog-title" >
                {eventText[event]}
            </DialogTitle>
            < IconButton
                aria-label="close"
                onClick={handleClose}
                sx={(theme) => ({
                    position: 'absolute',
                    right: 8,
                    top: 8,
                    color: theme.palette.grey[500],
                })
                }
            >
                <CloseIcon />
            </IconButton>
            < DialogContent dividers >
                <Text variant='h3'>Select {event === 'faceoff' ? 'Win' : ''} Team</Text>
                <ToggleButtonGroup
                    value={team}
                    exclusive
                    onChange={handleTeamSelection}
                    aria-label="team select"
                    sx={{ display: 'flex', gap: '40px' }}
                >
                    <SelectButton value={homeTeam.id} aria-label={homeTeam.name}>
                        <img
                            style={{ width: 'auto', height: '32px' }}
                            src={homeTeam.logo}
                            alt='team logo'
                        />
                        &nbsp;
                        {homeTeam.name}
                    </SelectButton>
                    <SelectButton value={visitTeam.id} aria-label={visitTeam.name}>
                        <img
                            style={{ width: 'auto', height: '32px' }}
                            src={visitTeam.logo}
                            alt='team logo'
                        />
                        &nbsp;
                        {visitTeam.name}
                    </SelectButton>
                </ToggleButtonGroup>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    {event !== 'faceoff' && event !== 'turnover' && event !== 'penalty' && <div>
                        <Text variant='h3'>Select Location on Net</Text>
                        <Box
                            sx={{
                                backgroundImage: 'url(/assets/images/goal.png)',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                width: '398px',
                                height: '232px'
                            }}
                        >
                            <canvas
                                ref={goalCanvasRef}
                                width={398}
                                height={232}
                                onClick={handleGoalCanvasClick}
                            />
                        </Box>
                    </div>}

                    <div>
                        <Text variant='h3'>Select Location on Ice</Text>
                        <Box
                            sx={{
                                backgroundImage: 'url(/assets/images/rink.png)',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                width: '428px',
                                height: '232px'
                            }}
                        >
                            <canvas
                                ref={rinkCanvasRef}
                                width={428}
                                height={232}
                                onClick={handleRinkCanvasClick}
                            />
                        </Box>
                    </div>
                </Box>

                {event === 'goal' && <>
                    <Text variant='h3'>Goal Type</Text>
                    <ToggleButtonGroup
                        value={goalType}
                        exclusive
                        onChange={handleGoalTypeSelection}
                        aria-label="goal type select"
                        sx={{ display: 'flex', gap: '40px' }}
                    >
                        <SelectButton value="ppg" aria-label="ppg">
                            PPG
                        </SelectButton>
                        <SelectButton value="shg" aria-label="shg">
                            SHG
                        </SelectButton>
                        <SelectButton value="normal" aria-label="normal">
                            Normal
                        </SelectButton>
                    </ToggleButtonGroup>
                </>}

                {event !== 'faceoff' && <>
                    <Text variant='h3'>Select Period</Text>
                    <ToggleButtonGroup
                        value={period}
                        exclusive
                        onChange={handlePeriodSelection}
                        aria-label="period select"
                        sx={{ display: 'flex', gap: '40px' }}
                    >
                        <SelectButton value="1st" aria-label="1st">
                            1st Period
                        </SelectButton>
                        <SelectButton value="2nd" aria-label="2nd">
                            2nd Period
                        </SelectButton>
                        <SelectButton value="3rd" aria-label="3rd">
                            3rd Period
                        </SelectButton>
                        <SelectButton value="overtime" aria-label="overtime">
                            Overtime
                        </SelectButton>
                    </ToggleButtonGroup>
                </>}

                <Text variant='h3'>Enter Time</Text>
                <Box sx={{ display: 'flex', gap: '20px' }}>
                    <TextField
                        id='minutes'
                        placeholder='Minutes'
                        value={minutes}
                        onChange={(event) => {
                            setMinutes(event.target.value);
                        }}
                    />
                    <TextField
                        id='seconds'
                        placeholder='Seconds'
                        value={seconds}
                        onChange={(event) => {
                            setSeconds(event.target.value);
                        }}
                    />
                </Box>

                {event === 'penalty' && <>
                    <Text variant='h3'>Length of Penalty</Text>
                    <ToggleButtonGroup
                        value={penalty}
                        exclusive
                        onChange={handlePenaltySelection}
                        aria-label="penalty select"
                        sx={{ display: 'flex', gap: '40px' }}
                    >
                        <SelectButton value="2" aria-label="2">
                            2 Minute
                        </SelectButton>
                        <SelectButton value="4" aria-label="4">
                            4 Minute
                        </SelectButton>
                        <SelectButton value="5" aria-label="5">
                            5 Minute
                        </SelectButton>
                        <SelectButton value="10" aria-label="10">
                            10 Minute
                        </SelectButton>
                        <SelectButton value="custom" aria-label="custom time">
                            {penalty === 'custom' ? (
                                <Input
                                    value={penaltyMinutes}
                                    onChange={(e) => setPenaltyMinutes(e.target.value)}
                                    sx={{ width: '80px' }}
                                    inputProps={{ style: { textAlign: 'center' } }}
                                    placeholder="Enter minutes"
                                    type="number"
                                />
                            ) : (
                                <Typography sx={{ fontWeight: '500' }}>Custom Minute</Typography>
                            )}
                        </SelectButton>
                    </ToggleButtonGroup>
                </>}

                <Text variant='h3'>{event === 'faceoff' ? homeTeam.name : ''} Player Name</Text>
                <ToggleButtonGroup
                    value={player}
                    exclusive
                    onChange={handlePlayerSelection}
                    aria-label="player select"
                    sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(4, 1fr)' }}
                >
                    {(event === 'faceoff' ? homePlayers : (team === homeTeam.id ? homePlayers : visitPlayers)).map((player) => (
                        <SelectButton
                            key={player['player_id']}
                            value={player['player_id']}
                            aria-label={player['player_name']}
                        >
                            {player['jersey_number']} - {player['player_name']}
                        </SelectButton>
                    ))}
                    <SelectButton value='new' aria-label='new player'>
                        Add Player
                    </SelectButton>
                </ToggleButtonGroup>

                {(event === 'goal' || event === 'faceoff') && <>
                    <Text variant='h3'>{event === 'faceoff' ? visitTeam.name + ' Player Name' : 'Assist Name'}</Text>
                    <ToggleButtonGroup
                        value={assist}
                        exclusive
                        onChange={handleAssistSelection}
                        aria-label="assist select"
                        sx={{ display: 'grid', gap: '40px', gridTemplateColumns: 'repeat(4, 1fr)' }}
                    >
                        {event === 'goal' &&
                            <SelectButton value='none' aria-label='unassisted'>
                                Unassisted
                            </SelectButton>
                        }
                        {(event === 'faceoff' ? visitPlayers : (team === homeTeam.id ? homePlayers : visitPlayers)).map((player) => (
                            <SelectButton value={player['player_id']} aria-label={player['player_name']}>
                                {player['jersey_number']} - {player['player_name']}
                            </SelectButton>
                        ))}
                        <SelectButton value='new' aria-label='new player'>
                            Add Player
                        </SelectButton>
                    </ToggleButtonGroup>
                </>}

                {event !== 'faceoff' && <>
                    <Text variant='h3'>Description</Text>
                    <TextField
                        id='description'
                        placeholder='Description'
                        rows={2}
                        multiline
                        sx={{ width: '100%' }}
                        value={description}
                        onChange={(event) => {
                            setDescription(event.target.value);
                        }}
                    />
                </>}

                <Text variant='h3'>Video</Text>
                <TextField
                    id='video'
                    placeholder='Video link'
                    multiline
                    sx={{ width: '100%' }}
                    value={link}
                    onChange={(event) => {
                        setLink(event.target.value);
                    }}
                />
            </DialogContent>
            < DialogActions >
                <Button autoFocus onClick={handleSaveEvent} variant='outlined'>
                    Save
                </Button>
            </DialogActions>
        </BootstrapDialog >
    );
};

export default EventEditDialog;