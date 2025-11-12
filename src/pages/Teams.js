import React, { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Typography, Box, Menu, MenuItem, Button, DialogActions, Dialog, DialogContent, DialogTitle, TextField, List, ListItem, ListItemText, TableSortLabel, Tooltip, } from '@mui/material';
import { MoreHoriz, AddCircleOutline, Add, FileUpload, FileUploadOutlined, Delete, AnalyticsOutlined, Edit, EditOutlined } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import CustomSelectComponent from '../components/Common/Select';
import AddButton from '../components/Common/Button';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';

const StyledTableHead = styled(TableHead)(({ theme }) => ({
    '& .MuiTableCell-head': {
        backgroundColor: 'white',
        borderBottom: '1px solid #D4D4D4',
        fontFamily: 'Roboto, sans-serif',
        fontWeight: '500',
        fontSize: '16px',
        lineHeight: '24px',
        padding: '16px 6px',
        '&:first-of-type': {
            borderTopLeftRadius: '4px',
            padding: '16px'
        },
        '&:last-of-type': {
            borderTopRightRadius: '4px',
            padding: '16px'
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
    fontWeight: '500',
}));

const NormalText = styled(Text)(({ theme }) => ({
    fontSize: '14px',
    lineHeight: '16px',
    color: '#5D5D5D',
    textTransform: 'none'
}));

const columns = [
    { label: 'Logo', value: '' },
    { label: 'Name', value: 'team_name' },
    { label: 'GP', value: 'games_played' },
    { label: 'W', value: 'wins' },
    { label: 'L', value: 'losses' },
    { label: 'T', value: 'ties' },
    { label: 'Pts', value: 'points' },
    { label: 'W%', value: 'win_percentage' },
    { label: 'GF', value: 'goals' },
    { label: 'GA', value: 'goals_against' },
    { label: 'Diff', value: 'goal_difference' },
    { label: 'PP', value: 'power_plays' },
    { label: 'PPG', value: 'power_play_goals' },
    { label: 'PP%', value: 'ppg_percentage' },
    { label: 'PEN', value: 'penalties' },
    { label: 'PPGA', value: 'power_play_goals_against' },
    { label: 'PK%', value: 'pk_percentage' },
    { label: 'FO W%', value: 'faceoff_win_percentage' },
    { label: 'Actions', value: '' },
];

const seasons = [
    { value: 'all', label: 'All' },
    { value: '2024-2025', label: 'Season 2024-2025' },
];
const api_url = process.env.REACT_APP_SERVER_URL;

const Teams = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [role, setRole] = useState(false);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('team_name');

    const handleRequestSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const [data, setData] = useState([]);
    const [season, setSeason] = useState('all');

    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [rink, setRink] = useState('');
    const [rinks, setRinks] = useState([]);
    const [updatedRinks, setUpdatedRinks] = useState([]);
    const [teamId, setTeamId] = useState(null);
    const [teamLogo, setTeamLogo] = useState(null);
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');

            const query = season === 'all' ? '' : `?season=${season}`;

            const response = await axios.get(api_url + `teams` + query, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            if (response.status === 200) {
                setOrder('asc');
                setOrderBy('team_name');
                const newData = [...response.data].sort((a, b) => {
                    if (a['team_name'] < b['team_name']) return -1;
                    if (a['team_name'] > b['team_name']) return 1;
                    return 0;
                });

                setData(newData);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const handleEdit = (e, row) => {
        setName(row['team_name']);
        setLocation(row['team_location']);
        setTeamLogo(row['team_logo_url']);
        setTeamId(row['team_id']);
        setEditOpen(true);
    };

    const handleClose = () => {
        setName('');
        setLocation('');
        setRink('');
        setRinks([]);
        setUpdatedRinks([]);
        setLogoFile(null);
        setLogoPreview(null);
        setTeamLogo(null);
        setTeamId(null);
        setOpen(false);
        setEditOpen(false);
    }

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogoFile(file);
            setTeamLogo(null);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const addTeam = async (teamData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.post(api_url + `teams/add`, teamData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            });

            if (response.status === 201) {
                await fetchData();
                
                enqueueSnackbar('New Team Inserted Successfully!', { variant: 'success' });
            }

        } catch (err) {
            enqueueSnackbar('Error Inserting New Team', { variant: 'error' });
        }
    }

    const handleAddTeam = () => {
        let valid = true;

        if (name === '') {
            valid = false;
            setError('Name is required');
        } else if (location === '') {
            valid = false;
            setError('Location is required');
        } else if (logoFile === null) {
            valid = false;
            setError('Logo is required');
        }

        if (valid) {
            const teamData = new FormData();
            teamData.append('name', name);
            teamData.append('location', location);
            teamData.append('rinks', JSON.stringify(updatedRinks));
            teamData.append('logo', logoFile);

            addTeam(teamData);

            handleClose();
        }
    }

    const saveTeam = async (teamData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.put(api_url + `teams/update`, teamData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            });

            if (response.status === 201) {
                await fetchData();
                
                enqueueSnackbar('Team Updated Successfully!', { variant: 'success' });
            }

        } catch (err) {
            enqueueSnackbar('Error Updating Team', { variant: 'error' });
        }
    }

    const handleSaveTeam = () => {
        let valid = true;

        if (name === '') {
            valid = false;
            setError('Name is required');
        } else if (location === '') {
            valid = false;
            setError('Location is required');
        } else if (logoFile === null && teamLogo === null) {
            valid = false;
            setError('Logo is required');
        } else if ((rinks.length + updatedRinks.length) === 0) {
            valid = false;
            setError('There must be at least one rink')
        }

        if (valid) {
            const teamData = new FormData();
            teamData.append('name', name);
            teamData.append('location', location);
            teamData.append('rinks', JSON.stringify(updatedRinks));
            if (teamLogo !== null) {
                teamData.append('avatar', teamLogo);
            }
            else {
                teamData.append('logo', logoFile);
            }
            teamData.append('teamId', teamId);

            saveTeam(teamData);

            handleClose();
        }
    }

    const handleDeleteRink = (index) => {
        const newRinks = updatedRinks.filter((_, i) => i !== index);
        setUpdatedRinks(newRinks);
    }

    const handleAddRink = () => {
        if (rink.trim() !== '') {
            setUpdatedRinks([...updatedRinks, rink]);
            setRink('');
        }
    }

    const handleSprayChart = (e, row) => {
        navigate('/teams/details', { state: { season: season, teamId: row['team_id'], teamName: row['team_name'] } });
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
    }, []);

    useEffect(() => {
        const fetchRinkData = async () => {
            try {
                const token = localStorage.getItem('token');


                const response = await axios.get(api_url + `rinks?team=${teamId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const data = response.data;

                if (data.success) {
                    const rinks = [];
                    data.data.forEach((item) => {
                        rinks.push(item.rink_name);
                    });

                    setRinks(rinks);
                } else {
                    console.log(response);
                }

            } catch (err) {
                console.log('error');
            }
        }

        if (teamId !== null) {
            fetchRinkData();
        }
    }, [teamId]);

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
                </Box>
                {role && <AddButton onClick={() => setOpen(true)}>
                    <Add sx={{ marginRight: '8px' }} />
                    Add new Team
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
                        {data.length === 0 &&
                            <StyledTableRow index={0}>
                                <StyledTableCell colSpan={19} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the team list</StyledTableCell>
                            </StyledTableRow>
                        }
                        {data.map((row, rowIndex) => (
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
                                    >{row[column.value] ? row[column.value] : 0}</StyledTableCell>
                                ))}
                                <StyledTableCell>
                                    <Tooltip title='Spray Chart' placement='top'>
                                        <IconButton
                                            onClick={(e) => handleSprayChart(e, row)}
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
                            <GlossaryCell colSpan={19}>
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
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>W: </UpperText>
                                                <NormalText>Wins</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>L: </UpperText>
                                                <NormalText>Losses</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>T: </UpperText>
                                                <NormalText>Ties</NormalText>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>Pts: </UpperText>
                                                <NormalText>Points</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>W%: </UpperText>
                                                <NormalText>Win Percentage</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>GF: </UpperText>
                                                <NormalText>Number of goals scored by that team in a season</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>GA: </UpperText>
                                                <NormalText>Number of goals your team gave up in a season</NormalText>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>Diff: </UpperText>
                                                <NormalText>GF - GA</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PP: </UpperText>
                                                <NormalText>Number of power plays in a season</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PPG: </UpperText>
                                                <NormalText>Number of power play goals in a season</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PP%: </UpperText>
                                                <NormalText>PPG / PP</NormalText>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PEN: </UpperText>
                                                <NormalText>Number of penalties in a season</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PPGA: </UpperText>
                                                <NormalText>Number of power play goals given up against your team</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>PK%: </UpperText>
                                                <NormalText>(PEN - PPGA) / PEN</NormalText>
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
                <DialogTitle>Add New Team</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px', alignItems: 'center' }}>
                        <Box>
                            <div
                                style={{
                                    width: 120,
                                    height: 120,
                                    border: '1px solid #ccc',
                                    borderRadius: '4px',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                                onClick={() => document.getElementById('team-logo-upload').click()} // Trigger file input when clicking the area
                            >
                                {!logoPreview && <FileUploadOutlined sx={{ width: '64px', height: '64px', color: '#5D5D5D' }} />}
                                {logoPreview && <img
                                    src={logoPreview}
                                    alt="Team Logo"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />}
                            </div>

                            <input
                                accept="image/*"
                                style={{ display: 'none' }}
                                id="team-logo-upload"
                                type="file"
                                onChange={handleFileChange}
                            />
                        </Box>
                        <Box>
                            <TextField
                                margin="dense"
                                label="Team Name"
                                name="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                fullWidth
                            />

                            <TextField
                                margin="dense"
                                label="Team Location"
                                name="location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                fullWidth
                            />
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '10px' }}>
                        <Box sx={{ height: '200px', overflowY: 'auto', border: '1px solid #ccc', marginTop: '20px' }}>
                            <List>
                                {updatedRinks.map((rink, index) => (
                                    <ListItem
                                        key={index}
                                        secondaryAction={
                                            <IconButton edge='end' aria-label='delete' onClick={() => handleDeleteRink(index)}>
                                                <Delete />
                                            </IconButton>
                                        }
                                    >
                                        <ListItemText primary={rink} />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <TextField
                                label="Add Rink"
                                value={rink}
                                onChange={(e) => setRink(e.target.value)}
                                variant="outlined"
                                fullWidth
                            />
                            <IconButton aria-label="add rink" color='primary' onClick={handleAddRink} style={{ marginLeft: '10px' }}>
                                <AddCircleOutline sx={{ width: '36px', height: '36px' }} />
                            </IconButton>
                        </Box>
                    </Box>

                    <Text variant='p' color='error'>{error}</Text>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleAddTeam}>Add</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={editOpen} onClose={handleClose} fullWidth maxWidth='sm'>
                <DialogTitle>Edit Team</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px', alignItems: 'center' }}>
                        <Box>
                            <div
                                style={{
                                    width: 120,
                                    height: 120,
                                    border: '1px solid #ccc',
                                    borderRadius: '4px',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                                onClick={() => document.getElementById('team-logo-upload').click()} // Trigger file input when clicking the area
                            >
                                {
                                    teamLogo && !logoPreview && <img src={api_url + 'uploads' + teamLogo} alt="Team Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                }
                                {!teamLogo && !logoPreview && <FileUploadOutlined sx={{ width: '64px', height: '64px', color: '#5D5D5D' }} />}
                                {!teamLogo && logoPreview && <img
                                    src={logoPreview}
                                    alt="Team Logo"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />}
                            </div>

                            <input
                                accept="image/*"
                                style={{ display: 'none' }}
                                id="team-logo-upload"
                                type="file"
                                onChange={handleFileChange}
                            />
                        </Box>
                        <Box>
                            <TextField
                                margin="dense"
                                label="Team Name"
                                name="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                fullWidth
                            />

                            <TextField
                                margin="dense"
                                label="Team Location"
                                name="location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                fullWidth
                            />
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '10px' }}>
                        <Box sx={{ height: '200px', overflowY: 'auto', border: '1px solid #ccc', marginTop: '20px' }}>
                            <List>
                                {rinks.map((rink, index) => (
                                    <ListItem
                                        key={index}
                                    >
                                        <ListItemText primary={rink} />
                                    </ListItem>
                                ))}

                                {updatedRinks.map((rink, index) => (
                                    <ListItem
                                        key={index}
                                        secondaryAction={
                                            <IconButton edge='end' aria-label='delete' onClick={() => handleDeleteRink(index)}>
                                                <Delete />
                                            </IconButton>
                                        }
                                    >
                                        <ListItemText primary={rink} />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <TextField
                                label="Add Rink"
                                value={rink}
                                onChange={(e) => setRink(e.target.value)}
                                variant="outlined"
                                fullWidth
                            />
                            <IconButton aria-label="add rink" color='primary' onClick={handleAddRink} style={{ marginLeft: '10px' }}>
                                <AddCircleOutline sx={{ width: '36px', height: '36px' }} />
                            </IconButton>
                        </Box>
                    </Box>

                    <Text variant='p' color='error'>{error}</Text>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSaveTeam}>Save</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default Teams;