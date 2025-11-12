import React, { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Typography, Box, Menu, MenuItem, Dialog, DialogTitle, DialogContent, Button, DialogActions, ToggleButtonGroup, ToggleButton, Grid2, TextField, Tabs, Tab, Tooltip } from '@mui/material';
import { Add, Analytics, AnalyticsOutlined, ArrowForward, Edit, MoreHoriz } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import dayjs from 'dayjs';
import AddButton from '../components/Common/Button';
import { TimePicker } from '@mui/x-date-pickers';
import CustomSelectComponent from '../components/Common/Select';
import { useNavigate } from 'react-router-dom';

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

const column = ['Date', 'Game Type', 'Time', 'Visiting Team', 'Home Team', 'Score', 'Actions'];
const fields = ['game_date', 'game_type', 'game_time'];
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


const Video = () => {
    const navigate = useNavigate();
    const [data, setData] = useState([]);
    const [filterType, setFilterType] = useState('all');
    const [filterLocation, setFilterLocation] = useState('all');

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(api_url + `games?over=true`, {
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

        navigate('/video/details', { state: { gameID: row['game_id'], homeTeam: homeTeam, visitTeam: visitTeam } });
    }

    useEffect(() => {
        fetchData();
    }, [])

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
                                <StyledTableCell colSpan={13} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the list</StyledTableCell>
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
                                        {row['home_team_goals']} - {row['visit_team_goals']}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        <Tooltip title='Videos' placement='top'>
                                            <IconButton
                                                onClick={(e) => handleDetails(e, row)}
                                            >
                                                <ArrowForward />
                                            </IconButton>
                                        </Tooltip>
                                    </StyledTableCell>
                                </StyledTableRow>
                            ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default Video;