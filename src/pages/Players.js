import React, { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Typography, Box, Menu, MenuItem, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Button, FormControl, InputLabel, Select, OutlinedInput, TableSortLabel, Tooltip, } from '@mui/material';
import { Add, AnalyticsOutlined, Edit, EditOutlined, MoreHoriz } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import CustomSelectComponent from '../components/Common/Select';
import AddButton from '../components/Common/Button';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';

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

const getColor = (text) => {
    if (text === 'player_name') {
        return '#0D4FD3';
    } else {
        return '#07080A';
    }
}

const columns = [
    { label: 'Logo', value: '' },
    { label: '#', value: 'jersey_number' },
    { label: 'Name', value: 'player_name' },
    { label: 'Position', value: 'position' },
    { label: 'GP', value: 'games_played' },
    { label: 'G', value: 'goals_count' },
    { label: 'A', value: 'assists_count' },
    { label: 'P', value: 'points' },
    { label: '+/-', value: 'plus_minus' },
    { label: 'PIM', value: 'penalty_minutes' },
    { label: 'SOG', value: 'shots_count' },
    { label: 'PPG', value: 'power_play_goals' },
    { label: 'SHG', value: 'short_handed_goals' },
    { label: 'BLS', value: 'blocked_shots' },
    { label: 'Actions', value: '' },
];

const seasons = [
    { value: 'all', label: 'All' },
    { value: '2024-2025', label: 'Season 2024-2025' },
];

const positions = ['Center', 'Left Wing', 'Right Wing', 'Defense'];

const filterPositions = [
    { label: 'All', value: 'all' },
    { label: 'Center', value: 'Center' },
    { label: 'Left Wing', value: 'Left Wing' },
    { label: 'Right Wing', value: 'Right Wing' },
    { label: 'Defense', value: 'Defense' },
];

const api_url = process.env.REACT_APP_SERVER_URL;

const Players = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [role, setRole] = useState(false);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('jersey_number');

    const handleRequestSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const [data, setData] = useState([]);
    const [season, setSeason] = useState('all');
    const [positionFilter, setPositionFilter] = useState('all');
    const [teamFilter, setTeamFilter] = useState('all');
    const [filterTeams, setFilterTeams] = useState([{ value: 'all', label: 'All' }]);
    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);

    const [playerId, setPlayerId] = useState(null);
    const [name, setName] = useState('');
    const [number, setNumber] = useState('');
    const [position, setPosition] = useState('Center');
    const [teamId, setTeamId] = useState(null);
    const [teams, setTeams] = useState([]);
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');

            const query = season === 'all' ? '' : `?season=${season}`;

            const response = await axios.get(api_url + 'players' + query, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setOrder('asc');
                setOrderBy('jersey_number');
                const newData = [...response.data].sort((a, b) => {
                    if (a['jersey_number'] < b['jersey_number']) return -1;
                    if (a['jersey_number'] > b['jersey_number']) return 1;
                    return 0;
                });

                setData(newData);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const handleEdit = (e, row) => {
        setName(row['player_name']);
        setNumber(row['jersey_number']);
        setPosition(row['position']);
        setTeamId(row['team_id']);
        setPlayerId(row['player_id']);

        setEditOpen(true);
    };

    const handleClose = () => {
        setError('');
        setName('');
        setNumber('');
        setPlayerId(null);
        setPosition('Center');
        setTeamId(null);

        setOpen(false);
        setEditOpen(false);
    }

    const addPlayer = async (playerData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.post(api_url + `players/add`, playerData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData();
                
                enqueueSnackbar('New Player Inserted Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Inserting New Player', { variant: 'error' });
        }
    }

    const handleAddPlayer = async () => {
        let valid = true;
        if (name === '') {
            valid = false;
            setError('Name is required');
        } else if (number === '') {
            valid = false;
            setError('Number is required');
        } else if (teamId === 0) {
            valid = false;
            setError('Team is required');
        }

        if (valid) {
            const playerData = {
                name: name,
                team: teamId,
                position: position,
                jerseyNumber: number,
            };
            addPlayer(playerData);

            handleClose();
        }
    }

    const editPlayer = async (playerData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.put(api_url + `players/update`, playerData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData();
                
                enqueueSnackbar('Player Updated Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Updating Player', { variant: 'error' });
        }
    }

    const handleEditPlayer = async () => {
        let valid = true;
        if (name === '') {
            valid = false;
            setError('Name is required');
        } else if (number === '') {
            valid = false;
            setError('Number is required');
        } else if (teamId === 0) {
            valid = false;
            setError('Team is required');
        }

        if (valid) {
            const playerData = {
                playerId: playerId,
                name: name,
                team: teamId,
                position: position,
                jerseyNumber: number,
            };

            editPlayer(playerData);

            handleClose();
        }
    }

    const handleDetails = (e, row) => {
        navigate('/players/details', { state: { season: season, playerId: row['player_id'], playerName: row['player_name'] } });
    }

    useEffect(() => {
        const newData = [...data].sort((a, b) => {
            if (a[orderBy] < b[orderBy]) return order === 'asc' ? -1 : 1;
            if (a[orderBy] > b[orderBy]) return order === 'asc' ? 1 : -1;
            return 0;
        });
        setData(newData);
    }, [order, orderBy]);

    useEffect(() => {
        fetchData();
    }, [season]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);
            const role = decodedToken.role;
            setRole(role === 'admin' || role === 'super');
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

                    const teamsForFilter = [];

                    teamsForFilter.push({
                        value: 'all',
                        label: 'All',
                    })

                    response.data.forEach((item) => {
                        teamsForFilter.push({
                            value: item.team_id,
                            label: item.team_name,
                        })
                    });


                    setTeams(teams);
                    setFilterTeams(teamsForFilter);
                } else {
                    console.log('error');
                }

            } catch (err) {
                console.log('error');
            }
        }

        fetchTeamData();
    }, []);

    useEffect(() => {
        if (location.state?.openModal) {
            setOpen(true);
        }
    }, [location.state]);

    return (
        <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
                    <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Typography sx={{ fontFamily: 'Roboto' }}>Season:</Typography>
                        <CustomSelectComponent
                            value={season}
                            options={seasons}
                            handleChange={(e) => setSeason(e.target.value)}
                        />
                    </Box>
                    <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Typography sx={{ fontFamily: 'Roboto' }}>Position:</Typography>
                        <CustomSelectComponent
                            value={positionFilter}
                            options={filterPositions}
                            handleChange={(e) => setPositionFilter(e.target.value)}
                        />
                    </Box>
                    <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Typography sx={{ fontFamily: 'Roboto' }}>Team:</Typography>
                        <CustomSelectComponent
                            value={teamFilter}
                            options={filterTeams}
                            handleChange={(e) => setTeamFilter(e.target.value)}
                        />
                    </Box>
                </Box>

                {role && <AddButton onClick={() => setOpen(true)}>
                    <Add sx={{ marginRight: '8px' }} />
                    Add New Player
                </AddButton>}
            </Box>

            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                <Table>
                    <StyledTableHead>
                        <TableRow>
                            {columns.map((column, index) => (
                                <StyledTableCell key={index} sx={{ padding: '16px 16px' }}>{column.value === '' ? column.label :
                                    <TableSortLabel
                                        active={orderBy === column.value}
                                        direction={orderBy === column.value ? order : 'asc'}
                                        onClick={() => handleRequestSort(column.value)}
                                    >
                                        {column.label}
                                    </TableSortLabel>
                                }</StyledTableCell>
                            ))}
                        </TableRow>
                    </StyledTableHead>
                    <TableBody>
                        {data
                            .filter(item => positionFilter === 'all' || item['position'] === positionFilter)
                            .filter(item => teamFilter === 'all' || item['team_id'] === teamFilter)
                            .length === 0 &&
                            <StyledTableRow index={0}>
                                <StyledTableCell colSpan={15} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the player list</StyledTableCell>
                            </StyledTableRow>
                        }
                        {data
                            .filter(item => positionFilter === 'all' || item['position'] === positionFilter)
                            .filter(item => teamFilter === 'all' || item['team_id'] === teamFilter)
                            .map((row, rowIndex) => (
                                <StyledTableRow key={row.id || rowIndex} index={rowIndex}>
                                    <StyledTableCell>
                                        <img
                                            style={{ width: 'auto', height: '32px' }}
                                            src={api_url + 'uploads' + row['team_logo_url']}
                                            alt='team logo'
                                        />
                                    </StyledTableCell>
                                    {columns.filter(column => column.value !== '').map((column, colIndex) => (
                                        <StyledTableCell
                                            key={colIndex}
                                            sx={{ color: getColor(column.value) }}
                                        >{row[column.value]}</StyledTableCell>
                                    ))}
                                    <StyledTableCell>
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

                        <StyledTableRow index={1}>
                            <GlossaryCell colSpan={15}>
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
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>GP: </UpperText>
                                                <NormalText>Games Played</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>G: </UpperText>
                                                <NormalText>Goals</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>A: </UpperText>
                                                <NormalText>Assists</NormalText>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>P: </UpperText>
                                                <NormalText>Points</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PIM: </UpperText>
                                                <NormalText>Penalty infraction minutes</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SOG: </UpperText>
                                                <NormalText>Shots on goal</NormalText>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PPG: </UpperText>
                                                <NormalText>Power play goals</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SHG: </UpperText>
                                                <NormalText>Short handed goals</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>BLS: </UpperText>
                                                <NormalText>Blocked shots</NormalText>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </GlossaryCell>
                        </StyledTableRow>
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
                <DialogTitle>Add New Player</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <TextField
                        margin="dense"
                        label="Player Name"
                        name="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                    />

                    <TextField
                        margin="dense"
                        label="Player Number"
                        name="number"
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        fullWidth
                    />

                    <FormControl fullWidth>
                        <InputLabel id="position-label">Position</InputLabel>
                        <Select
                            labelId="position-label"
                            id="position-name"
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                            input={<OutlinedInput label="Position" />}
                        >
                            {positions.map((position) => (
                                <MenuItem
                                    key={position}
                                    value={position}
                                >
                                    {position}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <InputLabel id="team-label">Team</InputLabel>
                        <Select
                            labelId="team-label"
                            id="team-name"
                            value={teamId}
                            onChange={(e) => setTeamId(e.target.value)}
                            input={<OutlinedInput label="Team" />}
                        >
                            {teams.map((team) => (
                                <MenuItem
                                    key={team.name}
                                    value={team.id}
                                >
                                    <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <img
                                            style={{ width: 'auto', height: '32px' }}
                                            src={api_url + 'uploads' + team.logo}
                                            alt='team logo'
                                        />
                                        {team.name}
                                    </Box>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Text variant='p' color='error'>{error}</Text>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleAddPlayer}>Add</Button>
                </DialogActions>
            </Dialog>


            <Dialog open={editOpen} onClose={handleClose} fullWidth maxWidth='sm'>
                <DialogTitle>Edit Player</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <TextField
                        margin="dense"
                        label="Player Name"
                        name="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                    />

                    <TextField
                        margin="dense"
                        label="Player Number"
                        name="number"
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        fullWidth
                    />

                    <FormControl fullWidth>
                        <InputLabel id="position-label">Position</InputLabel>
                        <Select
                            labelId="position-label"
                            id="position-name"
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                            input={<OutlinedInput label="Position" />}
                        >
                            {positions.map((position) => (
                                <MenuItem
                                    key={position}
                                    value={position}
                                >
                                    <Box sx={{ height: '32px' }}>
                                        {position}
                                    </Box>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <InputLabel id="team-label">Team</InputLabel>
                        <Select
                            labelId="team-label"
                            id="team-name"
                            value={teamId}
                            onChange={(e) => setTeamId(e.target.value)}
                            input={<OutlinedInput label="Team" />}
                        >
                            {teams.map((team) => (
                                <MenuItem
                                    key={team.name}
                                    value={team.id}
                                >
                                    <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <img
                                            style={{ width: 'auto', height: '32px' }}
                                            src={api_url + 'uploads' + team.logo}
                                            alt='team logo'
                                        />
                                        {team.name}
                                    </Box>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Text variant='p' color='error'>{error}</Text>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleEditPlayer}>Save</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default Players;