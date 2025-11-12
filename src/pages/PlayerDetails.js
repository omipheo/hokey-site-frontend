import { ArrowBackIos, Edit, EditOutlined, Style } from "@mui/icons-material";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid2, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, TextField, Tooltip, Typography } from "@mui/material";
import { styled } from '@mui/material/styles';
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useSnackbar } from "notistack";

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
    fontSize: '16px',
    lineHeight: '24px',
    padding: '8px 16px',
}));

const GlossaryCell = styled(TableCell)(({ theme }) => ({
    border: 'none',
    paddingTop: '40px',
    fontFamily: 'Roboto, sans-serif',
    fontSize: '16px',
    lineHeight: '24px',
    borderBottomLeftRadius: '4px',
    borderBottomRightRadius: '4px',
}));

const StyledTableRow = styled(TableRow)(({ theme, index }) => ({
    backgroundColor: index % 2 === 0 ? '#F5F5F5' : 'white',
}));

const Text = styled(Typography)(({ theme }) => ({
    fontFamily: 'Roboto, sans-serif',
}));

const UpperText = styled(Text)(({ theme }) => ({
    textTransform: 'uppercase',
    fontWeight: '500'
}));

const NormalText = styled(Text)(({ theme }) => ({
    fontSize: '14px',
    lineHeight: '16px',
    color: '#5D5D5D',
    textTransform: 'none'
}));

const api_url = process.env.REACT_APP_SERVER_URL;

const columns = ['ID', 'Date', 'Opponent', 'Result', 'G', 'A', 'P', '+/-', 'PIM', 'SOG', 'PPG', 'SHG', 'BLS', 'Actions'];

const PlayerDetails = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { enqueueSnackbar } = useSnackbar();
    const [role, setRole] = useState(false);
    const [data, setData] = useState([]);
    const [season, setSeason] = useState('');
    const [playerId, setPlayerId] = useState(null);
    const [playerName, setPlayerName] = useState('');

    const [open, setOpen] = useState(false);
    const [statsId, setStatsId] = useState(null);
    const [score, setScore] = useState({
        goals: 0,
        assists: 0,
        points: 0,
        penaltyMinutes: 0,
        shotsOnGoal: 0,
        powerPlayGoal: 0,
        shortHandedGoal: 0,
    });
    const [plusMinus, setPlusMinus] = useState(0);
    const [blockedShots, setBlockedShots] = useState(0);

    const handleClose = () => {
        setScore({
            goals: 0,
            assists: 0,
            points: 0,
            penaltyMinutes: 0,
            shotsOnGoal: 0,
            powerPlayGoal: 0,
            shortHandedGoal: 0
        });

        setPlusMinus(0);
        setBlockedShots(0);

        setOpen(false);
    }

    const saveStats = async (statsData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.put(api_url + `players/update-stats`, statsData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchPlayerDetails(playerId, season);
                
                enqueueSnackbar('Player Stats Updated Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Updating Player Stats', { variant: 'error' });
        }
    }

    const handleSave = () => {
        const statsData = {
            statsId: statsId,
            plusMinus: plusMinus,
            blockedShots: blockedShots
        }

        saveStats(statsData);

        handleClose();
    }

    const handleEdit = (e, row) => {
        setStatsId(row['stats_id']);

        setScore({
            goals: row['goals'],
            assists: row['assists'],
            points: row['points'],
            penaltyMinutes: row['penalty_minutes'],
            shotsOnGoal: row['shots_on_goal'],
            powerPlayGoal: row['power_play_goal'],
            shortHandedGoal: row['short_handed_goal']
        });

        setPlusMinus(row['plus_minus']);
        setBlockedShots(row['blocked_shots']);

        setOpen(true);
    }

    const fetchPlayerDetails = async (playerId, season) => {
        try {
            const token = localStorage.getItem('token');

            const query = season === 'all' ? '' : `&season=${season}`;

            const response = await axios.get(api_url + `players/details?playerId=${playerId}` + query, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setData(response.data);
            }
        } catch (err) {
            console.log(err);
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (token) {
            const decodedToken = jwtDecode(token);
            const role = decodedToken.role;
            setRole(role === 'admin' || role === 'super');
        }
    }, []);

    useEffect(() => {
        if (location.state) {
            const season = location.state?.season;
            const playerId = location.state?.playerId;
            const playeName = location.state?.playerName;

            setSeason(season);
            setPlayerId(playerId);
            setPlayerName(playeName);

            fetchPlayerDetails(playerId, season);
        } else {
            navigate('/players');
        }
    }, [location.state]);

    return (
        <>
            <Box sx={{ display: 'flex', position: 'relative', flexDirection: 'column', gap: '40px', padding: '40px 60px' }}>
                <BackButton onClick={(e) => { navigate('/players') }}>
                    <ArrowBackIos fontSize="small" />
                    <Typography variant="p" sx={{ fontFamily: 'Roboto' }}>Back</Typography>
                </BackButton>
                <MidText><strong>{playerName}</strong> Game Totals For {season ? season : 'All'} Season</MidText>

                <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                    <Table>
                        <StyledTableHead>
                            <TableRow>
                                {columns.map((column, index) => (
                                    <StyledTableCell key={index} sx={{ padding: '16px 16px' }}>
                                        {column}
                                    </StyledTableCell>
                                ))}
                            </TableRow>
                        </StyledTableHead>
                        <TableBody>
                            {data.length === 0 &&
                                <StyledTableRow index={0}>
                                    <StyledTableCell colSpan={14} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the list</StyledTableCell>
                                </StyledTableRow>
                            }
                            {data.map((row, rowIndex) => (
                                <StyledTableRow key={row.id || rowIndex} index={rowIndex}>
                                    <StyledTableCell>{rowIndex + 1}</StyledTableCell>
                                    <StyledTableCell>{row['game_date']}</StyledTableCell>
                                    <StyledTableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <img
                                                style={{ width: 'auto', height: '32px' }}
                                                src={api_url + 'uploads' + row['opponent_team_logo']}
                                                alt='team logo'
                                            />
                                            {row['opponent_team_name']}
                                        </Box>
                                    </StyledTableCell>
                                    <StyledTableCell>{row['game_result'].charAt(0).toUpperCase() + row['game_result'].slice(1)} {row['home_score']} - {row['visit_score']}</StyledTableCell>
                                    <StyledTableCell>{row['goals']}</StyledTableCell>
                                    <StyledTableCell>{row['assists']}</StyledTableCell>
                                    <StyledTableCell>{row['points']}</StyledTableCell>
                                    <StyledTableCell>{row['plus_minus']}</StyledTableCell>
                                    <StyledTableCell>{row['penalty_minutes']}</StyledTableCell>
                                    <StyledTableCell>{row['shots_on_goal']}</StyledTableCell>
                                    <StyledTableCell>{row['power_play_goal']}</StyledTableCell>
                                    <StyledTableCell>{row['short_handed_goal']}</StyledTableCell>
                                    <StyledTableCell>{row['blocked_shots']}</StyledTableCell>
                                    <StyledTableCell>
                                        {<Tooltip title='Edit' placement='top'>
                                            <IconButton
                                                onClick={(e) => handleEdit(e, row)}
                                                disabled={!role}
                                            >
                                                <EditOutlined />
                                            </IconButton>
                                        </Tooltip>}
                                    </StyledTableCell>
                                </StyledTableRow>
                            ))}

                            <StyledTableRow index={1}>
                                <GlossaryCell colSpan={11}>
                                    <Box sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '28px',
                                    }}
                                    >
                                        <UpperText sx={{ fontSize: '16px', lineHeight: '24px' }} >Glossary</UpperText>

                                        <Box sx={{ display: 'flex', gap: '80px' }}>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <Box sx={{ display: 'flex', gap: '8px' }}>
                                                    <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>G: </UpperText>
                                                    <NormalText>Goals</NormalText>
                                                </Box>
                                                <Box sx={{ display: 'flex', gap: '8px' }}>
                                                    <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>A: </UpperText>
                                                    <NormalText>Assists</NormalText>
                                                </Box>
                                                <Box sx={{ display: 'flex', gap: '8px' }}>
                                                    <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PIM: </UpperText>
                                                    <NormalText>Penalty Infraction Minutes</NormalText>
                                                </Box>
                                            </Box>

                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <Box sx={{ display: 'flex', gap: '8px' }}>
                                                    <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SOG: </UpperText>
                                                    <NormalText>Shots On Goal</NormalText>
                                                </Box>
                                                <Box sx={{ display: 'flex', gap: '8px' }}>
                                                    <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PPG: </UpperText>
                                                    <NormalText>Power Play Goals</NormalText>
                                                </Box>
                                                <Box sx={{ display: 'flex', gap: '8px' }}>
                                                    <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SHG: </UpperText>
                                                    <NormalText>Short Handed Goals</NormalText>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                </GlossaryCell>
                            </StyledTableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
                <DialogTitle>Edit</DialogTitle>
                <DialogContent sx={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <TextField
                        margin="dense"
                        label="Goals"
                        name="goals"
                        value={score.goals}
                        fullWidth
                        disabled
                    />
                    <TextField
                        margin="dense"
                        label="Assists"
                        name="assists"
                        value={score.assists}
                        fullWidth
                        disabled
                    />
                    <TextField
                        margin="dense"
                        label="Points"
                        name="points"
                        value={score.points}
                        fullWidth
                        disabled
                    />
                    <TextField
                        margin="dense"
                        label="+/-"
                        name="plus minus"
                        value={plusMinus}
                        onChange={(e) => setPlusMinus(e.target.value)}
                        fullWidth
                    />
                    <TextField
                        margin="dense"
                        label="PIM"
                        name="penalty minutes"
                        value={score.penaltyMinutes}
                        fullWidth
                        disabled
                    />
                    <TextField
                        margin="dense"
                        label="SOG"
                        name="shots on goal"
                        value={score.shotsOnGoal}
                        fullWidth
                        disabled
                    />
                    <TextField
                        margin="dense"
                        label="PPG"
                        name="power play goal"
                        value={score.powerPlayGoal}
                        fullWidth
                        disabled
                    />
                    <TextField
                        margin="dense"
                        label="SHG"
                        name="short handed goal"
                        value={score.shortHandedGoal}
                        fullWidth
                        disabled
                    />
                    <TextField
                        margin="dense"
                        label="BLS"
                        name="blocked shot"
                        value={blockedShots}
                        onChange={(e) => setBlockedShots(e.target.value)}
                        fullWidth
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSave}>Save</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default PlayerDetails;